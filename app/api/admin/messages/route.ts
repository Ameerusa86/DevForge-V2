import "server-only";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { requireAdmin } from "@/lib/admin-auth";
import { createNotification } from "@/lib/notification-utils";
import { sendLearnerMessageEmail } from "@/lib/email";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

// GET /api/admin/messages - Fetch all conversations with student info and unread counts
export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const conversations = await prisma.conversation.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
      orderBy: { lastMessageAt: "desc" },
    });

    // Add unread count for each conversation
    const mapped = await Promise.all(
      conversations.map(async (c) => {
        const unreadCount = await prisma.directMessage.count({
          where: {
            conversationId: c.id,
            read: false,
            senderRole: "STUDENT",
          },
        });

        const lastMsg = c.messages[0];

        return {
          id: c.id,
          user: c.user.name || "Student",
          email: c.user.email,
          lastMessage: lastMsg?.text || "No messages yet",
          time: lastMsg ? new Date(lastMsg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "",
          unread: unreadCount,
          active: true,
          avatarFallback: (c.user.name || "ST")
            .split(" ")
            .map((n) => n[0])
            .join("")
            .slice(0, 2)
            .toUpperCase(),
        };
      })
    );

    return NextResponse.json(mapped);
  } catch (error) {
    console.error("Error fetching conversations:", error);
    return NextResponse.json(
      { error: "Failed to fetch messages" },
      { status: 500 }
    );
  }
}

// POST /api/admin/messages - Create/reuse a learner conversation and send an admin message
export async function POST(request: NextRequest) {
  const adminCheck = await requireAdmin();
  if (adminCheck.error) {
    return adminCheck.error;
  }

  try {
    const body = await request.json();
    const {
      userId,
      subject,
      text,
      sendEmail = true,
      courseTitle,
    } = body as {
      userId?: string;
      subject?: string;
      text?: string;
      sendEmail?: boolean;
      courseTitle?: string;
    };

    if (!userId || typeof userId !== "string") {
      return NextResponse.json(
        { error: "Recipient userId is required" },
        { status: 400 },
      );
    }

    if (!text || typeof text !== "string" || !text.trim()) {
      return NextResponse.json(
        { error: "Message text is required" },
        { status: 400 },
      );
    }

    const trimmedText = text.trim();
    const trimmedSubject =
      typeof subject === "string" && subject.trim()
        ? subject.trim()
        : courseTitle
          ? `Regarding ${courseTitle}`
          : "Message from CourseForge";

    const [recipient, adminUser] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, name: true, email: true },
      }),
      prisma.user.findUnique({
        where: { id: adminCheck.userId },
        select: { email: true },
      }),
    ]);

    if (!recipient) {
      return NextResponse.json(
        { error: "Recipient user not found" },
        { status: 404 },
      );
    }

    const existingConversation = await prisma.conversation.findFirst({
      where: { userId: recipient.id },
      orderBy: { lastMessageAt: "desc" },
    });

    const conversation = existingConversation
      ? await prisma.conversation.update({
          where: { id: existingConversation.id },
          data: {
            subject: existingConversation.subject ?? trimmedSubject,
            lastMessageAt: new Date(),
          },
        })
      : await prisma.conversation.create({
          data: {
            userId: recipient.id,
            subject: trimmedSubject,
            lastMessageAt: new Date(),
          },
        });

    const message = await prisma.directMessage.create({
      data: {
        conversationId: conversation.id,
        senderId: adminCheck.userId,
        senderRole: "ADMIN",
        text: trimmedText,
        read: true,
      },
    });

    try {
      await createNotification(recipient.id, {
        title: trimmedSubject,
        message:
          trimmedText.length > 160
            ? `${trimmedText.slice(0, 157)}...`
            : trimmedText,
        type: "MESSAGE_RECEIVED",
        actionUrl: "/dashboard",
      });
    } catch (notifyErr) {
      console.warn("Failed to create learner message notification:", notifyErr);
    }

    let emailSent = false;
    let emailMocked = false;
    let emailError: string | null = null;

    if (sendEmail) {
      const emailResult = await sendLearnerMessageEmail(
        { email: recipient.email, name: recipient.name },
        {
          subject: trimmedSubject,
          message: trimmedText,
          courseTitle: courseTitle ?? null,
          replyTo: adminUser?.email ?? null,
        },
      );
      if (emailResult.success) {
        emailSent = !emailResult.mocked;
        emailMocked = Boolean(emailResult.mocked);
      } else {
        emailError = "Email delivery failed, but in-app message was saved.";
      }
    }

    return NextResponse.json(
      {
        conversationId: conversation.id,
        message: {
          id: message.id,
          sender: "admin",
          text: message.text,
          time: new Date(message.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
        emailSent,
        emailMocked,
        emailError,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error sending learner message:", error);
    return NextResponse.json(
      { error: "Failed to send message" },
      { status: 500 },
    );
  }
}

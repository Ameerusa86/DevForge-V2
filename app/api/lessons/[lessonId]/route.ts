import "server-only";
import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { getCourseAccessState } from "@/lib/access";

// GET /api/lessons/[lessonId] - Get a single lesson
export async function GET(
  _request: Request,
  context: { params: Promise<{ lessonId: string }> },
) {
  try {
    const { lessonId } = await context.params;

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      select: {
        id: true,
        title: true,
        content: true,
        order: true,
        courseId: true,
        isFree: true,
        course: {
          select: {
            id: true,
            title: true,
            price: true,
            contentType: true,
            instructorId: true,
          },
        },
      },
    });

    if (!lesson) {
      return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
    }

    const itemNoun =
      lesson.course.contentType === "PROJECT_TUTORIAL"
        ? "project tutorial"
        : "course";

    if (lesson.isFree) {
      return NextResponse.json({
        ...lesson,
        isLocked: false,
      });
    }

    const session = await auth.api.getSession({
      headers: await headers(),
    });

    const access = await getCourseAccessState(session?.user?.id, {
      id: lesson.course.id,
      price: lesson.course.price,
      instructorId: lesson.course.instructorId,
    });

    if (!access.hasAccess) {
      return NextResponse.json({
        id: lesson.id,
        title: lesson.title,
        order: lesson.order,
        courseId: lesson.courseId,
        content: null,
        isFree: false,
        isLocked: true,
        message: !session?.user?.id
          ? `This lesson requires enrollment. Please enroll in the ${itemNoun} to access this content.`
          : `This lesson requires purchase or active subscription. Unlock the ${itemNoun} to access this content.`,
      });
    }

    return NextResponse.json({
      ...lesson,
      isLocked: false,
    });
  } catch (error) {
    console.error("Error fetching lesson:", error);
    return NextResponse.json(
      { error: "Failed to fetch lesson" },
      { status: 500 },
    );
  }
}

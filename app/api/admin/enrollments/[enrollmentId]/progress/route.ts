import "server-only";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";

interface ActivityEntry {
  id: string;
  type: "ENROLLED" | "LESSON_COMPLETED" | "QUIZ_SUBMITTED";
  title: string;
  description: string;
  timestamp: string;
  passed?: boolean;
  score?: number;
}

// GET /api/admin/enrollments/[enrollmentId]/progress - Detailed learner progress logs for admins
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ enrollmentId: string }> },
) {
  const adminCheck = await requireAdmin();
  if (adminCheck.error) {
    return adminCheck.error;
  }

  try {
    const { enrollmentId } = await params;

    const enrollment = await prisma.enrollment.findUnique({
      where: { id: enrollmentId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        course: {
          select: {
            id: true,
            title: true,
            slug: true,
            contentType: true,
            modules: {
              orderBy: { order: "asc" },
              select: {
                id: true,
                title: true,
                order: true,
              },
            },
            lessons: {
              orderBy: { order: "asc" },
              select: {
                id: true,
                title: true,
                moduleId: true,
                order: true,
                durationSeconds: true,
                isFree: true,
                quiz: {
                  select: {
                    id: true,
                    title: true,
                    passingScore: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!enrollment) {
      return NextResponse.json(
        { error: "Enrollment not found" },
        { status: 404 },
      );
    }

    const lessonIds = enrollment.course.lessons.map((l) => l.id);
    const quizIds = enrollment.course.lessons
      .map((l) => l.quiz?.id)
      .filter((id): id is string => Boolean(id));

    const [lessonProgressRows, quizSubmissionRows] = await Promise.all([
      lessonIds.length > 0
        ? prisma.lessonProgress.findMany({
            where: {
              userId: enrollment.userId,
              lessonId: { in: lessonIds },
            },
            select: {
              id: true,
              lessonId: true,
              completed: true,
              completedAt: true,
              updatedAt: true,
            },
          })
        : Promise.resolve([]),
      quizIds.length > 0
        ? prisma.quizSubmission.findMany({
            where: {
              userId: enrollment.userId,
              quizId: { in: quizIds },
            },
            orderBy: { createdAt: "desc" },
            select: {
              id: true,
              quizId: true,
              score: true,
              passed: true,
              createdAt: true,
            },
          })
        : Promise.resolve([]),
    ]);

    const progressByLessonId = new Map(
      lessonProgressRows.map((row) => [row.lessonId, row]),
    );
    const submissionsByQuizId = new Map<
      string,
      typeof quizSubmissionRows
    >();
    for (const sub of quizSubmissionRows) {
      const existing = submissionsByQuizId.get(sub.quizId) ?? [];
      existing.push(sub);
      submissionsByQuizId.set(sub.quizId, existing);
    }

    const moduleTitleById = new Map(
      enrollment.course.modules.map((m) => [m.id, m.title]),
    );
    const moduleOrderById = new Map(
      enrollment.course.modules.map((m) => [m.id, m.order]),
    );

    const lessons = enrollment.course.lessons
      .map((lesson) => {
        const progressRow = progressByLessonId.get(lesson.id);
        const quizSubs = lesson.quiz
          ? submissionsByQuizId.get(lesson.quiz.id) ?? []
          : [];
        const bestQuiz = quizSubs.reduce<number | null>(
          (best, s) => (best === null || s.score > best ? s.score : best),
          null,
        );
        const latestQuiz = quizSubs[0] ?? null;

        return {
          id: lesson.id,
          title: lesson.title,
          order: lesson.order,
          moduleId: lesson.moduleId,
          moduleTitle: lesson.moduleId
            ? moduleTitleById.get(lesson.moduleId) ?? "Unassigned Module"
            : "Course Lessons",
          moduleOrder: lesson.moduleId
            ? moduleOrderById.get(lesson.moduleId) ?? 9999
            : 9999,
          durationSeconds: lesson.durationSeconds,
          completed: progressRow?.completed ?? false,
          completedAt: progressRow?.completedAt?.toISOString() ?? null,
          updatedAt: progressRow?.updatedAt?.toISOString() ?? null,
          quiz: lesson.quiz
            ? {
                id: lesson.quiz.id,
                title: lesson.quiz.title,
                passingScore: lesson.quiz.passingScore,
                attempts: quizSubs.length,
                bestScore: bestQuiz,
                passed: quizSubs.some((s) => s.passed),
                latestScore: latestQuiz?.score ?? null,
                latestAt: latestQuiz?.createdAt.toISOString() ?? null,
              }
            : null,
        };
      })
      .sort((a, b) => {
        if (a.moduleOrder !== b.moduleOrder) return a.moduleOrder - b.moduleOrder;
        return a.order - b.order;
      });

    const totalLessons = lessons.length;
    const completedLessons = lessons.filter((l) => l.completed).length;
    const calculatedProgress =
      totalLessons > 0
        ? Math.round((completedLessons / totalLessons) * 100)
        : 0;

    const totalQuizzes = lessons.filter((l) => l.quiz !== null).length;
    const passedQuizzes = lessons.filter((l) => l.quiz?.passed).length;

    const lessonTitleByQuizId = new Map<string, string>();
    const quizTitleByQuizId = new Map<string, string>();
    for (const lesson of enrollment.course.lessons) {
      if (lesson.quiz) {
        lessonTitleByQuizId.set(lesson.quiz.id, lesson.title);
        quizTitleByQuizId.set(lesson.quiz.id, lesson.quiz.title);
      }
    }

    const activityLog: ActivityEntry[] = [
      {
        id: `enrolled-${enrollment.id}`,
        type: "ENROLLED",
        title: "Enrolled in curriculum",
        description: `Joined "${enrollment.course.title}" (${enrollment.source})`,
        timestamp: enrollment.createdAt.toISOString(),
      },
    ];

    for (const lesson of lessons) {
      if (lesson.completed) {
        const ts = lesson.completedAt ?? lesson.updatedAt;
        if (ts) {
          activityLog.push({
            id: `lesson-${lesson.id}`,
            type: "LESSON_COMPLETED",
            title: `Completed lesson: ${lesson.title}`,
            description: lesson.moduleTitle,
            timestamp: ts,
          });
        }
      }
    }

    for (const sub of quizSubmissionRows) {
      const quizTitle = quizTitleByQuizId.get(sub.quizId) ?? "Quiz";
      const lessonTitle = lessonTitleByQuizId.get(sub.quizId);
      activityLog.push({
        id: `quiz-${sub.id}`,
        type: "QUIZ_SUBMITTED",
        title: `${sub.passed ? "Passed" : "Attempted"} quiz: ${quizTitle}`,
        description: lessonTitle
          ? `Score: ${sub.score}% • ${lessonTitle}`
          : `Score: ${sub.score}%`,
        timestamp: sub.createdAt.toISOString(),
        passed: sub.passed,
        score: sub.score,
      });
    }

    activityLog.sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    );

    const lastActivityAt = activityLog[0]?.timestamp ?? enrollment.updatedAt.toISOString();

    return NextResponse.json({
      enrollment: {
        id: enrollment.id,
        source: enrollment.source,
        storedProgress: enrollment.progress,
        calculatedProgress,
        createdAt: enrollment.createdAt.toISOString(),
        updatedAt: enrollment.updatedAt.toISOString(),
        lastActivityAt,
      },
      student: enrollment.user,
      course: {
        id: enrollment.course.id,
        title: enrollment.course.title,
        slug: enrollment.course.slug,
        contentType: enrollment.course.contentType,
      },
      summary: {
        totalLessons,
        completedLessons,
        totalQuizzes,
        passedQuizzes,
        quizAttempts: quizSubmissionRows.length,
      },
      lessons,
      activityLog,
    });
  } catch (error) {
    console.error("Error fetching enrollment progress logs:", error);
    return NextResponse.json(
      { error: "Failed to load progress logs" },
      { status: 500 },
    );
  }
}

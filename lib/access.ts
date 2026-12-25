import "server-only";
import { prisma } from "@/lib/db";
import type { UserRole } from "@/lib/generated/prisma/client";

/**
 * Returns true if the given user is the platform owner/admin or the course instructor.
 * Owners NEVER need to pay for courses or project tutorials.
 */
export function isOwnerOrPrivilegedUser(
  user: {
    id: string;
    role?: UserRole | string | null;
    email?: string | null;
  } | null | undefined,
  courseInstructorId?: string | null,
): boolean {
  if (!user) return false;

  if (user.role === "ADMIN") {
    return true;
  }

  const ownerEmail = process.env.OWNER_EMAIL?.trim().toLowerCase();
  if (ownerEmail && user.email?.trim().toLowerCase() === ownerEmail) {
    return true;
  }

  if (courseInstructorId && courseInstructorId === user.id) {
    return true;
  }

  return false;
}

export async function isUserOwner(
  userId: string,
  courseInstructorId?: string | null,
): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true, email: true },
  });
  return isOwnerOrPrivilegedUser(user, courseInstructorId);
}

export async function hasActiveSubscription(userId: string): Promise<boolean> {
  const now = new Date();
  const subscription = await prisma.subscription.findFirst({
    where: {
      userId,
      status: { in: ["ACTIVE", "TRIALING"] },
      OR: [
        { currentPeriodEnd: null },
        { currentPeriodEnd: { gt: now } },
      ],
    },
    select: { id: true },
  });
  return Boolean(subscription);
}

export interface CourseAccessState {
  isOwner: boolean;
  hasEnrollment: boolean;
  enrollmentId: string | null;
  hasSubscription: boolean;
  isFreeCourse: boolean;
  hasAccess: boolean;
}

export async function getCourseAccessState(
  userId: string | null | undefined,
  course: {
    id: string;
    price: number | string | { toString(): string };
    instructorId?: string | null;
  },
): Promise<CourseAccessState> {
  const priceNum = Number(course.price);
  const isFreeCourse = !Number.isFinite(priceNum) || priceNum <= 0;

  if (!userId) {
    return {
      isOwner: false,
      hasEnrollment: false,
      enrollmentId: null,
      hasSubscription: false,
      isFreeCourse,
      hasAccess: isFreeCourse,
    };
  }

  const [user, enrollment, activeSub] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true, email: true },
    }),
    prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId: course.id,
        },
      },
      select: { id: true },
    }),
    hasActiveSubscription(userId),
  ]);

  const isOwner = isOwnerOrPrivilegedUser(user, course.instructorId);
  const hasEnrollment = Boolean(enrollment);
  const hasAccess = isFreeCourse || isOwner || hasEnrollment || activeSub;

  return {
    isOwner,
    hasEnrollment,
    enrollmentId: enrollment?.id ?? null,
    hasSubscription: activeSub,
    isFreeCourse,
    hasAccess,
  };
}

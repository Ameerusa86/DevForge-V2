import "server-only";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

/**
 * GET /api/stats - Public aggregate counts for marketing/footer chrome.
 */
export async function GET() {
  try {
    const [courses, projects, learners] = await Promise.all([
      prisma.course.count({
        where: {
          contentType: "COURSE",
          status: "PUBLISHED",
        },
      }),
      prisma.course.count({
        where: {
          contentType: "PROJECT_TUTORIAL",
          status: "PUBLISHED",
        },
      }),
      prisma.user.count({
        where: {
          status: "ACTIVE",
        },
      }),
    ]);

    return NextResponse.json(
      {
        courses,
        projects,
        learners,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      },
    );
  } catch (error) {
    console.error("Error fetching public stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch platform stats" },
      { status: 500 },
    );
  }
}

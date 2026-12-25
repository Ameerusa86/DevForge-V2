import "server-only";
import { requireAdmin } from "@/lib/admin-auth";

import { NextResponse } from "next/server";

import { getCourseSchedules } from "@/lib/course-schedule";

export async function GET() {
  const authCheck = await requireAdmin();
  if (authCheck.error) return authCheck.error;

  try {
    const schedules = await getCourseSchedules();
    return NextResponse.json({ schedules });
  } catch (error) {
    console.error("Error fetching course schedules:", error);
    return NextResponse.json(
      { error: "Failed to fetch course schedules" },
      { status: 500 },
    );
  }
}

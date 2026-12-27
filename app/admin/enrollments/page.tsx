"use client";

import { useState, useEffect } from "react";
import { AdminPage, AdminPageHeader } from "@/components/admin/admin-page";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  Download,
  Mail,
  MoreVertical,
  Trash2,
  Users,
  Award,
  BookOpen,
  TrendingUp,
  Plus,
  Clock,
  ExternalLink,
  CheckCircle2,
  Circle,
  Copy,
  Loader2,
  Send,
  AlertTriangle,
  History,
  FileCheck2,
  MessageSquare,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import Link from "next/link";
import {
  getItemHref,
  isProjectTutorial,
  normalizeContentType,
  type ContentType,
  type ContentTypeFilter,
} from "@/lib/content-type";
import { cn } from "@/lib/utils";

interface EnrollmentData {
  id: string;
  userId?: string;
  source?: string;
  studentName: string;
  email: string;
  courseName: string;
  contentType?: ContentType;
  user?: {
    id: string;
    name: string;
    email: string;
  };
  course?: {
    id: string;
    title: string;
    slug: string;
    contentType?: ContentType;
  };
  progress: number;
  createdAt: string;
}

interface ProgressLogLesson {
  id: string;
  title: string;
  order: number;
  moduleId: string | null;
  moduleTitle: string;
  moduleOrder: number;
  durationSeconds: number | null;
  completed: boolean;
  completedAt: string | null;
  updatedAt: string | null;
  quiz: {
    id: string;
    title: string;
    passingScore: number;
    attempts: number;
    bestScore: number | null;
    passed: boolean;
    latestScore: number | null;
    latestAt: string | null;
  } | null;
}

interface ProgressLogActivity {
  id: string;
  type: "ENROLLED" | "LESSON_COMPLETED" | "QUIZ_SUBMITTED";
  title: string;
  description: string;
  timestamp: string;
  passed?: boolean;
  score?: number;
}

interface ProgressLogResponse {
  enrollment: {
    id: string;
    source: string;
    storedProgress: number;
    calculatedProgress: number;
    createdAt: string;
    updatedAt: string;
    lastActivityAt: string;
  };
  student: {
    id: string;
    name: string;
    email: string;
  };
  course: {
    id: string;
    title: string;
    slug: string;
    contentType: ContentType;
  };
  summary: {
    totalLessons: number;
    completedLessons: number;
    totalQuizzes: number;
    passedQuizzes: number;
    quizAttempts: number;
  };
  lessons: ProgressLogLesson[];
  activityLog: ProgressLogActivity[];
}

function formatDuration(seconds: number | null): string | null {
  if (!seconds || seconds <= 0) return null;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs}s`;
  return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
}

function formatTimestamp(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "ST";
}

export default function EnrollmentsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "completed">("all");
  const [contentTypeFilter, setContentTypeFilter] =
    useState<ContentTypeFilter>("ALL");
  const [enrollments, setEnrollments] = useState<EnrollmentData[]>([]);
  const [loading, setLoading] = useState(true);

  // Manual Enrollment Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [studentEmail, setStudentEmail] = useState("");
  const [studentName, setStudentName] = useState("");
  const [targetCourse, setTargetCourse] = useState("");
  const [initialProgress, setInitialProgress] = useState("0");

  // Delete Confirmation Modal State
  const [pendingDelete, setPendingDelete] = useState<EnrollmentData | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Contact Learner Dialog State
  const [contactEnrollment, setContactEnrollment] =
    useState<EnrollmentData | null>(null);
  const [contactSubject, setContactSubject] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactSendEmail, setContactSendEmail] = useState(true);
  const [isSendingContact, setIsSendingContact] = useState(false);
  const [lastConversationId, setLastConversationId] = useState<string | null>(
    null,
  );

  // Progress Logs Sheet State
  const [progressEnrollment, setProgressEnrollment] =
    useState<EnrollmentData | null>(null);
  const [progressData, setProgressData] = useState<ProgressLogResponse | null>(
    null,
  );
  const [progressLoading, setProgressLoading] = useState(false);
  const [progressError, setProgressError] = useState<string | null>(null);

  // Dynamic Course & Project List for Select dropdown
  const [availableCourses, setAvailableCourses] = useState<
    Array<{ title: string; contentType: ContentType }>
  >([]);

  const fetchEnrollments = async () => {
    try {
      const response = await fetch("/api/admin/enrollments");
      if (response.ok) {
        const data = await response.json();
        setEnrollments(data);
      } else {
        // Fallback mockup items if API is empty/not configured
        setEnrollments([
          {
            id: "en-1",
            studentName: "Alice Vance",
            email: "alice@courseforge.com",
            courseName: "Interactive Blueprint: React & Next.js",
            progress: 85,
            createdAt: "2026-01-02T10:00:00.000Z",
          },
          {
            id: "en-2",
            studentName: "Bob Carter",
            email: "bob@courseforge.com",
            courseName: "Advanced C# & ASP.NET Core Masterclass",
            progress: 100,
            createdAt: "2026-01-03T11:30:00.000Z",
          },
          {
            id: "en-3",
            studentName: "Charlie Davis",
            email: "charlie@courseforge.com",
            courseName: "Python & Machine Learning Foundations",
            progress: 42,
            createdAt: "2026-01-04T09:15:00.000Z",
          },
          {
            id: "en-4",
            studentName: "Diana Prince",
            email: "diana@courseforge.com",
            courseName: "Interactive Blueprint: React & Next.js",
            progress: 10,
            createdAt: "2026-01-05T14:45:00.000Z",
          },
        ]);
      }
    } catch (error) {
      console.error("Failed to fetch enrollments:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnrollments();
    fetch("/api/admin/courses?type=ALL", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : []))
      .then((items: Array<{ title: string; contentType?: ContentType }>) => {
        if (Array.isArray(items) && items.length > 0) {
          setAvailableCourses(
            items.map((item) => ({
              title: item.title,
              contentType: normalizeContentType(item.contentType),
            })),
          );
        }
      })
      .catch(() => {});
  }, []);

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;

    const enrollmentId = pendingDelete.id;
    const isMockEnrollment = enrollmentId.startsWith("en-");
    setIsDeleting(true);

    try {
      if (isMockEnrollment) {
        setEnrollments((prev) => prev.filter((e) => e.id !== enrollmentId));
        toast.success(`Removed ${pendingDelete.studentName}'s enrollment.`);
        setPendingDelete(null);
        return;
      }

      const response = await fetch(`/api/admin/enrollments/${enrollmentId}`, {
        method: "DELETE",
      });
      if (response.ok) {
        setEnrollments((prev) => prev.filter((e) => e.id !== enrollmentId));
        toast.success(`Removed ${pendingDelete.studentName}'s enrollment.`);
        setPendingDelete(null);
      } else {
        const data = await response.json().catch(() => null);
        toast.error(data?.error || "Failed to remove enrollment.");
      }
    } catch (error) {
      console.error("Failed to delete enrollment:", error);
      toast.error("Failed to remove enrollment.");
    } finally {
      setIsDeleting(false);
    }
  };

  const openContactDialog = (enrollment: EnrollmentData) => {
    setContactEnrollment(enrollment);
    setContactSubject(`Regarding your enrollment in ${enrollment.courseName}`);
    setContactMessage("");
    setContactSendEmail(true);
    setLastConversationId(null);
  };

  const handleSendContactMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactEnrollment) return;

    const recipientUserId = contactEnrollment.userId ?? contactEnrollment.user?.id;
    if (!recipientUserId) {
      toast.error(
        "This enrollment record has no linked user account. Use Copy Email or Open Mail App instead.",
      );
      return;
    }

    if (!contactMessage.trim()) {
      toast.error("Please enter a message before sending.");
      return;
    }

    setIsSendingContact(true);
    try {
      const response = await fetch("/api/admin/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: recipientUserId,
          subject: contactSubject.trim(),
          text: contactMessage.trim(),
          sendEmail: contactSendEmail,
          courseTitle: contactEnrollment.courseName,
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        toast.error(data?.error || "Failed to send message.");
        return;
      }

      setLastConversationId(data?.conversationId ?? null);

      if (data?.emailError) {
        toast.warning(data.emailError);
      } else if (contactSendEmail && data?.emailSent) {
        toast.success(`Message & email sent to ${contactEnrollment.studentName}.`);
      } else if (contactSendEmail && data?.emailMocked) {
        toast.success(
          `Message saved for ${contactEnrollment.studentName} (email mocked in dev).`,
        );
      } else {
        toast.success(`Message sent to ${contactEnrollment.studentName}.`);
      }

      setContactMessage("");
    } catch (error) {
      console.error("Failed to contact learner:", error);
      toast.error("Failed to send message.");
    } finally {
      setIsSendingContact(false);
    }
  };

  const handleCopyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      toast.success("Email address copied to clipboard.");
    } catch {
      toast.error("Unable to copy email address.");
    }
  };

  const loadProgressLogs = async (enrollment: EnrollmentData) => {
    setProgressEnrollment(enrollment);
    setProgressData(null);
    setProgressError(null);

    if (enrollment.id.startsWith("en-")) {
      setProgressLoading(false);
      setProgressError(
        "Progress logs are only available for synced database enrollments.",
      );
      return;
    }

    setProgressLoading(true);
    try {
      const response = await fetch(
        `/api/admin/enrollments/${enrollment.id}/progress`,
        { cache: "no-store" },
      );
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setProgressError(data?.error || "Failed to load progress logs.");
        return;
      }
      setProgressData(data);
    } catch (error) {
      console.error("Failed to load progress logs:", error);
      setProgressError("Failed to load progress logs.");
    } finally {
      setProgressLoading(false);
    }
  };

  const handleManualEnroll = (e: React.FormEvent) => {
    e.preventDefault();

    if (!studentEmail || !studentName || !targetCourse) {
      toast.error("Please enter all required details.");
      return;
    }

    const matchedCatalog = availableCourses.find(
      (item) => item.title === targetCourse,
    );
    const newEnrollment: EnrollmentData = {
      id: `en-${Date.now()}`,
      studentName: studentName,
      email: studentEmail,
      courseName: targetCourse,
      contentType: matchedCatalog?.contentType ?? "COURSE",
      progress: Number(initialProgress) || 0,
      createdAt: new Date().toISOString(),
    };

    setEnrollments((prev) => [newEnrollment, ...prev]);
    toast.success(`Successfully enrolled ${studentName} in course!`);
    
    // Reset form
    setStudentEmail("");
    setStudentName("");
    setTargetCourse("");
    setInitialProgress("0");
    setIsModalOpen(false);
  };

  const exportEnrollments = () => {
    const dataString = JSON.stringify(enrollments, null, 2);
    const blob = new Blob([dataString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `enrollments-report-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Enrollment catalog exported.");
  };

  const typeFilteredEnrollments = enrollments.filter((e) => {
    const itemType = normalizeContentType(e.contentType ?? e.course?.contentType);
    return contentTypeFilter === "ALL" || itemType === contentTypeFilter;
  });

  const filteredEnrollments = typeFilteredEnrollments.filter((e) => {
    const matchesSearch =
      e.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.courseName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFilter =
      filterStatus === "all" ||
      (filterStatus === "active" && e.progress < 100) ||
      (filterStatus === "completed" && e.progress === 100);

    return matchesSearch && matchesFilter;
  });

  const stats = {
    totalEnrollments: typeFilteredEnrollments.length,
    activeEnrollments: typeFilteredEnrollments.filter((e) => e.progress < 100).length,
    completedEnrollments: typeFilteredEnrollments.filter((e) => e.progress === 100).length,
    averageProgress:
      Math.round(
        typeFilteredEnrollments.reduce((sum, e) => sum + e.progress, 0) /
          typeFilteredEnrollments.length,
      ) || 0,
  };

  const getProgressColor = (progress: number) => {
    if (progress === 100) return "text-emerald-500 bg-emerald-500";
    if (progress >= 75) return "text-sky-500 bg-sky-500";
    if (progress >= 50) return "text-amber-500 bg-amber-500";
    return "text-orange-500 bg-orange-500";
  };

  return (
    <AdminPage>
      <AdminPageHeader
        eyebrow="Learning cohort tracking"
        title="Enrollments"
        description="Track active student cohorts, learner syllabus progress, and manual enrollment overrides."
        actions={
          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center">
            <button
              onClick={exportEnrollments}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-foreground hover:border-[#ff6636]/40 hover:text-[#ff6636] transition-all h-10"
            >
              <Download className="size-3.5" />
              Export
            </button>
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-[#ff6636] hover:bg-[#e95a2b] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors h-10 shadow-md shadow-[#ff6636]/10"
            >
              <Plus className="size-4" />
              Enroll Student
            </button>
          </div>
        }
      />

      {/* Stats Cards (Redesigned with custom icons and borders) */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mt-6">
        
        {/* Total Enrollments */}
        <Card className="rounded-2xl border border-border bg-card p-6 shadow-sm flex items-center justify-between">
          <div className="space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Total Enrollments
            </p>
            <h3 className="text-3xl font-extrabold text-foreground tracking-tight">
              {stats.totalEnrollments.toLocaleString()}
            </h3>
            <p className="text-[9px] font-semibold text-muted-foreground leading-none">
              Registered learners across catalog
            </p>
          </div>
          <div className="flex size-11 items-center justify-center rounded-xl bg-[#ff6636]/10 text-[#ff6636]">
            <Users className="size-5" />
          </div>
        </Card>

        {/* Active cohort */}
        <Card className="rounded-2xl border border-border bg-card p-6 shadow-sm flex items-center justify-between">
          <div className="space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Active Enrolled
            </p>
            <h3 className="text-3xl font-extrabold text-sky-500 tracking-tight">
              {stats.activeEnrollments.toLocaleString()}
            </h3>
            <p className="text-[9px] font-semibold text-muted-foreground leading-none">
              Students currently studying syllabus
            </p>
          </div>
          <div className="flex size-11 items-center justify-center rounded-xl bg-sky-500/10 text-sky-500">
            <Clock className="size-5" />
          </div>
        </Card>

        {/* Graduates */}
        <Card className="rounded-2xl border border-border bg-card p-6 shadow-sm flex items-center justify-between">
          <div className="space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Syllabus Graduates
            </p>
            <h3 className="text-3xl font-extrabold text-emerald-500 tracking-tight">
              {stats.completedEnrollments.toLocaleString()}
            </h3>
            <p className="text-[9px] font-semibold text-muted-foreground leading-none">
              Finished all lesson blueprints
            </p>
          </div>
          <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
            <Award className="size-5" />
          </div>
        </Card>

        {/* Average progress */}
        <Card className="rounded-2xl border border-border bg-card p-6 shadow-sm flex items-center justify-between">
          <div className="space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Cohort Progress
            </p>
            <h3 className="text-3xl font-extrabold text-foreground tracking-tight">
              {stats.averageProgress}%
            </h3>
            <p className="text-[9px] font-semibold text-muted-foreground leading-none">
              Average progress rate
            </p>
          </div>
          <div className="flex size-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-500">
            <TrendingUp className="size-5" />
          </div>
        </Card>

      </div>

      {/* Control Filters and Search */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mt-6 bg-card border border-border/50 rounded-2xl p-4 shadow-sm">
        
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search student, email, or course..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-10 rounded-xl border-border bg-background text-xs font-semibold placeholder:text-muted-foreground/70 focus-visible:ring-0 focus-visible:border-border/80"
          />
        </div>

        {/* Filter buttons */}
        <div className="flex flex-wrap items-center gap-3 overflow-x-auto">
          <div className="flex items-center gap-1 rounded-xl border border-border bg-muted/30 p-1">
            {(
              [
                { value: "ALL", label: "All" },
                { value: "COURSE", label: "Courses" },
                { value: "PROJECT_TUTORIAL", label: "Projects" },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setContentTypeFilter(option.value)}
                className={cn(
                  "rounded-lg px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider transition-all whitespace-nowrap",
                  contentTypeFilter === option.value
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[9px] font-extrabold uppercase tracking-wider text-muted-foreground whitespace-nowrap">Filter Status:</span>
            {(["all", "active", "completed"] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={cn(
                  "rounded-xl px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wider border transition-all whitespace-nowrap",
                  filterStatus === status
                    ? "bg-[#ff6636] border-[#ff6636] text-white"
                    : "bg-background border-border text-muted-foreground hover:text-foreground"
                )}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Enrollments Main Card list */}
      <Card className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden mt-6">
        <CardHeader className="border-b border-border/50 px-6 py-5">
          <CardTitle className="text-base font-extrabold text-foreground flex items-center gap-2">
            <BookOpen className="size-4.5 text-[#ff6636]" />
            Learning Cohort Roster ({filteredEnrollments.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/10">
                <TableRow className="hover:bg-transparent border-b border-border/40">
                  <TableHead className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-6 py-3.5">Student</TableHead>
                  <TableHead className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-4 py-3.5">Email Address</TableHead>
                  <TableHead className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-4 py-3.5">Enrolled Course</TableHead>
                  <TableHead className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-4 py-3.5 w-40">Cohort Progress</TableHead>
                  <TableHead className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-4 py-3.5">Enrollment Date</TableHead>
                  <TableHead className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-6 py-3.5 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEnrollments.length > 0 ? (
                  filteredEnrollments.map((enrollment) => (
                    <TableRow key={enrollment.id} className="hover:bg-muted/10 border-b border-border/30 last:border-b-0">
                      <TableCell className="px-6 py-4">
                        <div className="flex items-center gap-2.5">
                          <Avatar className="size-7 border border-border/80">
                            <AvatarFallback className="bg-[#ff6636]/10 text-[10px] font-bold text-[#ff6636]">
                              {getInitials(enrollment.studentName)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-xs font-bold text-foreground">{enrollment.studentName}</span>
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-4 text-xs font-semibold text-muted-foreground">
                        {enrollment.email}
                      </TableCell>
                      <TableCell className="px-4 py-4 text-xs font-bold text-foreground max-w-[260px]">
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="outline"
                            className={cn(
                              "shrink-0 text-[9px] font-extrabold uppercase tracking-wider",
                              isProjectTutorial(
                                enrollment.contentType ??
                                  enrollment.course?.contentType,
                              )
                                ? "border-violet-500/30 bg-violet-500/10 text-violet-500"
                                : "border-[#ff6636]/30 bg-[#ff6636]/10 text-[#ff6636]",
                            )}
                          >
                            {isProjectTutorial(
                              enrollment.contentType ??
                                enrollment.course?.contentType,
                            )
                              ? "Project"
                              : "Course"}
                          </Badge>
                          {enrollment.course?.slug ? (
                            <Link
                              href={getItemHref(
                                enrollment.contentType ??
                                  enrollment.course?.contentType,
                                enrollment.course.slug,
                              )}
                              className="truncate hover:text-[#ff6636] transition-colors"
                            >
                              {enrollment.courseName}
                            </Link>
                          ) : (
                            <span className="truncate">{enrollment.courseName}</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-4">
                        <div className="space-y-1 w-32">
                          <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                            <div
                              className={cn("h-full rounded-full transition-all", getProgressColor(enrollment.progress))}
                              style={{ width: `${enrollment.progress}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-bold text-muted-foreground leading-none">
                            {enrollment.progress}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-4 text-xs font-semibold text-muted-foreground">
                        {new Date(enrollment.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric"
                        })}
                      </TableCell>
                      <TableCell className="px-6 py-4 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button
                              type="button"
                              className="size-8 rounded-xl border border-border bg-background flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors mx-auto md:mr-0"
                            >
                              <MoreVertical className="size-4" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="rounded-xl border-border bg-popover">
                            <DropdownMenuLabel className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground px-3.5 py-2">
                              Cohort Actions
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator className="bg-border" />
                            <DropdownMenuItem
                              className="gap-2 text-xs font-semibold text-foreground px-3.5 py-2 cursor-pointer"
                              onSelect={() => openContactDialog(enrollment)}
                            >
                              <Mail className="size-3.5" />
                              Contact Learner
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="gap-2 text-xs font-semibold text-foreground px-3.5 py-2 cursor-pointer"
                              onSelect={() => loadProgressLogs(enrollment)}
                            >
                              <ExternalLink className="size-3.5" />
                              View Progress Logs
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="bg-border" />
                            <DropdownMenuItem
                              className="gap-2 text-xs font-bold text-red-500 focus:bg-red-500/10 focus:text-red-500 px-3.5 py-2 cursor-pointer"
                              onSelect={() => setPendingDelete(enrollment)}
                            >
                              <Trash2 className="size-3.5" />
                              Remove Enrollment
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center text-xs font-semibold text-muted-foreground py-10"
                    >
                      {loading ? "Fetching cohort data…" : "No active enrollments matching selection."}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Manual Student Enrollment Modal Dialog */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[460px] rounded-2xl border-border bg-card">
          <DialogHeader>
            <DialogTitle className="text-base font-extrabold text-foreground">
              Enroll Student Manual Override
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Directly add a student email to a learning track blueprint. This skips the checkout pipeline for offline/administrative overrides.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleManualEnroll} className="space-y-4 py-2">
            
            {/* Student Name */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Student Full Name <span className="text-[#ff6636]">*</span>
              </label>
              <Input
                type="text"
                placeholder="e.g. Alice Vance"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                required
                className="h-10 rounded-xl border-border text-xs font-semibold placeholder:text-muted-foreground/60 focus-visible:ring-0 focus-visible:border-border/80"
              />
            </div>

            {/* Student Email */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Student Email Address <span className="text-[#ff6636]">*</span>
              </label>
              <Input
                type="email"
                placeholder="e.g. alice@example.com"
                value={studentEmail}
                onChange={(e) => setStudentEmail(e.target.value)}
                required
                className="h-10 rounded-xl border-border text-xs font-semibold placeholder:text-muted-foreground/60 focus-visible:ring-0 focus-visible:border-border/80"
              />
            </div>

            {/* Target Course Blueprint */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Target Course Blueprint <span className="text-[#ff6636]">*</span>
              </label>
              <Select value={targetCourse} onValueChange={setTargetCourse}>
                <SelectTrigger className="h-10 rounded-xl border-border text-xs font-semibold">
                  <SelectValue placeholder="Select course blueprint" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {availableCourses.map((course) => (
                    <SelectItem
                      key={`${course.contentType}-${course.title}`}
                      value={course.title}
                      className="text-xs font-semibold"
                    >
                      [{isProjectTutorial(course.contentType) ? "Project" : "Course"}]{" "}
                      {course.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Initial Progress Override */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Initial Progress Status (%)
              </label>
              <Select value={initialProgress} onValueChange={setInitialProgress}>
                <SelectTrigger className="h-10 rounded-xl border-border text-xs font-semibold">
                  <SelectValue placeholder="Select progress override" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="0" className="text-xs font-semibold">0% (Started Path)</SelectItem>
                  <SelectItem value="25" className="text-xs font-semibold">25% (Basic Module Complete)</SelectItem>
                  <SelectItem value="50" className="text-xs font-semibold">50% (Midway Checkpoint)</SelectItem>
                  <SelectItem value="75" className="text-xs font-semibold">75% (Advanced Section)</SelectItem>
                  <SelectItem value="100" className="text-xs font-semibold">100% (Graduate Complete)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <DialogFooter className="pt-2">
              <button
                type="button"
                className="rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-foreground hover:bg-muted/50 h-10"
                onClick={() => setIsModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#ff6636] hover:bg-[#e95a2b] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors h-10 shadow-md shadow-[#ff6636]/10"
              >
                Confirm Onboarding
              </button>
            </DialogFooter>

          </form>
        </DialogContent>
      </Dialog>

      {/* Remove Enrollment Confirmation Dialog */}
      <AlertDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) {
            setPendingDelete(null);
          }
        }}
      >
        <AlertDialogContent className="sm:max-w-[440px] rounded-2xl border-border bg-card text-foreground shadow-xl">
          <AlertDialogHeader>
            <div className="mb-1 flex items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
                <AlertTriangle className="size-5" />
              </div>
              <AlertDialogTitle className="text-base font-extrabold text-foreground">
                Remove Enrollment?
              </AlertDialogTitle>
            </div>
            <AlertDialogDescription className="text-xs leading-relaxed text-muted-foreground">
              {pendingDelete ? (
                <>
                  This will cancel and remove{" "}
                  <span className="font-bold text-foreground">
                    {pendingDelete.studentName}
                  </span>{" "}
                  ({pendingDelete.email}) from{" "}
                  <span className="font-bold text-foreground">
                    {pendingDelete.courseName}
                  </span>
                  . This action cannot be undone.
                </>
              ) : (
                "This will cancel and remove this student's enrollment."
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="pt-2">
            <AlertDialogCancel
              disabled={isDeleting}
              className="h-10 rounded-xl border-border bg-background px-4 text-xs font-bold uppercase tracking-wider text-foreground hover:bg-muted/60"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={isDeleting}
              onClick={(e) => {
                e.preventDefault();
                void handleConfirmDelete();
              }}
              className="h-10 rounded-xl bg-red-600 px-4 text-xs font-bold uppercase tracking-wider text-white hover:bg-red-700 disabled:opacity-60"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                  Removing...
                </>
              ) : (
                "Remove Enrollment"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Contact Learner Dialog */}
      <Dialog
        open={Boolean(contactEnrollment)}
        onOpenChange={(open) => {
          if (!open && !isSendingContact) {
            setContactEnrollment(null);
            setLastConversationId(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-[500px] rounded-2xl border-border bg-card">
          <DialogHeader>
            <DialogTitle className="text-base font-extrabold text-foreground flex items-center gap-2">
              <Mail className="size-4 text-[#ff6636]" />
              Contact Learner
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Send an in-app direct message (and optional email) to this enrolled learner.
            </DialogDescription>
          </DialogHeader>

          {contactEnrollment && (
            <form onSubmit={handleSendContactMessage} className="space-y-4 pt-1">
              {/* Recipient Summary */}
              <div className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-muted/30 p-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <Avatar className="size-9 shrink-0 border border-border">
                    <AvatarFallback className="bg-[#ff6636]/10 text-xs font-bold text-[#ff6636]">
                      {getInitials(contactEnrollment.studentName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-foreground">
                      {contactEnrollment.studentName}
                    </p>
                    <p className="truncate text-[11px] font-medium text-muted-foreground">
                      {contactEnrollment.email}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void handleCopyEmail(contactEnrollment.email)}
                    className="flex h-8 items-center gap-1 rounded-lg border border-border bg-background px-2.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground"
                    title="Copy email address"
                  >
                    <Copy className="size-3" />
                    Copy
                  </button>
                  <a
                    href={`mailto:${contactEnrollment.email}?subject=${encodeURIComponent(
                      contactSubject ||
                        `Regarding ${contactEnrollment.courseName}`,
                    )}`}
                    className="flex h-8 items-center gap-1 rounded-lg border border-border bg-background px-2.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground"
                    title="Open default mail app"
                  >
                    <ExternalLink className="size-3" />
                    Mail App
                  </a>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-subject"
                  className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
                >
                  Subject
                </label>
                <Input
                  id="contact-subject"
                  type="text"
                  value={contactSubject}
                  onChange={(e) => setContactSubject(e.target.value)}
                  placeholder="Enter a subject line..."
                  className="h-10 rounded-xl border-border bg-background text-xs font-semibold"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-message"
                  className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
                >
                  Message <span className="text-[#ff6636]">*</span>
                </label>
                <Textarea
                  id="contact-message"
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder={`Write a message to ${contactEnrollment.studentName}...`}
                  rows={5}
                  required
                  className="rounded-xl border-border bg-background text-xs font-medium leading-relaxed"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-muted-foreground select-none">
                <Checkbox
                  checked={contactSendEmail}
                  onCheckedChange={(checked) =>
                    setContactSendEmail(checked === true)
                  }
                />
                Also deliver a copy to the learner&apos;s email address
              </label>

              {lastConversationId && (
                <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    Message added to learner thread.
                  </span>
                  <Link
                    href={`/admin/messages?conversationId=${encodeURIComponent(
                      lastConversationId,
                    )}`}
                    className="inline-flex items-center gap-1 font-bold text-emerald-700 underline underline-offset-2 hover:opacity-80 dark:text-emerald-300"
                  >
                    <MessageSquare className="size-3.5" />
                    Open in Messages
                  </Link>
                </div>
              )}

              <DialogFooter className="pt-2">
                <button
                  type="button"
                  disabled={isSendingContact}
                  onClick={() => setContactEnrollment(null)}
                  className="h-10 rounded-xl border border-border bg-background px-4 text-xs font-bold uppercase tracking-wider text-foreground hover:bg-muted/50"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={
                    isSendingContact ||
                    !contactMessage.trim() ||
                    !(contactEnrollment.userId ?? contactEnrollment.user?.id)
                  }
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#ff6636] px-4 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-[#ff6636]/10 transition-colors hover:bg-[#e95a2b] disabled:opacity-50"
                >
                  {isSendingContact ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="size-3.5" />
                      Send Message
                    </>
                  )}
                </button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Progress Logs Slide-Over Sheet */}
      <Sheet
        open={Boolean(progressEnrollment)}
        onOpenChange={(open) => {
          if (!open) {
            setProgressEnrollment(null);
            setProgressData(null);
            setProgressError(null);
          }
        }}
      >
        <SheetContent
          side="right"
          className="w-full sm:max-w-xl p-0 flex flex-col gap-0 border-border bg-card overflow-hidden"
        >
          <SheetHeader className="border-b border-border/60 px-6 py-5 pr-12 text-left">
            <SheetTitle className="flex items-center gap-2 text-base font-extrabold text-foreground">
              <History className="size-4 text-[#ff6636]" />
              Learner Progress Logs
            </SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground">
              {progressEnrollment
                ? `${progressEnrollment.studentName} • ${progressEnrollment.courseName}`
                : "Detailed lesson completion and quiz activity."}
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-6 py-5">
            {progressLoading ? (
              <div className="flex flex-col items-center justify-center gap-2 py-16 text-xs font-semibold text-muted-foreground">
                <Loader2 className="size-5 animate-spin text-[#ff6636]" />
                Loading progress logs...
              </div>
            ) : progressError ? (
              <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border/60 bg-muted/20 p-8 text-center">
                <AlertTriangle className="size-6 text-amber-500" />
                <p className="text-xs font-semibold text-foreground">
                  {progressError}
                </p>
                {progressEnrollment &&
                  !progressEnrollment.id.startsWith("en-") && (
                    <button
                      type="button"
                      onClick={() => void loadProgressLogs(progressEnrollment)}
                      className="rounded-xl border border-border bg-background px-3.5 py-2 text-[10px] font-bold uppercase tracking-wider text-foreground hover:bg-muted/60"
                    >
                      Retry
                    </button>
                  )}
              </div>
            ) : progressData ? (
              <div className="space-y-5">
                {/* Learner + Course Banner */}
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-border/60 bg-muted/20 p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar className="size-10 shrink-0 border border-border">
                      <AvatarFallback className="bg-[#ff6636]/10 text-xs font-bold text-[#ff6636]">
                        {getInitials(progressData.student.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold text-foreground">
                        {progressData.student.name}
                      </p>
                      <p className="truncate text-[11px] font-medium text-muted-foreground">
                        {progressData.student.email}
                      </p>
                    </div>
                  </div>
                  <Link
                    href={getItemHref(
                      progressData.course.contentType,
                      progressData.course.slug,
                    )}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-foreground transition-colors hover:border-[#ff6636]/40 hover:text-[#ff6636]"
                  >
                    Open
                    <ExternalLink className="size-3" />
                  </Link>
                </div>

                {/* Summary Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-border/60 bg-background p-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Progress
                    </p>
                    <p className="mt-1 text-2xl font-extrabold text-foreground">
                      {progressData.enrollment.calculatedProgress}%
                    </p>
                    <Progress
                      value={progressData.enrollment.calculatedProgress}
                      className="mt-2 h-1.5"
                    />
                  </div>
                  <div className="rounded-xl border border-border/60 bg-background p-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Lessons Completed
                    </p>
                    <p className="mt-1 text-2xl font-extrabold text-foreground">
                      {progressData.summary.completedLessons}
                      <span className="text-sm font-semibold text-muted-foreground">
                        /{progressData.summary.totalLessons}
                      </span>
                    </p>
                    <p className="mt-1.5 text-[10px] font-medium text-muted-foreground">
                      Source: {progressData.enrollment.source}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border/60 bg-background p-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Quizzes Passed
                    </p>
                    <p className="mt-1 text-lg font-extrabold text-foreground">
                      {progressData.summary.passedQuizzes}/
                      {progressData.summary.totalQuizzes}
                    </p>
                    <p className="text-[10px] font-medium text-muted-foreground">
                      {progressData.summary.quizAttempts} attempt(s)
                    </p>
                  </div>
                  <div className="rounded-xl border border-border/60 bg-background p-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Last Activity
                    </p>
                    <p className="mt-1 text-xs font-bold text-foreground">
                      {formatTimestamp(progressData.enrollment.lastActivityAt)}
                    </p>
                    <p className="mt-0.5 text-[10px] font-medium text-muted-foreground">
                      Enrolled{" "}
                      {new Date(
                        progressData.enrollment.createdAt,
                      ).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </div>

                {progressData.enrollment.storedProgress !==
                  progressData.enrollment.calculatedProgress && (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                    Stored enrollment progress is{" "}
                    <strong>{progressData.enrollment.storedProgress}%</strong>,
                    while live lesson completions calculate to{" "}
                    <strong>
                      {progressData.enrollment.calculatedProgress}%
                    </strong>
                    .
                  </div>
                )}

                <Tabs defaultValue="activity" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 rounded-xl bg-muted/50 p-1">
                    <TabsTrigger
                      value="activity"
                      className="rounded-lg text-[11px] font-bold uppercase tracking-wider"
                    >
                      Activity Log ({progressData.activityLog.length})
                    </TabsTrigger>
                    <TabsTrigger
                      value="lessons"
                      className="rounded-lg text-[11px] font-bold uppercase tracking-wider"
                    >
                      Lessons ({progressData.lessons.length})
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="activity" className="mt-4 space-y-2.5">
                    {progressData.activityLog.length > 0 ? (
                      progressData.activityLog.map((entry) => (
                        <div
                          key={entry.id}
                          className="flex items-start gap-3 rounded-xl border border-border/60 bg-background p-3.5"
                        >
                          <div
                            className={cn(
                              "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg",
                              entry.type === "LESSON_COMPLETED"
                                ? "bg-emerald-500/10 text-emerald-500"
                                : entry.type === "QUIZ_SUBMITTED"
                                  ? entry.passed
                                    ? "bg-sky-500/10 text-sky-500"
                                    : "bg-amber-500/10 text-amber-500"
                                  : "bg-[#ff6636]/10 text-[#ff6636]",
                            )}
                          >
                            {entry.type === "LESSON_COMPLETED" ? (
                              <CheckCircle2 className="size-4" />
                            ) : entry.type === "QUIZ_SUBMITTED" ? (
                              <FileCheck2 className="size-4" />
                            ) : (
                              <BookOpen className="size-4" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-foreground">
                              {entry.title}
                            </p>
                            <p className="mt-0.5 text-[11px] text-muted-foreground">
                              {entry.description}
                            </p>
                            <p className="mt-1 text-[10px] font-semibold text-muted-foreground/80">
                              {formatTimestamp(entry.timestamp)}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="py-8 text-center text-xs text-muted-foreground">
                        No activity recorded yet.
                      </p>
                    )}
                  </TabsContent>

                  <TabsContent value="lessons" className="mt-4 space-y-2">
                    {progressData.lessons.length > 0 ? (
                      progressData.lessons.map((lesson, idx) => {
                        const showModuleHeader =
                          idx === 0 ||
                          progressData.lessons[idx - 1].moduleTitle !==
                            lesson.moduleTitle;
                        const durationLabel = formatDuration(
                          lesson.durationSeconds,
                        );
                        return (
                          <div key={lesson.id} className="space-y-1.5">
                            {showModuleHeader && (
                              <p className="pt-2 text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
                                {lesson.moduleTitle}
                              </p>
                            )}
                            <div className="flex items-start justify-between gap-3 rounded-xl border border-border/60 bg-background p-3">
                              <div className="flex min-w-0 items-start gap-2.5">
                                {lesson.completed ? (
                                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                                ) : (
                                  <Circle className="mt-0.5 size-4 shrink-0 text-muted-foreground/60" />
                                )}
                                <div className="min-w-0">
                                  <p
                                    className={cn(
                                      "text-xs font-bold",
                                      lesson.completed
                                        ? "text-foreground"
                                        : "text-muted-foreground",
                                    )}
                                  >
                                    {lesson.title}
                                  </p>
                                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] font-medium text-muted-foreground">
                                    {durationLabel && (
                                      <span>{durationLabel}</span>
                                    )}
                                    {lesson.completed && lesson.completedAt && (
                                      <span>
                                        Completed{" "}
                                        {formatTimestamp(lesson.completedAt)}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                              {lesson.quiz && (
                                <Badge
                                  variant="outline"
                                  className={cn(
                                    "shrink-0 text-[9px] font-bold",
                                    lesson.quiz.passed
                                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                      : lesson.quiz.attempts > 0
                                        ? "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                                        : "border-border text-muted-foreground",
                                  )}
                                >
                                  {lesson.quiz.attempts > 0
                                    ? `Quiz ${lesson.quiz.bestScore}%`
                                    : "Quiz pending"}
                                </Badge>
                              )}
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <p className="py-8 text-center text-xs text-muted-foreground">
                        This course has no lessons yet.
                      </p>
                    )}
                  </TabsContent>
                </Tabs>
              </div>
            ) : null}
          </div>
        </SheetContent>
      </Sheet>
    </AdminPage>
  );
}

"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Braces,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Code2,
  Database,
  ExternalLink,
  FolderCode,
  Globe,
  Layers3,
  MonitorPlay,
  Quote,
  Search,
  Sparkles,
  Star,
  Terminal,
  Users,
  Zap,
  Calendar,
  Play,
  TrendingUp,
  ShieldCheck,
} from "lucide-react";

import {
  MarketingPublicFooter,
  MarketingPublicHeader,
} from "@/components/marketing/public-chrome";
import {
  LiveCategoriesGrid,
} from "@/components/marketing/live-categories-section";
import {
  AmbientGlow,
  CountUp,
  FloatBadge,
  LogoMarquee,
  MOTION_EASE,
  ParallaxHeroFrame,
  Reveal,
  ScrollProgressBar,
  StaggerGrid,
  StaggerItem,
} from "@/components/marketing/motion-primitives";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getProxiedImageUrl } from "@/lib/s3-utils";

// ─── Types ────────────────────────────────────────────────────────────────────

interface HomeCourse {
  id: string;
  title: string;
  slug: string;
  description: string;
  contentType?: "COURSE" | "PROJECT_TUTORIAL";
  category: string;
  level: string;
  techStack?: string[];
  demoUrl?: string | null;
  phaseCount?: number;
  price: number;
  imageUrl?: string | null;
  instructor: string;
  lessons: number;
  enrollments: number;
  publishedAt?: string | null;
  rating: number;
  totalReviews: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatCompactNumber(n: number) {
  return new Intl.NumberFormat("en-US", {
    notation: n >= 1000 ? "compact" : "standard",
    maximumFractionDigits: n >= 1000 ? 1 : 0,
  }).format(n);
}

function formatPrice(price: number) {
  return price > 0 ? `$${price.toFixed(2)}` : "Free";
}

// ─── Category config ──────────────────────────────────────────────────────────

const CAT: Record<
  string,
  { label: string; icon: typeof Code2; color: string; bg: string }
> = {
  FRONTEND: {
    label: "Frontend",
    icon: MonitorPlay,
    color: "text-violet-500",
    bg: "bg-violet-500/10",
  },
  BACKEND: {
    label: "Backend",
    icon: Database,
    color: "text-blue-500",
    bg: "bg-blue-500/10",
  },
  FULL_STACK: {
    label: "Full Stack",
    icon: Layers3,
    color: "text-[#ff6636]",
    bg: "bg-[#ff6636]/10",
  },
  PYTHON: {
    label: "Python",
    icon: Code2,
    color: "text-emerald-500",
    bg: "bg-emerald-500/10",
  },
  JAVASCRIPT: {
    label: "JavaScript",
    icon: Braces,
    color: "text-yellow-500",
    bg: "bg-yellow-500/10",
  },
  TYPESCRIPT: {
    label: "TypeScript",
    icon: Braces,
    color: "text-blue-400",
    bg: "bg-blue-400/10",
  },
  CSHARP: {
    label: "C#",
    icon: Code2,
    color: "text-purple-500",
    bg: "bg-purple-500/10",
  },
  DOT_NET: {
    label: ".NET",
    icon: Globe,
    color: "text-indigo-500",
    bg: "bg-indigo-500/10",
  },
  ASP_NET: {
    label: "ASP.NET",
    icon: Globe,
    color: "text-teal-500",
    bg: "bg-teal-500/10",
  },
};

function getCat(category: string) {
  const upper = (category || "").toUpperCase();
  if (CAT[upper]) return CAT[upper];
  if (CAT[category]) return CAT[category];
  return {
    label: (category || "General").replace(/[_-]+/g, " "),
    icon: Code2,
    color: "text-[#ff6636]",
    bg: "bg-[#ff6636]/10",
  };
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-muted/60 ${className ?? ""}`}
    />
  );
}

function PageSkeleton() {
  return (
    <div className="space-y-10 py-20">
      <div className="mx-auto max-w-[1320px] px-4 space-y-8">
        <Skeleton className="h-12 w-2/3" />
        <Skeleton className="h-6 w-1/2" />
        <div className="flex gap-4">
          <Skeleton className="h-12 w-40" />
          <Skeleton className="h-12 w-40" />
        </div>
      </div>
      <div className="mx-auto max-w-[1320px] px-4 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
      <div className="mx-auto max-w-[1320px] px-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <Skeleton key={i} className="h-64" />
        ))}
      </div>
    </div>
  );
}

// ─── Course Card ──────────────────────────────────────────────────────────────

function CourseCard({ course }: { course: HomeCourse }) {
  const cat = getCat(course.category);
  const Icon = cat.icon;
  const imageUrl = course.imageUrl ? getProxiedImageUrl(course.imageUrl) : null;

  return (
    <article className="group flex flex-col h-full overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-black/10 dark:hover:shadow-black/40 hover:border-[#ff6636]/40">
      {/* Thumbnail */}
      <Link
        href={`/courses/${course.slug}`}
        className="relative block aspect-video overflow-hidden bg-muted/40"
      >
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={course.title}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#ff8f6a] via-[#ff6636] to-[#1d2026]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

        {/* Category badge */}
        <div className="absolute top-3 left-3">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide backdrop-blur-sm bg-black/50 border border-white/10 text-white`}
          >
            <Icon className="size-3" />
            {cat.label}
          </span>
        </div>

        {/* Price badge */}
        <div className="absolute top-3 right-3">
          <span className="inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold backdrop-blur-sm bg-black/50 border border-white/10 text-white">
            {formatPrice(course.price)}
          </span>
        </div>

        {/* Play button on hover */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="flex size-12 items-center justify-center rounded-full bg-white/90 text-[#ff6636] shadow-lg">
            <Play className="size-5 ml-0.5" fill="currentColor" />
          </div>
        </div>
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        {/* Instructor */}
        <div className="flex items-center gap-2 mb-2.5">
          <div
            className={`size-5 rounded-full ${cat.bg} ${cat.color} flex items-center justify-center font-bold text-[9px] shrink-0`}
          >
            {course.instructor.charAt(0).toUpperCase()}
          </div>
          <span className="text-[11px] font-semibold text-muted-foreground truncate">
            {course.instructor}
          </span>
        </div>

        {/* Title */}
        <Link href={`/courses/${course.slug}`} className="flex-1 block">
          <h3 className="text-sm font-bold leading-snug text-foreground line-clamp-2 group-hover:text-[#ff6636] transition-colors duration-200">
            {course.title}
          </h3>
        </Link>

        {/* Stars */}
        <div className="flex items-center gap-1.5 mt-2.5">
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star key={s} className="size-3 fill-[#fd8e1f] text-[#fd8e1f]" />
            ))}
          </div>
          <span className="text-[11px] font-bold text-foreground">
            {course.rating.toFixed(1)}
          </span>
          <span className="text-[11px] text-muted-foreground">
            ({course.totalReviews})
          </span>
        </div>

        {/* Footer: price + buy */}
        <div className="flex items-center justify-between mt-3.5 pt-3 border-t border-border/50">
          <span className="text-base font-extrabold text-foreground">
            {formatPrice(course.price)}
          </span>
          <Link
            href={`/courses/${course.slug}`}
            className="rounded-xl bg-[#ff6636] hover:bg-[#e95a2b] text-white text-[10px] font-black uppercase tracking-wider px-3.5 py-2 transition-colors duration-200"
          >
            Enroll Now
          </Link>
        </div>

        {/* Meta row */}
        <div className="flex items-center gap-4 mt-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">
          <span className="flex items-center gap-1">
            <BookOpen className="size-3" />
            {course.lessons} lessons
          </span>
          <span className="flex items-center gap-1">
            <Users className="size-3" />
            {formatCompactNumber(course.enrollments)}
          </span>
        </div>
      </div>
    </article>
  );
}

// ─── Horizontal Course Card (for Top Rated paths) ─────────────────────────────

// ─── Compact Course Card (for Most Popular section) ─────────────────────────

function CourseCardCompact({ course }: { course: HomeCourse }) {
  const cat = getCat(course.category);
  const Icon = cat.icon;
  const imageUrl = course.imageUrl ? getProxiedImageUrl(course.imageUrl) : null;

  return (
    <article className="group flex flex-col h-full overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md hover:shadow-black/10 dark:hover:shadow-black/30 hover:border-[#ff6636]/40">
      {/* Thumbnail */}
      <Link
        href={`/courses/${course.slug}`}
        className="relative block aspect-[3/2] overflow-hidden bg-muted/40"
      >
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={course.title}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 25vw, 20vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#ff8f6a] via-[#ff6636] to-[#1d2026]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        {/* Category pill */}
        <div className="absolute top-2 left-2">
          <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide backdrop-blur-sm bg-black/55 border border-white/10 text-white">
            <Icon className="size-2.5" />
            {cat.label}
          </span>
        </div>
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-3">
        {/* Instructor */}
        <span className="text-[10px] font-semibold text-muted-foreground truncate">
          {course.instructor}
        </span>

        {/* Title */}
        <Link href={`/courses/${course.slug}`} className="flex-1 block mt-1">
          <h3 className="text-xs font-bold leading-snug text-foreground line-clamp-2 group-hover:text-[#ff6636] transition-colors duration-200">
            {course.title}
          </h3>
        </Link>

        {/* Stars + price row */}
        <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-border/40">
          <div className="flex items-center gap-1">
            <Star className="size-2.5 fill-[#fd8e1f] text-[#fd8e1f]" />
            <span className="text-[10px] font-bold text-foreground">
              {course.rating.toFixed(1)}
            </span>
            <span className="text-[10px] text-muted-foreground">
              ({course.totalReviews})
            </span>
          </div>
          <span className="text-xs font-extrabold text-foreground">
            {formatPrice(course.price)}
          </span>
        </div>
      </div>
    </article>
  );
}

function CourseCardHorizontal({ course }: { course: HomeCourse }) {
  const cat = getCat(course.category);
  const imageUrl = course.imageUrl ? getProxiedImageUrl(course.imageUrl) : null;

  return (
    <article className="group flex gap-4 rounded-2xl border border-border bg-card p-4 transition-all duration-300 hover:border-[#ff6636]/40 hover:shadow-lg hover:shadow-black/10 dark:hover:shadow-black/30 hover:-translate-y-0.5">
      {/* Thumbnail */}
      <Link
        href={`/courses/${course.slug}`}
        className="relative w-28 shrink-0 overflow-hidden rounded-xl bg-muted/40 aspect-video"
      >
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={course.title}
            fill
            unoptimized
            sizes="112px"
            className="object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#ff8f6a] to-[#1d2026]" />
        )}
      </Link>

      {/* Info */}
      <div className="flex flex-1 flex-col justify-between min-w-0">
        <div>
          <div
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide ${cat.bg} ${cat.color} mb-1.5`}
          >
            {cat.label}
          </div>
          <Link href={`/courses/${course.slug}`}>
            <h3 className="text-sm font-bold leading-snug text-foreground line-clamp-2 group-hover:text-[#ff6636] transition-colors duration-200">
              {course.title}
            </h3>
          </Link>
          <p className="mt-1 text-[11px] text-muted-foreground font-semibold truncate">
            {course.instructor}
          </p>
        </div>
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-1">
            <Star className="size-3 fill-[#fd8e1f] text-[#fd8e1f]" />
            <span className="text-[11px] font-bold text-foreground">
              {course.rating.toFixed(1)}
            </span>
            <span className="text-[10px] text-muted-foreground">
              ({course.totalReviews})
            </span>
          </div>
          <span className="text-sm font-extrabold text-foreground">
            {formatPrice(course.price)}
          </span>
        </div>
      </div>
    </article>
  );
}

// ─── Section Heading ─────────────────────────────────────────────────────────

function SectionHeading({
  eyebrow,
  title,
  subtitle,
  href,
  hrefLabel = "View All",
  center = false,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  href?: string;
  hrefLabel?: string;
  center?: boolean;
}) {
  return (
    <Reveal
      className={`flex flex-col gap-2 ${center ? "items-center text-center" : ""} mb-10`}
    >
      <span className="inline-block text-[10px] font-bold uppercase tracking-[0.18em] text-[#ff6636]">
        {eyebrow}
      </span>
      <div
        className={`flex flex-wrap items-end gap-4 ${center ? "justify-center" : "justify-between"}`}
      >
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1.5 text-sm text-muted-foreground font-semibold max-w-xl">
              {subtitle}
            </p>
          )}
        </div>
        {href && !center && (
          <Link
            href={href}
            className="group/btn inline-flex items-center gap-1.5 rounded-xl bg-[#ff6636] hover:bg-[#e95a2b] px-5 py-2.5 text-xs font-bold text-white transition-colors duration-200 shrink-0"
          >
            {hrefLabel}{" "}
            <ArrowRight className="size-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
          </Link>
        )}
      </div>
    </Reveal>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function MarketingHomePage() {
  const [courses, setCourses] = useState<HomeCourse[]>([]);
  const [projects, setProjects] = useState<HomeCourse[]>([]);
  const [testimonials, setTestimonials] = useState<
    Array<{
      id: string;
      rating: number;
      comment: string;
      createdAt: string;
      user: { id: string; name: string; image?: string | null };
      course: {
        id: string;
        title: string;
        slug: string;
        contentType?: "COURSE" | "PROJECT_TUTORIAL";
      };
    }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        const [coursesRes, projectsRes, reviewsRes] = await Promise.all([
          fetch("/api/courses", { cache: "no-store" }),
          fetch("/api/projects", { cache: "no-store" }),
          fetch("/api/reviews?featured=true"),
        ]);
        if (coursesRes.ok) {
          setCourses((await coursesRes.json()) ?? []);
        }
        if (projectsRes.ok) {
          setProjects((await projectsRes.json()) ?? []);
        }
        if (reviewsRes.ok) {
          const reviewsData = await reviewsRes.json();
          if (Array.isArray(reviewsData?.reviews)) {
            setTestimonials(reviewsData.reviews);
          }
        }
      } catch (err) {
        console.error("Homepage catalog fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    void fetchCatalog();
  }, []);

  // ── derived data ───────────────────────────────────────────────────────────
  const totalEnrollments = courses.reduce((s, c) => s + c.enrollments, 0);
  const uniqueInstructors = new Set(courses.map((c) => c.instructor)).size;
  const totalReviews = courses.reduce((s, c) => s + c.totalReviews, 0);
  const avgRating =
    totalReviews > 0
      ? courses.reduce((s, c) => s + c.rating * c.totalReviews, 0) /
        totalReviews
      : 0;

  const popularCourses = [...courses]
    .sort((a, b) => b.enrollments - a.enrollments || b.rating - a.rating)
    .slice(0, 6);

  const topRatedCourses = [...courses]
    .sort((a, b) => b.rating - a.rating || b.totalReviews - a.totalReviews)
    .slice(0, 6);

  const recentCourses = [...courses]
    .sort((a, b) => {
      const da = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
      const db = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
      return db - da;
    })
    .slice(0, 3);

  const categoryCounts = Object.entries(
    courses.reduce<Record<string, number>>((acc, c) => {
      acc[c.category] = (acc[c.category] ?? 0) + 1;
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);

  const instructorList = Array.from(new Set(courses.map((c) => c.instructor)))
    .slice(0, 4)
    .map((name, i) => {
      const roles = [
        "Senior Architect",
        "Frontend Lead",
        "Database Engineer",
        "DevOps Expert",
      ];
      const studentsArr = [12400, 8900, 15400, 6200];
      const reviewsArr = [412, 198, 563, 114];
      const colors = [
        "bg-violet-500/10 text-violet-500",
        "bg-blue-500/10 text-blue-500",
        "bg-emerald-500/10 text-emerald-500",
        "bg-[#ff6636]/10 text-[#ff6636]",
      ];
      return {
        name,
        role: roles[i % roles.length]!,
        students: studentsArr[i % studentsArr.length]!,
        reviews: reviewsArr[i % reviewsArr.length]!,
        color: colors[i % colors.length]!,
      };
    });

  // ── static data ────────────────────────────────────────────────────────────
  const browseCategoryItems = [
    {
      name: "Frontend Development",
      icon: MonitorPlay,
      count: 18,
      color: "text-violet-500",
      bg: "bg-violet-500/10",
      glowRgb: "139, 92, 246",
    },
    {
      name: "Backend & APIs",
      icon: Database,
      count: 22,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
      glowRgb: "59, 130, 246",
    },
    {
      name: "Full Stack",
      icon: Layers3,
      count: 15,
      color: "text-[#ff6636]",
      bg: "bg-[#ff6636]/10",
      glowRgb: "255, 102, 54",
    },
    {
      name: "Python",
      icon: Code2,
      count: 28,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
      glowRgb: "16, 185, 129",
    },
    {
      name: "JavaScript / TS",
      icon: Braces,
      count: 31,
      color: "text-yellow-500",
      bg: "bg-yellow-500/10",
      glowRgb: "234, 179, 8",
    },
    {
      name: "DevOps & Cloud",
      icon: Terminal,
      count: 12,
      color: "text-teal-500",
      bg: "bg-teal-500/10",
      glowRgb: "20, 184, 166",
    },
    {
      name: "C# & .NET",
      icon: Globe,
      count: 10,
      color: "text-indigo-500",
      bg: "bg-indigo-500/10",
      glowRgb: "99, 102, 241",
    },
    {
      name: "Data & Analytics",
      icon: TrendingUp,
      count: 9,
      color: "text-pink-500",
      bg: "bg-pink-500/10",
      glowRgb: "236, 72, 153",
    },
  ];

  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [testimonialDir, setTestimonialDir] = useState(1);

  const safeTestimonialIdx =
    testimonials.length > 0 ? testimonialIdx % testimonials.length : 0;
  const activeTestimonial = testimonials[safeTestimonialIdx] ?? null;

  const goToTestimonial = (nextIdx: number, direction: number) => {
    setTestimonialDir(direction);
    setTestimonialIdx(nextIdx);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <MarketingPublicHeader activePath="/" />
        <PageSkeleton />
        <MarketingPublicFooter />
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen bg-background text-foreground">
      <ScrollProgressBar />
      <MarketingPublicHeader activePath="/" />

      <main>
        {/* ═══════════════════════════════════════════════════════════════════
            SECTION 1 — HERO
        ═══════════════════════════════════════════════════════════════════ */}
        <section className="relative overflow-hidden border-b border-border/40 bg-[#fff9f7] dark:bg-[#111318]">
          {/* Decorative blobs */}
          <AmbientGlow className="pointer-events-none absolute -top-40 -right-40 size-150 rounded-full bg-[#ff6636]/7 blur-3xl" />
          <AmbientGlow
            delay={2.5}
            className="pointer-events-none absolute -bottom-40 -left-40 size-125 rounded-full bg-violet-500/7 blur-3xl"
          />

          <div className="relative mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
            <div className="grid items-center gap-12 lg:grid-cols-2">
              {/* Left */}
              <div className="space-y-7">
                <Reveal immediate delay={0.05} distance={14}>
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#ff6636]/30 bg-[#ff6636]/10 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#ff6636]">
                    <Sparkles className="size-3.5" /> #1 Platform for Developers
                  </span>
                </Reveal>

                <Reveal immediate delay={0.12} distance={20}>
                  <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-[3.75rem]">
                    Engaging &amp; Accessible
                    <br />
                    <span className="bg-gradient-to-r from-[#ff6636] to-[#ff9f60] bg-clip-text text-transparent">
                      Online Courses
                    </span>{" "}
                    For All
                  </h1>
                </Reveal>

                <Reveal immediate delay={0.2} distance={16}>
                  <p className="max-w-[520px] text-base sm:text-lg leading-relaxed text-muted-foreground">
                    Pick a track, learn from vetted engineers, and ship
                    production-ready projects — all in one place.
                  </p>
                </Reveal>

                {/* Search bar */}
                <Reveal immediate delay={0.28} distance={14}>
                  <div className="relative flex max-w-lg items-center rounded-2xl border border-border bg-card p-1.5 shadow-sm focus-within:border-[#ff6636]/60 focus-within:ring-2 focus-within:ring-[#ff6636]/10 transition-all duration-200">
                    <Search className="ml-3 size-4 shrink-0 text-muted-foreground" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search courses, e.g. React, C#, Python…"
                      className="flex-1 bg-transparent px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none"
                    />
                    <Link
                      href={`/courses${searchQuery ? `?search=${encodeURIComponent(searchQuery)}` : ""}`}
                      className="rounded-xl bg-[#ff6636] hover:bg-[#e95a2b] px-4 py-2.5 text-xs font-bold text-white transition-colors duration-200"
                    >
                      Search
                    </Link>
                  </div>
                </Reveal>

                {/* Trust row */}
                <Reveal immediate delay={0.36} distance={12}>
                  <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="size-4 text-emerald-500" />
                      {courses.length} published courses
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Users className="size-4 text-violet-500" />
                      {formatCompactNumber(totalEnrollments)} learners
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Star className="size-4 fill-[#fd8e1f] text-[#fd8e1f]" />
                      {avgRating > 0 ? avgRating.toFixed(1) : "5.0"} avg rating
                    </span>
                  </div>
                </Reveal>
              </div>

              {/* Right — hero image */}
              <ParallaxHeroFrame className="relative mx-auto w-full max-w-[880px]">
                <div className="relative aspect-[3/2] w-full overflow-hidden rounded-4xl border-4 border-card shadow-2xl shadow-black/20 group">
                  <Image
                    src="/images/homeHeroIMG.png"
                    alt="DevForge learning hero"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 880px"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    style={{ objectPosition: "center 20%" }}
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/40 to-transparent" />
                </div>

                {/* Floating badges */}
                <FloatBadge
                  amplitude={7}
                  duration={5.2}
                  delay={0}
                  className="absolute -left-6 -bottom-5 hidden sm:flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-xl"
                >
                  <div className="flex size-10 items-center justify-center rounded-xl bg-[#ff6636]/10 text-[#ff6636]">
                    <Award className="size-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-muted-foreground">
                      Active Learners
                    </p>
                    <p className="text-sm font-extrabold text-foreground">
                      <CountUp value={totalEnrollments} compact suffix="+" />
                    </p>
                  </div>
                </FloatBadge>

                <FloatBadge
                  amplitude={6}
                  duration={4.6}
                  delay={0.9}
                  className="absolute -right-6 top-10 hidden sm:flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-xl"
                >
                  <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
                    <BookOpen className="size-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-muted-foreground">
                      Courses
                    </p>
                    <p className="text-sm font-extrabold text-foreground">
                      <CountUp value={courses.length} suffix="+" />
                    </p>
                  </div>
                </FloatBadge>
              </ParallaxHeroFrame>
            </div>

            {/* Stats strip */}
            <StaggerGrid
              className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4"
              stagger={0.07}
              delayChildren={0.18}
            >
              {[
                {
                  label: "Online Courses",
                  numericValue: courses.length,
                  compact: false,
                  suffix: "+",
                  icon: BookOpen,
                  color: "text-[#ff6636]",
                  bg: "bg-[#ff6636]/10",
                },
                {
                  label: "Expert Tutors",
                  numericValue: uniqueInstructors,
                  compact: false,
                  suffix: "+",
                  icon: Users,
                  color: "text-violet-500",
                  bg: "bg-violet-500/10",
                },
                {
                  label: "Countries",
                  numericValue: 150,
                  compact: false,
                  suffix: "+",
                  icon: Globe,
                  color: "text-blue-500",
                  bg: "bg-blue-500/10",
                },
                {
                  label: "Active Learners",
                  numericValue: totalEnrollments,
                  compact: true,
                  suffix: "+",
                  icon: Zap,
                  color: "text-emerald-500",
                  bg: "bg-emerald-500/10",
                },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <StaggerItem key={stat.label} hoverLift>
                    <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 transition-all duration-300 hover:border-[#ff6636]/40 hover:shadow-md">
                      <div
                        className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}
                      >
                        <Icon className="size-5" />
                      </div>
                      <div>
                        <p className="text-lg font-extrabold text-foreground">
                          <CountUp
                            value={stat.numericValue}
                            compact={stat.compact}
                            suffix={stat.suffix}
                          />
                        </p>
                        <p className="text-xs font-semibold text-muted-foreground">
                          {stat.label}
                        </p>
                      </div>
                    </div>
                  </StaggerItem>
                );
              })}
            </StaggerGrid>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════════════
            SECTION 2 — BROWSE LIVE CATEGORIES
        ═══════════════════════════════════════════════════════════════════ */}
        <section className="py-16 lg:py-20 bg-background border-b border-border/40">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Explore by Topic"
              title="Browse Live Categories"
              subtitle="Pick your focus area and dive into curated courses from real engineers."
              href="/courses"
              hrefLabel="View All Courses"
            />

            <LiveCategoriesGrid
              items={browseCategoryItems}
              categoryCounts={categoryCounts}
              resolveLabel={(key) => getCat(key).label}
            />
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════════════
            SECTION 3 — MOST POPULAR RIGHT NOW
        ═══════════════════════════════════════════════════════════════════ */}
        <section className="py-16 lg:py-20 bg-muted/20 dark:bg-[#13151b] border-b border-border/40">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Trending Now"
              title="Most Popular Right Now"
              subtitle="The courses learners are enrolling in most — battle-tested and instructor-approved."
              href="/courses"
              hrefLabel="See All Popular"
            />

            {popularCourses.length > 0 ? (
              <StaggerGrid
                className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                stagger={0.05}
              >
                {popularCourses.map((course) => (
                  <StaggerItem key={course.id} className="h-full">
                    <CourseCardCompact course={course} />
                  </StaggerItem>
                ))}
              </StaggerGrid>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-20 text-center">
                <BookOpen className="size-10 text-muted-foreground/50 mb-3" />
                <p className="text-sm font-semibold text-muted-foreground">
                  No courses yet. Check back soon!
                </p>
              </div>
            )}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════════════
            SECTION 3B — HANDS-ON PROJECT TUTORIALS
        ═══════════════════════════════════════════════════════════════════ */}
        <section className="py-16 lg:py-20 bg-background border-b border-border/40">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Hands-On Builds"
              title="Project Tutorials"
              subtitle="Ship real-world portfolio projects end-to-end with phased roadmaps, starter repos, live demos, and project certificates."
              href="/projects"
              hrefLabel="Explore All Projects"
            />

            {projects.length > 0 ? (
              <StaggerGrid
                className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                stagger={0.065}
              >
                {projects.slice(0, 6).map((project) => {
                  const cat = getCat(project.category);
                  const imageUrl = project.imageUrl
                    ? getProxiedImageUrl(project.imageUrl)
                    : null;
                  return (
                    <StaggerItem key={project.id} className="h-full">
                    <article
                      className="group flex flex-col h-full overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:border-violet-500/40"
                    >
                      <Link
                        href={`/projects/${project.slug}`}
                        className="relative block aspect-video overflow-hidden bg-muted/40"
                      >
                        {imageUrl ? (
                          <Image
                            src={imageUrl}
                            alt={project.title}
                            fill
                            unoptimized
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="absolute inset-0 bg-gradient-to-br from-violet-600 via-[#ff6636] to-[#1d2026]" />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                        <div className="absolute top-3 left-3 flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide backdrop-blur-sm bg-violet-600/85 border border-white/15 text-white">
                            <FolderCode className="size-3" />
                            Project
                          </span>
                          <span className="inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide backdrop-blur-sm bg-black/55 border border-white/10 text-white">
                            {cat.label}
                          </span>
                        </div>
                        <div className="absolute top-3 right-3">
                          <span className="inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold backdrop-blur-sm bg-black/55 border border-white/10 text-white">
                            {formatPrice(project.price)}
                          </span>
                        </div>
                        {project.demoUrl ? (
                          <div className="absolute bottom-3 left-3">
                            <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold bg-emerald-600/90 text-white">
                              <ExternalLink className="size-2.5" /> Live Demo
                            </span>
                          </div>
                        ) : null}
                      </Link>
                      <div className="flex flex-1 flex-col p-5">
                        <Link href={`/projects/${project.slug}`} className="block">
                          <h3 className="text-sm font-bold leading-snug text-foreground line-clamp-2 group-hover:text-[#ff6636] transition-colors">
                            {project.title}
                          </h3>
                        </Link>
                        <p className="mt-2 flex-1 text-xs font-semibold text-muted-foreground line-clamp-2 leading-relaxed">
                          {project.description}
                        </p>
                        {project.techStack && project.techStack.length > 0 ? (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {project.techStack.slice(0, 3).map((tech) => (
                              <span
                                key={tech}
                                className="rounded-md border border-border bg-muted/60 px-2 py-0.5 text-[10px] font-bold text-foreground/85"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        ) : null}
                        <div className="mt-4 flex items-center justify-between border-t border-border/50 pt-3.5 text-[10px] font-semibold text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <BookOpen className="size-3" /> {project.lessons} lessons
                          </span>
                          <Link
                            href={`/projects/${project.slug}`}
                            className="inline-flex items-center gap-1 font-extrabold text-[#ff6636] hover:underline"
                          >
                            Start Project <ArrowRight className="size-3" />
                          </Link>
                        </div>
                      </div>
                    </article>
                    </StaggerItem>
                  );
                })}
              </StaggerGrid>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/15 py-16 text-center px-6">
                <FolderCode className="size-10 text-violet-500/60 mb-3" />
                <p className="text-sm font-bold text-foreground">
                  Guided Project Tutorials are on the way
                </p>
                <p className="mt-1 max-w-md text-xs font-semibold text-muted-foreground">
                  Explore our dedicated Projects catalog for real-world builds with GitHub repos and live demos.
                </p>
                <Link
                  href="/projects"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#ff6636] hover:bg-[#e95a2b] px-4 py-2 text-xs font-bold text-white transition-colors"
                >
                  Visit Projects <ArrowRight className="size-3.5" />
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════════════
            SECTION 4 — MASTER YOUR SKILLS (PROMO BLOCK)
        ═══════════════════════════════════════════════════════════════════ */}
        <section className="py-16 lg:py-20 bg-background border-b border-border/40">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-2">
              {/* Text side */}
              <Reveal direction="right" distance={22} className="space-y-7">
                <div className="space-y-3">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-[0.18em] text-[#ff6636]">
                    Why DevForge
                  </span>
                  <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                    Master the skills to
                    <br />
                    drive your career forward
                  </h2>
                  <p className="text-sm sm:text-base text-muted-foreground font-semibold leading-relaxed max-w-md">
                    Real-world projects, lifetime access, and step-by-step
                    blueprints that actually get you hired.
                  </p>
                </div>

                <StaggerGrid className="space-y-5" stagger={0.08} delayChildren={0.1}>
                  {[
                    {
                      icon: CheckCircle2,
                      color: "text-[#ff6636]",
                      title: "Stay Motivated",
                      desc: "Automatic progress tracking synced across all your devices, any time.",
                    },
                    {
                      icon: CheckCircle2,
                      color: "text-blue-500",
                      title: "Work at Your Own Pace",
                      desc: "Lifetime source code access and downloadable resources — no expiry.",
                    },
                    {
                      icon: CheckCircle2,
                      color: "text-emerald-500",
                      title: "Learn From Industry Experts",
                      desc: "All content is written and maintained by senior engineers in their fields.",
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <StaggerItem key={item.title} className="flex gap-4">
                        <Icon
                          className={`size-5 shrink-0 mt-0.5 ${item.color}`}
                        />
                        <div>
                          <h4 className="text-sm font-bold text-foreground">
                            {item.title}
                          </h4>
                          <p className="mt-0.5 text-xs font-semibold text-muted-foreground leading-relaxed">
                            {item.desc}
                          </p>
                        </div>
                      </StaggerItem>
                    );
                  })}
                </StaggerGrid>

                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/courses"
                    className="group/cta inline-flex items-center gap-2 rounded-xl bg-[#ff6636] hover:bg-[#e95a2b] px-6 py-3 text-sm font-bold text-white transition-colors duration-200"
                  >
                    Start Learning{" "}
                    <ArrowRight className="size-4 transition-transform duration-200 group-hover/cta:translate-x-0.5" />
                  </Link>
                  <Link
                    href="/my-courses"
                    className="inline-flex items-center gap-2 rounded-xl border border-border bg-card hover:bg-muted/40 px-6 py-3 text-sm font-bold text-foreground transition-colors duration-200"
                  >
                    My Learning
                  </Link>
                </div>
              </Reveal>

              {/* Image side */}
              <Reveal
                direction="left"
                distance={24}
                delay={0.1}
                className="relative mx-auto w-full max-w-[460px]"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border bg-muted/40 shadow-2xl group">
                  <Image
                    src="/images/HeroImg.jpg"
                    alt="DevForge learning"
                    fill
                    unoptimized
                    sizes="460px"
                    className="object-cover opacity-80 transition-transform duration-700 group-hover:scale-[1.03]"
                    style={{ objectPosition: "center 35%" }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-tr from-black/80 via-black/30 to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6 text-white space-y-2">
                    <span className="inline-flex items-center rounded-full bg-[#ff6636] px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider">
                      Interactive Blueprint
                    </span>
                    <h4 className="text-base font-extrabold leading-snug">
                      Ready to level up? Start with our dynamic learning
                      roadmaps today.
                    </h4>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════════════
            SECTION 5 — TOP RATED LEARNING PATHS
        ═══════════════════════════════════════════════════════════════════ */}
        <section className="py-16 lg:py-20 bg-muted/20 dark:bg-[#13151b] border-b border-border/40">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Highest Rated"
              title="Top Rated Learning Paths"
              subtitle="Curated by learner ratings and review count — the most impactful courses on the platform."
              href="/courses"
              hrefLabel="All Courses"
            />

            <StaggerGrid
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
              stagger={0.055}
            >
              {topRatedCourses.map((course) => (
                <StaggerItem key={course.id}>
                  <CourseCardHorizontal course={course} />
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════════════
            SECTION 6 — FEATURED INSTRUCTORS
        ═══════════════════════════════════════════════════════════════════ */}
        {instructorList.length > 0 && (
          <section className="py-16 lg:py-20 bg-background border-b border-border/40">
            <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
              <SectionHeading
                eyebrow="Meet the Educators"
                title="Featured Instructors"
                subtitle="Real engineers sharing battle-tested knowledge from the field."
                center
              />

              <StaggerGrid
                className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
                stagger={0.07}
              >
                {instructorList.map((instructor, i) => (
                  <StaggerItem key={i} className="h-full">
                    <article
                      className="group flex h-full flex-col items-center rounded-2xl border border-border bg-card p-6 text-center transition-all duration-300 hover:border-[#ff6636]/40 hover:-translate-y-1 hover:shadow-lg"
                    >
                      <div
                        className={`relative size-20 rounded-full border-2 border-border mb-4 flex items-center justify-center font-extrabold text-xl transition-transform duration-300 group-hover:scale-105 ${instructor.color}`}
                      >
                        {instructor.name.substring(0, 2).toUpperCase()}
                      </div>
                      <h4 className="text-sm font-bold text-foreground group-hover:text-[#ff6636] transition-colors duration-200">
                        {instructor.name}
                      </h4>
                      <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {instructor.role}
                      </p>
                      <div className="flex items-center gap-1 mt-2">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className="size-3 fill-[#fd8e1f] text-[#fd8e1f]"
                          />
                        ))}
                      </div>
                      <div className="mt-4 flex items-center gap-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wide border-t border-border/50 pt-4 w-full justify-center">
                        <span>
                          {formatCompactNumber(instructor.students)} learners
                        </span>
                        <span>{instructor.reviews} reviews</span>
                      </div>
                    </article>
                  </StaggerItem>
                ))}
              </StaggerGrid>
            </div>
          </section>
        )}

        {/* ═══════════════════════════════════════════════════════════════════
            SECTION 7 — COMPANY LOGOS
        ═══════════════════════════════════════════════════════════════════ */}
        <section className="border-b border-border/40 bg-muted/30 py-10">
          <Reveal className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 text-center space-y-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/70">
              Trusted by learners from 500+ leading companies worldwide
            </p>
            <LogoMarquee
              items={[
                "Google",
                "Netflix",
                "Microsoft",
                "Stripe",
                "Dropbox",
                "Slack",
              ]}
            />
          </Reveal>
        </section>

        {/* ═══════════════════════════════════════════════════════════════════
            SECTION 8 — TESTIMONIALS (hidden when there are no real reviews)
        ═══════════════════════════════════════════════════════════════════ */}
        {activeTestimonial ? (
          <section className="py-16 lg:py-24 bg-[#0d0f14] border-b border-white/5 overflow-hidden">
            <Reveal className="mx-auto max-w-[860px] px-4 sm:px-6 lg:px-8 text-center">
              <span className="inline-block text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff6636] mb-6">
                What Learners Say
              </span>

              <Quote className="size-14 mx-auto text-[#ff6636]/20 fill-[#ff6636]/10 mb-6" />

              <div className="relative min-h-[12.5rem] flex flex-col justify-center">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeTestimonial.id}
                    initial={{ opacity: 0, x: testimonialDir * 36 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: testimonialDir * -36 }}
                    transition={{ duration: 0.34, ease: MOTION_EASE }}
                  >
                    <div
                      className="flex items-center justify-center gap-1 mb-4"
                      aria-label={`${activeTestimonial.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map((_, starIdx) => (
                        <Star
                          key={starIdx}
                          className={`size-4 ${
                            starIdx < activeTestimonial.rating
                              ? "text-[#ff6636] fill-[#ff6636]"
                              : "text-white/20"
                          }`}
                        />
                      ))}
                    </div>

                    <blockquote className="text-lg sm:text-2xl font-semibold leading-relaxed text-gray-200 min-h-[6rem]">
                      &ldquo;{activeTestimonial.comment}&rdquo;
                    </blockquote>

                    <div className="flex flex-col items-center mt-8 gap-2">
                      <Avatar className="size-12 border border-white/10">
                        {activeTestimonial.user.image ? (
                          <AvatarImage
                            src={getProxiedImageUrl(activeTestimonial.user.image)}
                            alt={activeTestimonial.user.name}
                            className="object-cover"
                          />
                        ) : null}
                        <AvatarFallback className="bg-white/5 text-sm font-bold text-white">
                          {activeTestimonial.user.name
                            .split(" ")
                            .map((part) => part[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <p className="text-sm font-bold text-white">
                        {activeTestimonial.user.name}
                      </p>
                      <Link
                        href={`${
                          activeTestimonial.course.contentType ===
                          "PROJECT_TUTORIAL"
                            ? "/projects"
                            : "/courses"
                        }/${activeTestimonial.course.slug}`}
                        className="text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-[#ff6636] transition-colors"
                      >
                        {activeTestimonial.course.title}
                      </Link>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Controls */}
              {testimonials.length > 1 ? (
                <div className="flex items-center justify-center gap-3 mt-8">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onClick={() =>
                      goToTestimonial(
                        (safeTestimonialIdx - 1 + testimonials.length) %
                          testimonials.length,
                        -1,
                      )
                    }
                    className="size-10 rounded-full border border-white/10 hover:bg-white/5 flex items-center justify-center text-white transition-colors duration-200"
                    aria-label="Previous testimonial"
                  >
                    <ChevronLeft className="size-5" />
                  </motion.button>
                  <div className="flex items-center gap-2">
                    {testimonials.map((review, i) => {
                      const active = i === safeTestimonialIdx;
                      return (
                        <button
                          type="button"
                          key={review.id}
                          onClick={() =>
                            goToTestimonial(
                              i,
                              i >= safeTestimonialIdx ? 1 : -1,
                            )
                          }
                          className="relative h-2 w-5 rounded-full overflow-hidden flex items-center justify-center"
                          aria-label={`Testimonial ${i + 1}`}
                        >
                          <span
                            className={`block h-2 rounded-full transition-all duration-300 ${
                              active
                                ? "w-5 bg-white/15"
                                : "w-2 bg-white/25 hover:bg-white/40"
                            }`}
                          />
                          {active && (
                            <motion.span
                              layoutId="testimonial-active-dot"
                              transition={{
                                type: "spring",
                                stiffness: 400,
                                damping: 30,
                              }}
                              className="absolute inset-0 rounded-full bg-[#ff6636]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onClick={() =>
                      goToTestimonial(
                        (safeTestimonialIdx + 1) % testimonials.length,
                        1,
                      )
                    }
                    className="size-10 rounded-full border border-white/10 hover:bg-white/5 flex items-center justify-center text-white transition-colors duration-200"
                    aria-label="Next testimonial"
                  >
                    <ChevronRight className="size-5" />
                  </motion.button>
                </div>
              ) : null}
            </Reveal>
          </section>
        ) : null}

        {/* ═══════════════════════════════════════════════════════════════════
            SECTION 9 — CTA BANNERS (Projects + Community)
        ═══════════════════════════════════════════════════════════════════ */}
        <section className="py-16 lg:py-20 bg-background border-b border-border/40">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            <StaggerGrid className="grid gap-6 md:grid-cols-2" stagger={0.1}>
              {/* Build real projects */}
              <StaggerItem hoverLift className="h-full">
                <div className="group relative h-full overflow-hidden rounded-3xl border border-violet-500/20 bg-gradient-to-br from-violet-500/10 via-violet-500/5 to-transparent p-8 flex flex-col gap-6 hover:border-violet-500/40 hover:shadow-xl hover:shadow-violet-500/5 transition-all duration-300">
                  <div className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full bg-violet-500/10 blur-3xl transition-transform duration-500 group-hover:scale-125" />
                  <div className="relative space-y-2">
                    <span className="text-[9px] font-bold uppercase tracking-widest text-violet-400">
                      Hands-On Learning
                    </span>
                    <h3 className="text-xl font-extrabold text-foreground">
                      Build Real Projects
                    </h3>
                    <p className="text-xs font-semibold text-muted-foreground leading-relaxed max-w-sm">
                      Go beyond passive videos with end-to-end project tutorials
                      featuring full source code, live demos, and step-by-step
                      walkthroughs.
                    </p>
                  </div>
                  <Link
                    href="/projects"
                    className="group/cta relative self-start inline-flex items-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-700 px-6 py-3 text-xs font-bold text-white transition-colors duration-200"
                  >
                    Explore Projects{" "}
                    <ArrowRight className="size-3.5 transition-transform duration-200 group-hover/cta:translate-x-0.5" />
                  </Link>
                </div>
              </StaggerItem>

              {/* Join the community */}
              <StaggerItem hoverLift className="h-full">
                <div className="group relative h-full overflow-hidden rounded-3xl border border-[#ff6636]/20 bg-gradient-to-br from-[#ff6636]/10 via-[#ff6636]/5 to-transparent p-8 flex flex-col gap-6 hover:border-[#ff6636]/40 hover:shadow-xl hover:shadow-[#ff6636]/5 transition-all duration-300">
                  <div className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full bg-[#ff6636]/10 blur-3xl transition-transform duration-500 group-hover:scale-125" />
                  <div className="relative space-y-2">
                    <span className="text-[9px] font-bold uppercase tracking-widest text-[#ff6636]">
                      Direct From the Creator
                    </span>
                    <h3 className="text-xl font-extrabold text-foreground">
                      Join the Community
                    </h3>
                    <p className="text-xs font-semibold text-muted-foreground leading-relaxed max-w-sm">
                      Ask questions, share what you&apos;re building, and
                      suggest the next course or tutorial topic directly.
                    </p>
                  </div>
                  <Link
                    href="/community"
                    className="group/cta relative self-start inline-flex items-center gap-2 rounded-xl bg-[#ff6636] hover:bg-[#e95a2b] px-6 py-3 text-xs font-bold text-white transition-colors duration-200"
                  >
                    Visit Community{" "}
                    <ArrowRight className="size-3.5 transition-transform duration-200 group-hover/cta:translate-x-0.5" />
                  </Link>
                </div>
              </StaggerItem>
            </StaggerGrid>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════════════
            SECTION 10 — LATEST BLOG POSTS
        ═══════════════════════════════════════════════════════════════════ */}
        <section className="py-16 lg:py-20 bg-muted/20 dark:bg-[#13151b]">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Latest Insights"
              title="From the DevForge Blog"
              subtitle="Tips, tutorials, and industry trends from our engineering team."
              center
            />

            <StaggerGrid
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
              stagger={0.07}
            >
              {[
                {
                  date: "June 24, 2026",
                  tag: "Career",
                  title:
                    "How to Find the Right Learning Path for Your Engineering Goals",
                  desc: "Discover strategies to streamline your software engineering track and pick modules that fit your timeline.",
                  readTime: "5 min read",
                },
                {
                  date: "June 05, 2026",
                  tag: "Productivity",
                  title:
                    "Unlocking Your Potential: Study Systems That Actually Work",
                  desc: "Set actionable checkpoints, manage your study timeline, and build a verified portfolio in parallel.",
                  readTime: "4 min read",
                },
                {
                  date: "May 18, 2026",
                  tag: "Tech",
                  title: "Top 10 Web Development Trends Shaping 2026",
                  desc: "A survey of modern systems, APIs, responsive grids, and design patterns dominating the industry.",
                  readTime: "6 min read",
                },
              ].map((post) => (
                <StaggerItem key={post.title} className="h-full">
                  <article className="group flex h-full flex-col justify-between rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:border-[#ff6636]/40 hover:-translate-y-1 hover:shadow-lg hover:shadow-black/5 dark:hover:shadow-black/20">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-[#ff6636]/10 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#ff6636]">
                          {post.tag}
                        </span>
                      </div>
                      <h3 className="text-base font-extrabold text-foreground leading-snug group-hover:text-[#ff6636] transition-colors duration-200 line-clamp-2">
                        {post.title}
                      </h3>
                      <p className="text-xs font-semibold text-muted-foreground leading-relaxed line-clamp-3">
                        {post.desc}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-5 pt-4 border-t border-border/50">
                      <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-semibold">
                        <Calendar className="size-3" />
                        <span>{post.date}</span>
                        <span className="mx-1">·</span>
                        <Clock3 className="size-3" />
                        <span>{post.readTime}</span>
                      </div>
                      <Link
                        href="/courses"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#ff6636] hover:text-[#e95a2b] transition-colors duration-200"
                      >
                        Read{" "}
                        <ArrowRight className="size-3 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </Link>
                    </div>
                  </article>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </section>
      </main>

      <MarketingPublicFooter />
    </div>
    </MotionConfig>
  );
}

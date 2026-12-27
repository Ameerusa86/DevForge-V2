"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Award,
  Bell,
  BookOpen,
  Compass,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Sparkles,
  UserRound,
} from "lucide-react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa";

import {
  footerColumns,
  socialLinks,
  topNavLinks,
} from "@/components/marketing/home-data";
import { CommandPalette } from "@/components/command-palette";
import { ThemeToggle } from "@/components/themeToggle";
import { NotificationBell } from "@/components/notification-bell";
import { UserDropdown } from "@/components/user-dropdown";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const socialIconMap = {
  LinkedIn: FaLinkedinIn,
  GitHub: FaGithub,
};

type PublicStats = {
  courses: number;
  projects: number;
  learners: number;
};

let cachedPublicStats: PublicStats | null = null;
let publicStatsPromise: Promise<PublicStats | null> | null = null;

function loadPublicStats(): Promise<PublicStats | null> {
  if (cachedPublicStats) return Promise.resolve(cachedPublicStats);
  if (!publicStatsPromise) {
    publicStatsPromise = fetch("/api/stats")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Partial<PublicStats> | null) => {
        if (
          data &&
          typeof data.courses === "number" &&
          typeof data.projects === "number" &&
          typeof data.learners === "number"
        ) {
          cachedPublicStats = {
            courses: data.courses,
            projects: data.projects,
            learners: data.learners,
          };
          return cachedPublicStats;
        }
        return null;
      })
      .catch(() => null)
      .finally(() => {
        publicStatsPromise = null;
      });
  }
  return publicStatsPromise;
}

function formatStatValue(value: number): string {
  return new Intl.NumberFormat("en-US", {
    notation: value >= 10000 ? "compact" : "standard",
    maximumFractionDigits: 1,
  }).format(value);
}

const primaryButtonClassName =
  "inline-flex h-9 items-center justify-center rounded-lg bg-[#ff6636] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#e95a2b]";
const ghostButtonClassName =
  "inline-flex h-9 items-center justify-center rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground";
const iconButtonClassName =
  "size-9 rounded-lg text-muted-foreground hover:bg-muted/70 hover:text-foreground transition-colors";

const signedInAccountLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/my-courses", label: "My Learning", icon: BookOpen },
  { href: "/certificates", label: "Certificates", icon: Award },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/profile", label: "Profile & Settings", icon: UserRound },
];

function MarketingBrand({
  size = "nav",
}: {
  size?: "nav" | "footer";
}) {
  const imageClassName =
    size === "footer"
      ? "h-20 w-20 object-contain sm:h-24 sm:w-24"
      : "h-9 w-9 object-contain sm:h-10 sm:w-10 transition-transform duration-200 group-hover:scale-105";
  const textClassName =
    size === "footer" ? "text-[26px]" : "text-xl";

  return (
    <Link href="/" className="inline-flex shrink-0 items-center gap-2.5 group">
      <Image
        src="/images/courseforge.png"
        alt="CourseForge logo"
        width={96}
        height={96}
        priority
        className={imageClassName}
      />
      <span
        className={cn(
          "font-extrabold tracking-tight bg-gradient-to-r from-[#ff6636] to-[#ff8f6a] bg-clip-text text-transparent",
          textClassName,
        )}
      >
        CourseForge
      </span>
    </Link>
  );
}

export function MarketingPublicHeader({
  activePath = "/",
  compact = false,
  showSearch = true,
}: {
  activePath?: string;
  compact?: boolean;
  showSearch?: boolean;
}) {
  const router = useRouter();
  const [commandOpen, setCommandOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const { data: session, isPending } = authClient.useSession();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleMobileSignOut = async () => {
    setSigningOut(true);
    try {
      await authClient.signOut();
      setDrawerOpen(false);
      toast.success("Logged out successfully");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Failed to logout");
    } finally {
      setSigningOut(false);
    }
  };

  const isActive = (href: string) =>
    href === "/"
      ? activePath === "/"
      : activePath === href || activePath.startsWith(`${href}/`);
  const isSignedIn = Boolean(session?.user);
  const showGuestActions = !mounted || (!isPending && !isSignedIn);
  const showSignedInActions = mounted && !isPending && isSignedIn;
  const signedInUser = session?.user
    ? {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        image: session.user.image || undefined,
      }
    : null;

  const desktopLinks = topNavLinks.filter((link) => {
    if (link.href === "/status") return false;
    if (link.href === "/my-courses" && !showSignedInActions) return false;
    return true;
  });

  const mobileExploreLinks = topNavLinks.filter(
    (link) => link.href !== "/my-courses",
  );

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-200",
        scrolled
          ? "border-border/80 bg-background/95 shadow-xs"
          : "border-border/40 bg-background/80",
      )}
    >
      {mounted ? (
        <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
      ) : null}
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Brand + primary navigation */}
        <div className="flex min-w-0 items-center gap-8">
          <MarketingBrand />

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 lg:flex"
          >
            {desktopLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-150",
                    active
                      ? "bg-[#ff6636]/10 font-semibold text-[#ff6636]"
                      : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right: Search trigger, theme, auth/account, mobile menu */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {showSearch && !compact ? (
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Search courses and projects"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground xl:w-auto xl:gap-2 xl:border-border/70 xl:bg-muted/40 xl:px-3"
            >
              <Search className="size-4 shrink-0" />
              <span className="hidden text-sm xl:inline">Search...</span>
              <kbd className="hidden rounded border border-border/80 bg-background px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground xl:inline-flex">
                ⌘K
              </kbd>
            </button>
          ) : null}

          <ThemeToggle variant="ghost" className={iconButtonClassName} />

          {showSignedInActions && signedInUser ? (
            <>
              <NotificationBell
                variant="ghost"
                className={iconButtonClassName}
                iconClassName="size-4"
              />
              <UserDropdown user={signedInUser} size="sm" />
            </>
          ) : null}

          {showGuestActions && !compact ? (
            <div className="hidden items-center gap-1.5 sm:flex sm:pl-1">
              <Link href="/login" className={ghostButtonClassName}>
                Sign in
              </Link>
              <Link href="/register" className={primaryButtonClassName}>
                Get started
              </Link>
            </div>
          ) : null}

          {/* Mobile Drawer Trigger (mounted-only to avoid Radix aria-controls hydration mismatch) */}
          {mounted ? (
            <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-9 rounded-lg text-muted-foreground hover:bg-muted/70 hover:text-foreground lg:hidden"
                >
                  <Menu className="size-5" />
                  <span className="sr-only">Open navigation</span>
                </Button>
              </SheetTrigger>
            <SheetContent
              side="right"
              className="w-[min(22rem,100vw)] border-l border-border/60 bg-background/95 backdrop-blur-md"
            >
              <SheetHeader className="pr-10 text-left">
                <SheetTitle className="text-lg font-bold">CourseForge</SheetTitle>
                <SheetDescription className="text-xs text-muted-foreground">
                  Quick access to courses, projects, and your account.
                </SheetDescription>
              </SheetHeader>

              <div className="mt-4 flex flex-1 flex-col gap-5 px-4 pb-6">
                {showSearch && !compact ? (
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      setCommandOpen(true);
                    }}
                    className="flex h-10 w-full items-center gap-2.5 rounded-lg border border-border bg-muted/40 px-3 text-sm text-muted-foreground transition-colors hover:border-[#ff6636]/40 hover:text-foreground"
                  >
                    <Search className="size-4 shrink-0" />
                    <span>Search courses &amp; projects...</span>
                  </button>
                ) : null}

                {showSignedInActions && signedInUser ? (
                  <div className="rounded-lg bg-muted/40 px-3.5 py-3">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {signedInUser.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {signedInUser.email}
                    </p>
                  </div>
                ) : showGuestActions && !compact ? (
                  <div className="flex flex-col gap-2">
                    <SheetClose asChild>
                      <Link
                        href="/register"
                        className={cn(primaryButtonClassName, "h-10 w-full")}
                      >
                        Get started
                      </Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link
                        href="/login"
                        className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-border bg-background text-sm font-medium text-foreground transition-colors hover:bg-muted"
                      >
                        Sign in
                      </Link>
                    </SheetClose>
                  </div>
                ) : null}

                <div className="flex flex-col gap-1">
                  <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Explore
                  </p>
                  {mobileExploreLinks.map((item) => {
                    const active = isActive(item.href);
                    return (
                      <SheetClose asChild key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                            active
                              ? "bg-[#ff6636]/10 font-semibold text-[#ff6636]"
                              : "text-foreground/80 hover:bg-muted/70 hover:text-foreground",
                          )}
                        >
                          {item.label}
                        </Link>
                      </SheetClose>
                    );
                  })}
                </div>

                {showSignedInActions && signedInUser ? (
                  <div className="flex flex-col gap-1 border-t border-border/50 pt-4">
                    <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Account
                    </p>
                    {signedInAccountLinks.map((item) => {
                      const Icon = item.icon;
                      const active = isActive(item.href);
                      return (
                        <SheetClose asChild key={item.href}>
                          <Link
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            className={cn(
                              "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                              active
                                ? "bg-[#ff6636]/10 font-semibold text-[#ff6636]"
                                : "text-foreground/80 hover:bg-muted/70 hover:text-foreground",
                            )}
                          >
                            <Icon className="size-4 shrink-0 text-muted-foreground" />
                            {item.label}
                          </Link>
                        </SheetClose>
                      );
                    })}
                    <button
                      type="button"
                      onClick={handleMobileSignOut}
                      disabled={signingOut}
                      className="mt-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-60"
                    >
                      <LogOut className="size-4 shrink-0" />
                      {signingOut ? "Logging out..." : "Logout"}
                    </button>
                  </div>
                ) : null}
              </div>
            </SheetContent>
          </Sheet>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled
              aria-label="Open navigation"
              className="size-9 rounded-lg text-muted-foreground lg:hidden"
            >
              <Menu className="size-5" />
              <span className="sr-only">Open navigation</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}

export function MarketingPublicFooter() {
  const [stats, setStats] = useState<PublicStats | null>(cachedPublicStats);

  useEffect(() => {
    let active = true;
    void loadPublicStats().then((result) => {
      if (active && result) {
        setStats(result);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const dynamicFooterStats = [
    {
      label: "Published courses",
      value: stats ? formatStatValue(stats.courses) : "—",
    },
    {
      label: "Project tutorials",
      value: stats ? formatStatValue(stats.projects) : "—",
    },
    {
      label: "Active learners",
      value: stats ? formatStatValue(stats.learners) : "—",
    },
  ];

  const ctaHeadline =
    stats && stats.learners >= 100
      ? `Start learning with ${formatStatValue(stats.learners)}+ learners worldwide.`
      : "Start learning real-world skills by building projects.";

  return (
    <footer className="bg-background text-foreground">
      {/* ── Top CTA band ─────────────────────────────────────────── */}
      <div className="border-t border-border/60 bg-[#ff6636]">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 py-12 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-white text-left">
            <p className="text-xs font-bold uppercase tracking-widest text-white/70 mb-1">Ready to level up?</p>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              {ctaHeadline}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/register"
              className="inline-flex items-center justify-center rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#ff6636] hover:bg-white/90 transition-colors duration-200"
            >
              Join for Free
            </Link>
            <Link
              href="/courses"
              className="inline-flex items-center justify-center rounded-xl border border-white/30 bg-transparent px-6 py-3 text-sm font-bold text-white hover:bg-white/10 transition-colors duration-200"
            >
              Browse Courses
            </Link>
          </div>
        </div>
      </div>

      {/* ── Stats row ─────────────────────────────────────────────── */}
      <div className="border-b border-border/60 bg-muted/20">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-3 gap-6 divide-x divide-border/60">
            {dynamicFooterStats.map((stat) => (
              <div key={stat.label} className="text-center px-4">
                <p className="text-3xl font-extrabold tracking-tight text-foreground">{stat.value}</p>
                <p className="mt-1 text-xs font-semibold text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Main link grid ────────────────────────────────────────── */}
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_repeat(3,1fr)_200px]">

          {/* Brand column */}
          <div className="space-y-5">
            <MarketingBrand size="footer" />
            <p className="text-sm leading-7 text-muted-foreground max-w-[320px]">
              Structured learning for builders who want momentum, accountability,
              and course design that feels deliberate from the first click.
            </p>

            {/* Social icons */}
            <div className="flex items-center gap-2.5 pt-1">
              {socialLinks.map((social) => {
                const Icon = socialIconMap[social.label as keyof typeof socialIconMap];
                const isExternal = social.href.startsWith("http");
                return (
                  <Link
                    key={social.label}
                    href={social.href}
                    aria-label={social.label}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noreferrer noopener" : undefined}
                    className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground hover:border-[#ff6636]/40 hover:text-[#ff6636] hover:bg-[#ff6636]/5 transition-all duration-200"
                  >
                    <Icon className="size-4" />
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Link columns */}
          {footerColumns.map((column) => (
            <div key={column.title}>
              <h3 className="text-xs font-extrabold uppercase tracking-[0.18em] text-foreground mb-5">
                {column.title}
              </h3>
              <ul className="space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm font-semibold text-muted-foreground hover:text-[#ff6636] transition-colors duration-200"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Start learning quick-access column */}
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-[0.18em] text-foreground mb-5">
              Start Learning
            </h3>
            <div className="space-y-3">
              <Link
                href="/courses"
                className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm font-semibold text-muted-foreground hover:border-[#ff6636]/40 hover:text-foreground hover:bg-muted/40 transition-all duration-200"
              >
                <span className="flex size-8 items-center justify-center rounded-lg bg-[#ff6636]/10 text-[#ff6636] shrink-0">
                  <Compass className="size-4" />
                </span>
                <div>
                  <p className="text-[9px] uppercase tracking-wider text-muted-foreground/70">Explore</p>
                  <p className="font-bold text-foreground text-xs">Course Catalog</p>
                </div>
              </Link>
              <Link
                href="/dashboard"
                className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm font-semibold text-muted-foreground hover:border-[#ff6636]/40 hover:text-foreground hover:bg-muted/40 transition-all duration-200"
              >
                <span className="flex size-8 items-center justify-center rounded-lg bg-violet-500/10 text-violet-500 shrink-0">
                  <Sparkles className="size-4" />
                </span>
                <div>
                  <p className="text-[9px] uppercase tracking-wider text-muted-foreground/70">Workspace</p>
                  <p className="font-bold text-foreground text-xs">Learner Dashboard</p>
                </div>
              </Link>
            </div>
          </div>
        </div>

        {/* ── Bottom copyright bar ──────────────────────────────────── */}
        <div className="mt-12 flex flex-col gap-3 border-t border-border/60 pt-6 text-xs font-semibold text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} CourseForge. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/contact" className="hover:text-[#ff6636] transition-colors">Help Center</Link>
            <Link href="/about"   className="hover:text-[#ff6636] transition-colors">About</Link>
            <Link href="/pricing" className="hover:text-[#ff6636] transition-colors">Pricing</Link>
            <Link href="/status"  className="hover:text-[#ff6636] transition-colors">Status</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function MarketingMiniFooter() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto flex max-w-[1320px] flex-col gap-3 px-4 py-5 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p>© {new Date().getFullYear()} CourseForge. All rights reserved.</p>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/contact" className="hover:text-[#ff6636]">
            Help Center
          </Link>
          <Link href="/courses" className="hover:text-primary">
            Browse Courses
          </Link>
        </div>
      </div>
    </footer>
  );
}

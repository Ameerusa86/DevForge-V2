"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import { ArrowRight, type LucideIcon } from "lucide-react";

export interface LiveCategoryItem {
  name: string;
  icon: LucideIcon;
  count: number;
  color: string;
  bg: string;
  glowRgb?: string;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const gridVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.055,
      delayChildren: 0.05,
    },
  },
};

const cardVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
    scale: 0.96,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.48,
      ease: EASE_OUT,
    },
  },
};

function CategoryMotionCard({
  item,
  displayCount,
  reduceMotion,
}: {
  item: LiveCategoryItem;
  displayCount: number;
  reduceMotion: boolean;
}) {
  const Icon = item.icon;
  const glowRgb = item.glowRgb ?? "255, 102, 54";
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const spotlight = useMotionTemplate`radial-gradient(240px circle at ${mouseX}px ${mouseY}px, rgba(${glowRgb}, 0.16), transparent 70%)`;

  const handleMouseMove = (event: MouseEvent<HTMLAnchorElement>) => {
    if (reduceMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    mouseX.set(event.clientX - rect.left);
    mouseY.set(event.clientY - rect.top);
  };

  return (
    <motion.div
      variants={reduceMotion ? undefined : cardVariants}
      whileHover={reduceMotion ? undefined : { y: -5 }}
      whileTap={reduceMotion ? undefined : { scale: 0.985 }}
      transition={{ type: "spring", stiffness: 380, damping: 26 }}
      className="h-full"
    >
      <Link
        href="/courses"
        onMouseMove={handleMouseMove}
        className="group relative flex h-full items-center gap-4 overflow-hidden rounded-2xl border border-border bg-card p-5 transition-colors duration-300 hover:border-[#ff6636]/50 hover:shadow-xl hover:shadow-black/10 dark:hover:shadow-black/30"
      >
        {/* Cursor-tracking radial spotlight */}
        {!reduceMotion && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{ background: spotlight }}
          />
        )}

        {/* Icon tile with spring scale + subtle tilt on card hover */}
        <div
          className={`relative z-10 flex size-12 shrink-0 items-center justify-center rounded-xl ${item.bg} ${item.color} ${
            reduceMotion
              ? ""
              : "transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110 group-hover:-rotate-6"
          }`}
        >
          <Icon className="size-5" />
        </div>

        <div className="relative z-10 min-w-0 flex-1">
          <h3 className="truncate text-sm font-bold text-foreground transition-colors duration-200 group-hover:text-[#ff6636]">
            {item.name}
          </h3>
          <p className="mt-0.5 text-xs font-semibold text-muted-foreground">
            {displayCount} {displayCount === 1 ? "course" : "courses"}
          </p>
        </div>

        {/* Trailing arrow cue */}
        <ArrowRight
          aria-hidden="true"
          className="relative z-10 size-4 shrink-0 text-[#ff6636] opacity-0 -translate-x-2 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
        />

        {/* Expanding accent underline */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 transition-transform duration-300 ease-out group-hover:scale-x-100"
          style={{
            background: `linear-gradient(90deg, rgba(${glowRgb}, 0.9), rgba(255, 102, 54, 0.7))`,
          }}
        />
      </Link>
    </motion.div>
  );
}

export function LiveCategoriesGrid({
  items,
  categoryCounts,
  resolveLabel,
}: {
  items: LiveCategoryItem[];
  categoryCounts: Array<[string, number]>;
  resolveLabel: (key: string) => string;
}) {
  const reduceMotion = Boolean(useReducedMotion());

  return (
    <motion.div
      variants={reduceMotion ? undefined : gridVariants}
      initial={reduceMotion ? undefined : "hidden"}
      whileInView={reduceMotion ? undefined : "visible"}
      viewport={{ once: true, amount: 0.15 }}
      className="grid gap-4 sm:grid-cols-2 md:grid-cols-4"
    >
      {items.map((cat) => {
        const liveCount = categoryCounts.find(
          ([key]) =>
            resolveLabel(key).toLowerCase() ===
            cat.name.toLowerCase().split(" ")[0],
        )?.[1];

        return (
          <CategoryMotionCard
            key={cat.name}
            item={cat}
            displayCount={liveCount ?? cat.count}
            reduceMotion={reduceMotion}
          />
        );
      })}
    </motion.div>
  );
}

export function LiveCategoriesHeaderMotion({
  children,
}: {
  children: React.ReactNode;
}) {
  const reduceMotion = Boolean(useReducedMotion());

  return (
    <motion.div
      initial={reduceMotion ? undefined : { opacity: 0, y: 16 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.45, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}

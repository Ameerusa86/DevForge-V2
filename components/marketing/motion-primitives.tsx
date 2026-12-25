"use client";

import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type Variants,
} from "framer-motion";

export const MOTION_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function ScrollProgressBar() {
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  if (reduceMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] origin-left bg-gradient-to-r from-[#ff6636] via-[#ff8a4c] to-[#ffb36b]"
    />
  );
}

export function Reveal({
  children,
  className,
  direction = "up",
  delay = 0,
  duration = 0.5,
  distance = 20,
  immediate = false,
}: {
  children: React.ReactNode;
  className?: string;
  direction?: "up" | "down" | "left" | "right" | "none";
  delay?: number;
  duration?: number;
  distance?: number;
  immediate?: boolean;
}) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const offset = {
    up: { x: 0, y: distance },
    down: { x: 0, y: -distance },
    left: { x: distance, y: 0 },
    right: { x: -distance, y: 0 },
    none: { x: 0, y: 0 },
  }[direction];

  const visible = { opacity: 1, x: 0, y: 0 };

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, ...offset }}
      {...(immediate
        ? { animate: visible }
        : {
            whileInView: visible,
            viewport: { once: true, amount: "some" },
          })}
      transition={{ duration, delay, ease: MOTION_EASE }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGrid({
  children,
  className,
  stagger = 0.06,
  delayChildren = 0.04,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  delayChildren?: number;
}) {
  const reduceMotion = useReducedMotion();

  const variants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reduceMotion ? 0 : stagger,
        delayChildren: reduceMotion ? 0 : delayChildren,
      },
    },
  };

  return (
    <motion.div
      className={className}
      variants={variants}
      initial={reduceMotion ? undefined : "hidden"}
      whileInView={reduceMotion ? undefined : "visible"}
      viewport={{ once: true, amount: "some" }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
  hoverLift = false,
}: {
  children: React.ReactNode;
  className?: string;
  hoverLift?: boolean;
}) {
  const reduceMotion = useReducedMotion();

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20, scale: 0.97 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.46,
        ease: MOTION_EASE,
      },
    },
  };

  return (
    <motion.div
      className={className}
      variants={reduceMotion ? undefined : itemVariants}
      whileHover={!reduceMotion && hoverLift ? { y: -5 } : undefined}
      transition={{ type: "spring", stiffness: 360, damping: 26 }}
    >
      {children}
    </motion.div>
  );
}

export function FloatBadge({
  children,
  className,
  amplitude = 7,
  duration = 5,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  amplitude?: number;
  duration?: number;
  delay?: number;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? undefined : { opacity: 0, scale: 0.9, y: 12 }}
      animate={
        reduceMotion
          ? undefined
          : {
              opacity: 1,
              scale: 1,
              y: [0, -amplitude, 0],
            }
      }
      transition={
        reduceMotion
          ? undefined
          : {
              opacity: { duration: 0.5, delay: 0.35 + delay * 0.2 },
              scale: { duration: 0.5, delay: 0.35 + delay * 0.2, ease: MOTION_EASE },
              y: {
                duration,
                delay: 0.6 + delay,
                repeat: Infinity,
                ease: "easeInOut",
              },
            }
      }
    >
      {children}
    </motion.div>
  );
}

export function ParallaxHeroFrame({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, 34]);

  return (
    <motion.div
      ref={ref}
      style={reduceMotion ? undefined : { y }}
      initial={reduceMotion ? undefined : { opacity: 0, scale: 0.96, y: 16 }}
      animate={reduceMotion ? undefined : { opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.65, delay: 0.15, ease: MOTION_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AmbientGlow({
  className,
  delay = 0,
}: {
  className?: string;
  delay?: number;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      className={className}
      animate={
        reduceMotion
          ? undefined
          : {
              scale: [1, 1.08, 1],
              opacity: [0.8, 1, 0.8],
            }
      }
      transition={
        reduceMotion
          ? undefined
          : {
              duration: 9,
              delay,
              repeat: Infinity,
              ease: "easeInOut",
            }
      }
    />
  );
}

export function CountUp({
  value,
  suffix = "",
  compact = false,
  duration = 1.1,
}: {
  value: number;
  suffix?: string;
  compact?: boolean;
  duration?: number;
}) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: "some" });
  const [display, setDisplay] = useState<number>(0);

  useEffect(() => {
    if (reduceMotion || !isInView) return;

    const controls = animate(0, value, {
      duration,
      ease: MOTION_EASE,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });

    return () => controls.stop();
  }, [value, isInView, reduceMotion, duration]);

  const shown = reduceMotion ? value : display;

  const formatted = compact
    ? new Intl.NumberFormat("en-US", {
        notation: shown >= 1000 ? "compact" : "standard",
        maximumFractionDigits: shown >= 1000 ? 1 : 0,
      }).format(shown)
    : shown.toLocaleString("en-US");

  return (
    <span ref={ref} className="tabular-nums">
      {formatted}
      {suffix}
    </span>
  );
}

export function LogoMarquee({
  items,
  speedPxPerSec = 36,
}: {
  items: string[];
  speedPxPerSec?: number;
}) {
  const reduceMotion = useReducedMotion();
  const pausedRef = useRef(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);

  useAnimationFrame((_time, delta) => {
    if (reduceMotion || pausedRef.current || !trackRef.current) return;
    const singleSetWidth = trackRef.current.scrollWidth / 3;
    if (singleSetWidth <= 0) return;

    let next = x.get() - (speedPxPerSec * delta) / 1000;
    if (next <= -singleSetWidth) {
      next += singleSetWidth;
    }
    x.set(next);
  });

  if (reduceMotion) {
    return (
      <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-4 opacity-50">
        {items.map((name) => (
          <span
            key={name}
            className="text-sm font-black tracking-widest text-muted-foreground"
          >
            {name.toUpperCase()}
          </span>
        ))}
      </div>
    );
  }

  const repeated = [...items, ...items, ...items];

  return (
    <div
      className="relative overflow-hidden py-1"
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        pausedRef.current = false;
      }}
      style={{
        maskImage:
          "linear-gradient(to right, transparent, black 12%, black 88%, transparent)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent, black 12%, black 88%, transparent)",
      }}
    >
      <motion.div
        ref={trackRef}
        style={{ x }}
        className="flex w-max items-center gap-14 opacity-55 transition-opacity duration-300 hover:opacity-90"
      >
        {repeated.map((name, idx) => (
          <span
            key={`${name}-${idx}`}
            className="shrink-0 select-none text-sm font-black tracking-[0.2em] text-muted-foreground"
          >
            {name.toUpperCase()}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

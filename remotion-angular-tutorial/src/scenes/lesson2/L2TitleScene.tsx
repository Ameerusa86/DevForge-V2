import React from "react";
import {
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Backdrop } from "../../components/Backdrop";
import { InstructorCaptionBar } from "../../components/InstructorChrome";
import { monoFont, sansFont } from "../../fonts";

type L2TitleProps = {
  readonly badge: string;
  readonly titleLine1: string;
  readonly titleLine2: string;
  readonly subtitle: string;
};

const STACK_PILLS = [
  "Standalone-First",
  "Zoneless",
  "Vite + esbuild",
  "Vitest",
  "Node 22+ & TS 6+",
];

const TitleBody: React.FC<L2TitleProps> = ({
  badge,
  titleLine1,
  titleLine2,
  subtitle,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 28,
      }}
    >
      <Interactive.Div
        name="Lesson 2 badge"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 12,
          padding: "11px 26px",
          borderRadius: 999,
          backgroundColor: "rgba(56, 189, 248, 0.12)",
          border: "1.5px solid rgba(56, 189, 248, 0.4)",
          fontFamily: monoFont,
          fontSize: 21,
          fontWeight: 700,
          letterSpacing: "0.09em",
          color: "#38BDF8",
          opacity: interpolate(frame, [0, 0.45 * fps], [0, 1], {
            easing: Easing.spring({ damping: 200 }),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(
            frame,
            [0, 0.5 * fps],
            ["0px 20px", "0px 0px"],
            {
              easing: Easing.spring({ damping: 200 }),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          ),
        }}
      >
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: 999,
            backgroundColor: "#38BDF8",
            boxShadow: "0 0 14px #38BDF8",
          }}
        />
        {badge}
      </Interactive.Div>

      <Interactive.Div
        name="Lesson 2 title"
        style={{
          fontFamily: sansFont,
          fontSize: 84,
          fontWeight: 800,
          lineHeight: 1.08,
          letterSpacing: "-0.035em",
          textAlign: "center",
          color: "#F8FAFC",
          maxWidth: 1520,
          opacity: interpolate(frame, [0.15 * fps, 0.7 * fps], [0, 1], {
            easing: Easing.spring({ damping: 200 }),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(
            frame,
            [0.15 * fps, 0.8 * fps],
            ["0px 32px", "0px 0px"],
            {
              easing: Easing.spring({ damping: 200 }),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          ),
          scale: interpolate(frame, [0.15 * fps, 0.8 * fps], [0.96, 1], {
            easing: Easing.spring({ damping: 200 }),
            output: "perceptual-scale",
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <div>{titleLine1}</div>
        <div style={{ color: "#38BDF8", marginTop: 4 }}>{titleLine2}</div>
      </Interactive.Div>

      <Interactive.Div
        name="Lesson 2 subtitle"
        style={{
          fontFamily: sansFont,
          fontSize: 32,
          lineHeight: 1.45,
          color: "#CBD5E1",
          textAlign: "center",
          maxWidth: 1220,
          opacity: interpolate(frame, [0.45 * fps, 1.05 * fps], [0, 1], {
            easing: Easing.spring({ damping: 200 }),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        {subtitle}
      </Interactive.Div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 14,
          marginTop: 6,
        }}
      >
        {STACK_PILLS.map((pill, idx) => {
          const p = interpolate(
            frame,
            [(0.7 + idx * 0.12) * fps, (1.15 + idx * 0.12) * fps],
            [0, 1],
            {
              easing: Easing.spring({ damping: 200 }),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          );
          return (
            <div
              key={pill}
              style={{
                padding: "10px 20px",
                borderRadius: 12,
                backgroundColor: "rgba(30, 41, 59, 0.85)",
                border: "1px solid rgba(56, 189, 248, 0.3)",
                fontFamily: monoFont,
                fontSize: 19,
                fontWeight: 600,
                color: "#7DD3FC",
                opacity: p,
                translate: `0px ${(1 - p) * 14}px`,
              }}
            >
              {pill}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const L2TitleSceneInner: React.FC<L2TitleProps> = (props) => {
  return (
    <>
      <Backdrop glowPosition="center" />
      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: "70px 96px 56px 96px",
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        <TitleBody {...props} />
        <InstructorCaptionBar
          cues={[
            {
              fromSec: 0,
              speakerTag: "LIVE CODING · UNIT 2",
              text: "Welcome back! Let's open a brand-new Angular v22 workspace together and trace every single file from index.html to your running app.",
            },
          ]}
        />
      </div>
    </>
  );
};

export const L2TitleScene = Interactive.create({
  Component: L2TitleSceneInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    badge: {
      type: "string",
      default: "PHASE 1 · MODULE 1 · UNIT 2 OF 29 · LESSON 2",
      description: "Eyebrow badge",
    },
    titleLine1: {
      type: "string",
      default: "The Anatomy of an",
      description: "Title line 1",
    },
    titleLine2: {
      type: "string",
      default: "Angular v22 Workspace",
      description: "Title line 2",
    },
    subtitle: {
      type: "string",
      default:
        "Live walkthrough of the 4-step boot chain, modern folder tree, angular.json, daily CLI commands, and legacy traps.",
      description: "Subtitle",
    },
  },
});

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

type L2SummaryProps = {
  readonly eyebrow: string;
  readonly heading: string;
  readonly point1: string;
  readonly point2: string;
  readonly point3: string;
  readonly point4: string;
  readonly bootRibbon: string;
};

const SummaryCard: React.FC<{
  readonly points: readonly string[];
  readonly bootRibbon: string;
}> = ({ points, bootRibbon }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <Interactive.Div
      name="Unit 2 summary card"
      style={{
        flex: 1,
        borderRadius: 24,
        padding: "36px 48px",
        backgroundColor: "rgba(15, 23, 42, 0.92)",
        border: "1.5px solid rgba(56, 189, 248, 0.38)",
        boxShadow:
          "0 28px 80px rgba(2, 6, 23, 0.72), 0 0 42px rgba(56, 189, 248, 0.12)",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 18,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 5,
          background:
            "linear-gradient(90deg, rgba(56, 189, 248, 0.15), #38BDF8, rgba(56, 189, 248, 0.15))",
        }}
      />

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {points.map((text, idx) => {
          const delay = 0.35 + idx * 0.65;
          const p = interpolate(
            frame,
            [delay * fps, (delay + 0.5) * fps],
            [0, 1],
            {
              easing: Easing.spring({ damping: 200 }),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          );
          return (
            <div
              key={idx}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 20,
                opacity: p,
                translate: `0px ${(1 - p) * 18}px`,
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  backgroundColor: "rgba(56, 189, 248, 0.16)",
                  border: "1.5px solid #38BDF8",
                  fontFamily: monoFont,
                  fontSize: 17,
                  fontWeight: 700,
                  color: "#38BDF8",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                0{idx + 1}
              </div>
              <div
                style={{
                  fontFamily: sansFont,
                  fontSize: 27,
                  fontWeight: 600,
                  lineHeight: 1.35,
                  color: "#F8FAFC",
                }}
              >
                {text}
              </div>
            </div>
          );
        })}
      </div>

      {/* Boot chain final ribbon */}
      <div style={{ display: "flex", justifyContent: "center", marginTop: 4 }}>
        <Interactive.Div
          name="Boot chain ribbon"
          style={{
            padding: "14px 28px",
            borderRadius: 12,
            backgroundColor: "rgba(30, 41, 59, 0.9)",
            border: "1px solid rgba(56, 189, 248, 0.35)",
            fontFamily: monoFont,
            fontSize: 21,
            fontWeight: 600,
            color: "#38BDF8",
            opacity: interpolate(frame, [3.2 * fps, 3.8 * fps], [0, 1], {
              easing: Easing.spring({ damping: 200 }),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          {bootRibbon}
        </Interactive.Div>
      </div>
    </Interactive.Div>
  );
};

const L2SummarySceneInner: React.FC<L2SummaryProps> = ({
  eyebrow,
  heading,
  point1,
  point2,
  point3,
  point4,
  bootRibbon,
}) => {
  return (
    <>
      <Backdrop glowPosition="center" />
      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: "52px 86px 44px 86px",
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            justifyContent: "space-between",
          }}
        >
          <Interactive.Div
            name="Unit 2 summary heading"
            style={{
              fontFamily: sansFont,
              fontSize: 44,
              fontWeight: 800,
              color: "#F8FAFC",
              letterSpacing: "-0.03em",
            }}
          >
            {heading}
          </Interactive.Div>
          <Interactive.Div
            name="Unit 2 summary eyebrow"
            style={{
              fontFamily: monoFont,
              fontSize: 17,
              fontWeight: 700,
              color: "#38BDF8",
              letterSpacing: "0.08em",
            }}
          >
            {eyebrow}
          </Interactive.Div>
        </div>

        <SummaryCard
          points={[point1, point2, point3, point4]}
          bootRibbon={bootRibbon}
        />

        <InstructorCaptionBar
          cues={[
            {
              fromSec: 0,
              speakerTag: "INSTRUCTOR · WRAP-UP",
              text: "You now know how to navigate any Angular v22 repo like a senior engineer—from index.html all the way to Vitest and Vite!",
            },
            {
              fromSec: 4.2,
              speakerTag: "INSTRUCTOR · NEXT STEP",
              text: "Try the Unit 2 Knowledge Check to lock in the 4-step boot chain, and I'll see you in the next lesson!",
            },
          ]}
        />
      </div>
    </>
  );
};

export const L2SummaryScene = Interactive.create({
  Component: L2SummarySceneInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    eyebrow: {
      type: "string",
      default: "UNIT 2 SUMMARY · LESSON 2",
      description: "Eyebrow",
    },
    heading: {
      type: "string",
      default: "Key Takeaways — Angular v22 Workspace Mastery",
      description: "Heading",
    },
    point1: {
      type: "string",
      default:
        "4-step boot chain: index.html (<app-root>) → main.ts (bootstrapApplication) → app.config.ts → app.ts (App).",
      description: "Takeaway 1",
    },
    point2: {
      type: "string",
      default:
        "Modern CLI uses suffix-free file names (app.ts, app.html, app.css), no NgModule, and no zone.js.",
      description: "Takeaway 2",
    },
    point3: {
      type: "string",
      default:
        "angular.json wires @angular/build:application (Vite/esbuild) and @angular/build:unit-test (Vitest).",
      description: "Takeaway 3",
    },
    point4: {
      type: "string",
      default:
        "Static assets live in public/, global CSS in src/styles.css, and global providers in src/app/app.config.ts.",
      description: "Takeaway 4",
    },
    bootRibbon: {
      type: "string",
      default:
        "index.html  →  main.ts  →  app.config.ts  →  app.ts (<router-outlet />)",
      description: "Boot chain ribbon",
    },
  },
});

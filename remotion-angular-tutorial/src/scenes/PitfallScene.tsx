import React from "react";
import {
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Backdrop } from "../components/Backdrop";
import { monoFont, sansFont } from "../fonts";

type PitfallProps = {
  readonly eyebrow: string;
  readonly heading: string;
  readonly legacyWarning: string;
};

const BrokenVsFixedCards: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fixReveal = interpolate(frame, [2.6 * fps, 3.3 * fps], [0, 1], {
    easing: Easing.spring({ damping: 200 }),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Live animated counter on the v22 Fix side after reveal
  const liveSeconds = Math.max(
    0,
    Math.min(5, Math.floor((frame - 3.2 * fps) / (0.9 * fps))),
  );

  return (
    <div style={{ display: "flex", gap: 32, flex: 1 }}>
      {/* Broken Card */}
      <Interactive.Div
        name="Broken plain property card"
        style={{
          flex: 1,
          borderRadius: 24,
          padding: "32px 36px",
          backgroundColor: "rgba(15, 23, 42, 0.9)",
          border: "2px solid rgba(248, 113, 113, 0.48)",
          boxShadow: "0 24px 64px rgba(2, 6, 23, 0.65)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 20,
          opacity: interpolate(frame, [0.2 * fps, 0.75 * fps], [0, 1], {
            easing: Easing.spring({ damping: 200 }),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(
            frame,
            [0.2 * fps, 0.8 * fps],
            ["-28px 0px", "0px 0px"],
            {
              easing: Easing.spring({ damping: 200 }),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          ),
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span
            style={{
              fontFamily: sansFont,
              fontSize: 28,
              fontWeight: 700,
              color: "#FCA5A5",
            }}
          >
            Silent Failure in v22
          </span>
          <span
            style={{
              fontFamily: monoFont,
              fontSize: 16,
              fontWeight: 700,
              padding: "6px 14px",
              borderRadius: 999,
              backgroundColor: "rgba(248, 113, 113, 0.16)",
              color: "#F87171",
              border: "1px solid rgba(248, 113, 113, 0.4)",
            }}
          >
            STUCK AT 0
          </span>
        </div>

        <div
          style={{
            backgroundColor: "#0B1120",
            borderRadius: 16,
            padding: "24px 26px",
            border: "1px solid rgba(248, 113, 113, 0.22)",
            fontFamily: monoFont,
            fontSize: 21,
            lineHeight: 1.72,
            color: "#CBD5E1",
          }}
        >
          <div>
            template: <span style={{ color: "#7DD3FC" }}>`Seconds: {"{{ seconds }}"}`</span>
          </div>
          <div style={{ marginTop: 10 }}>
            <span style={{ color: "#F87171", fontWeight: 700 }}>
              seconds = 0;
            </span>{" "}
            <span style={{ color: "#64748B" }}>{"// Plain property"}</span>
          </div>
          <div style={{ marginTop: 8 }}>
            setInterval(() =&gt; {"{"}
          </div>
          <div style={{ paddingLeft: 22, color: "#FCA5A5" }}>
            this.seconds += 1; {"// Memory only!"}
          </div>
          <div>{"}"}, 1000);</div>
        </div>

        {/* Simulated stuck browser output */}
        <div
          style={{
            padding: "18px 22px",
            borderRadius: 14,
            backgroundColor: "rgba(248, 113, 113, 0.1)",
            border: "1px solid rgba(248, 113, 113, 0.35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span
            style={{
              fontFamily: monoFont,
              fontSize: 22,
              fontWeight: 700,
              color: "#F8FAFC",
            }}
          >
            DOM Output: Seconds: 0
          </span>
          <span
            style={{
              fontFamily: sansFont,
              fontSize: 18,
              color: "#FCA5A5",
            }}
          >
            No Zone.js → No notification
          </span>
        </div>
      </Interactive.Div>

      {/* Fixed Card */}
      <Interactive.Div
        name="Angular v22 Signal fix card"
        style={{
          flex: 1,
          borderRadius: 24,
          padding: "32px 36px",
          backgroundColor: "rgba(15, 23, 42, 0.94)",
          border: "2px solid #38BDF8",
          boxShadow:
            "0 24px 64px rgba(2, 6, 23, 0.7), 0 0 42px rgba(56, 189, 248, 0.18)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 20,
          opacity: fixReveal,
          translate: `${(1 - fixReveal) * 28}px 0px`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span
            style={{
              fontFamily: sansFont,
              fontSize: 28,
              fontWeight: 700,
              color: "#38BDF8",
            }}
          >
            The Angular v22 Fix
          </span>
          <span
            style={{
              fontFamily: monoFont,
              fontSize: 16,
              fontWeight: 700,
              padding: "6px 14px",
              borderRadius: 999,
              backgroundColor: "rgba(52, 211, 153, 0.16)",
              color: "#34D399",
              border: "1px solid rgba(52, 211, 153, 0.45)",
            }}
          >
            LIVE REACTIVE
          </span>
        </div>

        <div
          style={{
            backgroundColor: "#0B1120",
            borderRadius: 16,
            padding: "24px 26px",
            border: "1px solid rgba(56, 189, 248, 0.3)",
            fontFamily: monoFont,
            fontSize: 21,
            lineHeight: 1.72,
            color: "#CBD5E1",
          }}
        >
          <div>
            template:{" "}
            <span style={{ color: "#7DD3FC" }}>
              `Seconds: {"{{ seconds() }}"}`
            </span>
          </div>
          <div style={{ marginTop: 10 }}>
            <span style={{ color: "#38BDF8", fontWeight: 700 }}>
              seconds = signal(0);
            </span>
          </div>
          <div style={{ marginTop: 8 }}>
            setInterval(() =&gt; {"{"}
          </div>
          <div style={{ paddingLeft: 22, color: "#34D399" }}>
            this.seconds.update(s =&gt; s + 1);
          </div>
          <div>{"}"}, 1000);</div>
        </div>

        {/* Live ticking browser output */}
        <div
          style={{
            padding: "18px 22px",
            borderRadius: 14,
            backgroundColor: "rgba(56, 189, 248, 0.14)",
            border: "1px solid rgba(56, 189, 248, 0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span
            style={{
              fontFamily: monoFont,
              fontSize: 22,
              fontWeight: 700,
              color: "#F8FAFC",
            }}
          >
            DOM Output: Seconds:{" "}
            <span style={{ color: "#34D399" }}>{liveSeconds}</span>
          </span>
          <span
            style={{
              fontFamily: sansFont,
              fontSize: 18,
              color: "#7DD3FC",
            }}
          >
            Signal notifies view directly
          </span>
        </div>
      </Interactive.Div>
    </div>
  );
};

const LegacyAdviceBanner: React.FC<{ readonly text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <Interactive.Div
      name="Legacy advice warning"
      style={{
        padding: "18px 28px",
        borderRadius: 16,
        backgroundColor: "rgba(251, 191, 36, 0.1)",
        border: "1.5px solid rgba(251, 191, 36, 0.4)",
        display: "flex",
        alignItems: "center",
        gap: 18,
        opacity: interpolate(frame, [5.4 * fps, 6.1 * fps], [0, 1], {
          easing: Easing.spring({ damping: 200 }),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        translate: interpolate(
          frame,
          [5.4 * fps, 6.1 * fps],
          ["0px 18px", "0px 0px"],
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
          fontFamily: monoFont,
          fontSize: 17,
          fontWeight: 700,
          padding: "6px 14px",
          borderRadius: 8,
          backgroundColor: "rgba(251, 191, 36, 0.2)",
          color: "#FBBF24",
          flexShrink: 0,
        }}
      >
        PITFALL #2
      </span>
      <span
        style={{
          fontFamily: sansFont,
          fontSize: 21,
          color: "#F8FAFC",
        }}
      >
        {text}
      </span>
    </Interactive.Div>
  );
};

const PitfallSceneInner: React.FC<PitfallProps> = ({
  eyebrow,
  heading,
  legacyWarning,
}) => {
  return (
    <>
      <Backdrop glowPosition="bottom-left" />
      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: "72px 104px 76px 104px",
          display: "flex",
          flexDirection: "column",
          gap: 26,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <Interactive.Div
            name="Pitfall eyebrow"
            style={{
              fontFamily: monoFont,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: "#FBBF24",
            }}
          >
            {eyebrow}
          </Interactive.Div>
          <Interactive.Div
            name="Pitfall heading"
            style={{
              fontFamily: sansFont,
              fontSize: 50,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              color: "#F8FAFC",
            }}
          >
            {heading}
          </Interactive.Div>
        </div>

        <BrokenVsFixedCards />
        <LegacyAdviceBanner text={legacyWarning} />
      </div>
    </>
  );
};

export const PitfallScene = Interactive.create({
  Component: PitfallSceneInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    eyebrow: {
      type: "string",
      default: "PART 6 · COMMON TRAPS TO AVOID",
      description: "Eyebrow",
    },
    heading: {
      type: "string",
      default: "Pitfall #1: Plain Variables in Async Callbacks",
      description: "Heading",
    },
    legacyWarning: {
      type: "string",
      default:
        "Skip old boilerplate: provideZonelessChangeDetection() is already default, and ChangeDetectionStrategy.Default was renamed to Eager.",
      description: "Pitfall #2 banner",
    },
  },
});

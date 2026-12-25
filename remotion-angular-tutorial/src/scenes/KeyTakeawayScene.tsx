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

type KeyTakeawayProps = {
  readonly eyebrow: string;
  readonly heading: string;
  readonly point1: string;
  readonly point2: string;
  readonly point3: string;
  readonly point4: string;
  readonly flowNote: string;
};

const TakeawayHeader: React.FC<{
  readonly eyebrow: string;
  readonly heading: string;
}> = ({ eyebrow, heading }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 14,
      }}
    >
      <Interactive.Div
        name="Takeaway badge"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 12,
          padding: "10px 24px",
          borderRadius: 999,
          backgroundColor: "rgba(56, 189, 248, 0.14)",
          border: "1.5px solid rgba(56, 189, 248, 0.42)",
          fontFamily: monoFont,
          fontSize: 20,
          fontWeight: 700,
          letterSpacing: "0.1em",
          color: "#38BDF8",
          opacity: interpolate(frame, [0, 0.4 * fps], [0, 1], {
            easing: Easing.spring({ damping: 200 }),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        {eyebrow}
      </Interactive.Div>
      <Interactive.Div
        name="Takeaway heading"
        style={{
          fontFamily: sansFont,
          fontSize: 54,
          fontWeight: 800,
          letterSpacing: "-0.03em",
          color: "#F8FAFC",
          opacity: interpolate(frame, [0.1 * fps, 0.55 * fps], [0, 1], {
            easing: Easing.spring({ damping: 200 }),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        {heading}
      </Interactive.Div>
    </div>
  );
};

const TakeawayList: React.FC<{
  readonly points: readonly string[];
  readonly flowNote: string;
}> = ({ points, flowNote }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <Interactive.Div
      name="Key takeaways card"
      style={{
        width: "100%",
        maxWidth: 1520,
        borderRadius: 28,
        padding: "44px 56px",
        backgroundColor: "rgba(15, 23, 42, 0.9)",
        border: "1.5px solid rgba(56, 189, 248, 0.36)",
        boxShadow:
          "0 32px 90px rgba(2, 6, 23, 0.72), 0 0 48px rgba(56, 189, 248, 0.12)",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        gap: 24,
      }}
    >
      {/* Top cyan accent line */}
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

      {points.map((text, idx) => {
        const delay = 0.35 + idx * 0.45;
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
              gap: 24,
              opacity: p,
              translate: `0px ${(1 - p) * 20}px`,
            }}
          >
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 11,
                backgroundColor: "rgba(56, 189, 248, 0.16)",
                border: "1.5px solid #38BDF8",
                fontFamily: monoFont,
                fontSize: 18,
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
                fontSize: 31,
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

      {/* Closing mental model pill */}
      <div style={{ display: "flex", justifyContent: "center", marginTop: 10 }}>
        <Interactive.Div
          name="Mental model flow"
          style={{
            display: "inline-flex",
            alignItems: "center",
            padding: "14px 30px",
            borderRadius: 12,
            backgroundColor: "rgba(30, 41, 59, 0.88)",
            border: "1px solid rgba(56, 189, 248, 0.32)",
            fontFamily: monoFont,
            fontSize: 23,
            fontWeight: 600,
            color: "#38BDF8",
            opacity: interpolate(frame, [2.3 * fps, 2.9 * fps], [0, 1], {
              easing: Easing.spring({ damping: 200 }),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            translate: interpolate(
              frame,
              [2.3 * fps, 2.9 * fps],
              ["0px 14px", "0px 0px"],
              {
                easing: Easing.spring({ damping: 200 }),
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              },
            ),
          }}
        >
          {flowNote}
        </Interactive.Div>
      </div>
    </Interactive.Div>
  );
};

const KeyTakeawaySceneInner: React.FC<KeyTakeawayProps> = ({
  eyebrow,
  heading,
  point1,
  point2,
  point3,
  point4,
  flowNote,
}) => {
  return (
    <>
      <Backdrop glowPosition="center" />
      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: "76px 104px 86px 104px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 32,
        }}
      >
        <TakeawayHeader eyebrow={eyebrow} heading={heading} />
        <TakeawayList
          points={[point1, point2, point3, point4]}
          flowNote={flowNote}
        />
      </div>
    </>
  );
};

export const KeyTakeawayScene = Interactive.create({
  Component: KeyTakeawaySceneInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    eyebrow: {
      type: "string",
      default: "UNIT 1 SUMMARY · ANGULAR v22+",
      description: "Eyebrow label",
    },
    heading: {
      type: "string",
      default: "Key Takeaways to Lock In",
      description: "Heading",
    },
    point1: {
      type: "string",
      default:
        "UI = f(State) — You manage State; Angular projects it cleanly to the DOM.",
      description: "Takeaway 1",
    },
    point2: {
      type: "string",
      default:
        "Legacy Zone.js pulled a full-tree fire alarm whenever any async task ran.",
      description: "Takeaway 2",
    },
    point3: {
      type: "string",
      default:
        "Angular v22 is Zoneless and OnPush by default with fine-grained Signals.",
      description: "Takeaway 3",
    },
    point4: {
      type: "string",
      default:
        "Plain async mutations never re-render in v22 — store reactive UI state in Signals.",
      description: "Takeaway 4",
    },
    flowNote: {
      type: "string",
      default: "Signal update  →  Exact view marked dirty  →  Minimal DOM diff",
      description: "Mental model flow",
    },
  },
});

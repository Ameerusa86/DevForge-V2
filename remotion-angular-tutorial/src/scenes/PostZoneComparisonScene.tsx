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

type PostZoneComparisonProps = {
  readonly eyebrow: string;
  readonly heading: string;
};

const DirectNotificationVisual: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const beamProgress = interpolate(frame, [1.4 * fps, 2.3 * fps], [0, 1], {
    easing: Easing.spring({ damping: 200 }),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const updatedGlow = interpolate(frame, [2.1 * fps, 2.8 * fps], [0, 1], {
    easing: Easing.spring({ damping: 200 }),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <Interactive.Div
      name="Direct notification tree"
      style={{
        flex: 1,
        borderRadius: 24,
        padding: "30px 34px",
        backgroundColor: "rgba(15, 23, 42, 0.9)",
        border: "1.5px solid rgba(56, 189, 248, 0.4)",
        boxShadow:
          "0 24px 64px rgba(2, 6, 23, 0.65), 0 0 36px rgba(56, 189, 248, 0.1)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 18,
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
            fontSize: 26,
            fontWeight: 700,
            color: "#F8FAFC",
          }}
        >
          Direct Notification with Signals
        </span>
        <span
          style={{
            fontFamily: monoFont,
            fontSize: 17,
            fontWeight: 700,
            padding: "6px 16px",
            borderRadius: 999,
            backgroundColor: "rgba(56, 189, 248, 0.14)",
            border: "1px solid rgba(56, 189, 248, 0.45)",
            color: "#38BDF8",
          }}
        >
          SURGICAL UPDATE
        </span>
      </div>

      {/* Direct Signal -> Node SVG */}
      <svg width="100%" height="300" viewBox="0 0 700 300">
        {/* Skipped tree lines */}
        <line x1="350" y1="68" x2="180" y2="145" stroke="#334155" strokeWidth="2" />
        <line x1="350" y1="68" x2="520" y2="145" stroke="#334155" strokeWidth="2" />
        <line x1="180" y1="193" x2="110" y2="245" stroke="#334155" strokeWidth="2" />
        <line x1="520" y1="193" x2="560" y2="245" stroke="#334155" strokeWidth="2" />

        {/* Skipped nodes */}
        {[
          { x: 350, y: 44, label: "AppRoot · Skipped" },
          { x: 180, y: 169, label: "Header · Skipped" },
          { x: 110, y: 268, label: "Menu · Skipped" },
          { x: 520, y: 169, label: "Dashboard · Skipped" },
        ].map((n) => (
          <g key={n.label} opacity={0.48}>
            <rect
              x={n.x - 95}
              y={n.y - 22}
              width={190}
              height={44}
              rx={11}
              fill="#1E293B"
              stroke="#475569"
              strokeWidth="1.5"
            />
            <text
              x={n.x}
              y={n.y + 6}
              textAnchor="middle"
              fill="#94A3B8"
              fontFamily={monoFont}
              fontSize={14}
            >
              {n.label}
            </text>
          </g>
        ))}

        {/* Signal source box */}
        <g>
          <rect
            x="238"
            y="244"
            width="180"
            height="48"
            rx={12}
            fill="rgba(56, 189, 248, 0.2)"
            stroke="#38BDF8"
            strokeWidth="2.5"
          />
          <text
            x="328"
            y="274"
            textAnchor="middle"
            fill="#F8FAFC"
            fontFamily={monoFont}
            fontSize={16}
            fontWeight={700}
          >
            count.set(1)
          </text>
        </g>

        {/* Direct animated notification beam */}
        <line
          x1="418"
          y1="268"
          x2={418 + (468 - 418) * beamProgress}
          y2="268"
          stroke="#38BDF8"
          strokeWidth="4"
          strokeLinecap="round"
        />
        {beamProgress > 0.85 ? (
          <polygon points="468,268 456,260 456,276" fill="#38BDF8" />
        ) : null}

        {/* Exact dependent view */}
        <g>
          <rect
            x="472"
            y="242"
            width="196"
            height="52"
            rx={12}
            fill={`rgba(56, 189, 248, ${0.12 + 0.22 * updatedGlow})`}
            stroke="#38BDF8"
            strokeWidth={2 + updatedGlow * 1.5}
          />
          <text
            x="570"
            y="273"
            textAnchor="middle"
            fill="#F8FAFC"
            fontFamily={monoFont}
            fontSize={16}
            fontWeight={700}
          >
            Counter · Updated!
          </text>
        </g>
      </svg>

      {/* Two v22 Defaults strip */}
      <div style={{ display: "flex", gap: 16 }}>
        <div
          style={{
            flex: 1,
            padding: "16px 20px",
            borderRadius: 14,
            backgroundColor: "rgba(56, 189, 248, 0.1)",
            border: "1px solid rgba(56, 189, 248, 0.35)",
          }}
        >
          <div
            style={{
              fontFamily: monoFont,
              fontSize: 17,
              fontWeight: 700,
              color: "#38BDF8",
            }}
          >
            DEFAULT #1 · ZONELESS
          </div>
          <div
            style={{
              fontFamily: sansFont,
              fontSize: 18,
              color: "#E2E8F0",
              marginTop: 4,
            }}
          >
            Zero Zone.js polyfill or monkey-patching.
          </div>
        </div>

        <div
          style={{
            flex: 1,
            padding: "16px 20px",
            borderRadius: 14,
            backgroundColor: "rgba(56, 189, 248, 0.1)",
            border: "1px solid rgba(56, 189, 248, 0.35)",
          }}
        >
          <div
            style={{
              fontFamily: monoFont,
              fontSize: 17,
              fontWeight: 700,
              color: "#38BDF8",
            }}
          >
            DEFAULT #2 · OnPush
          </div>
          <div
            style={{
              fontFamily: sansFont,
              fontSize: 18,
              color: "#E2E8F0",
              marginTop: 4,
            }}
          >
            Every component checks only on explicit signals/events.
          </div>
        </div>
      </div>
    </Interactive.Div>
  );
};

const ComparisonMatrix: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rows = [
    {
      dim: "Trigger",
      oldVal: "Zone.js patches browser",
      newVal: "Signals, events, input()",
      delay: 1.0,
    },
    {
      dim: "Strategy",
      oldVal: "Default (now Eager)",
      newVal: "OnPush by default",
      delay: 2.0,
    },
    {
      dim: "Config",
      oldVal: "zone.js polyfill",
      newVal: "Clean app.config.ts",
      delay: 3.0,
    },
    {
      dim: "Async/Await",
      oldVal: "TS downleveling needed",
      newVal: "Native ES out-of-the-box",
      delay: 4.0,
    },
    {
      dim: "Mental Model",
      oldVal: "Mutate & hope Zone sees",
      newVal: "Explicit Signal → UI reacts",
      delay: 5.0,
    },
  ];

  return (
    <Interactive.Div
      name="Legacy vs v22 comparison"
      style={{
        flex: 1,
        borderRadius: 24,
        padding: "30px 32px",
        backgroundColor: "rgba(15, 23, 42, 0.9)",
        border: "1.5px solid rgba(148, 163, 184, 0.22)",
        boxShadow: "0 24px 64px rgba(2, 6, 23, 0.65)",
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      {/* Table Header */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "150px 1fr 1fr",
          gap: 14,
          padding: "0 14px 10px 14px",
          borderBottom: "1px solid rgba(148, 163, 184, 0.2)",
          fontFamily: monoFont,
          fontSize: 16,
          fontWeight: 700,
          letterSpacing: "0.06em",
        }}
      >
        <span style={{ color: "#94A3B8" }}>DIMENSION</span>
        <span style={{ color: "#FCA5A5" }}>LEGACY</span>
        <span style={{ color: "#38BDF8" }}>ANGULAR v22+</span>
      </div>

      {rows.map((row) => {
        const p = interpolate(
          frame,
          [row.delay * fps, (row.delay + 0.55) * fps],
          [0, 1],
          {
            easing: Easing.spring({ damping: 200 }),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        );
        return (
          <div
            key={row.dim}
            style={{
              display: "grid",
              gridTemplateColumns: "150px 1fr 1fr",
              gap: 14,
              alignItems: "center",
              padding: "16px 14px",
              borderRadius: 14,
              backgroundColor: "rgba(30, 41, 59, 0.72)",
              border: "1px solid rgba(56, 189, 248, 0.16)",
              opacity: p,
              translate: `0px ${(1 - p) * 18}px`,
            }}
          >
            <span
              style={{
                fontFamily: monoFont,
                fontSize: 17,
                fontWeight: 700,
                color: "#CBD5E1",
              }}
            >
              {row.dim}
            </span>
            <span
              style={{
                fontFamily: sansFont,
                fontSize: 19,
                color: "#94A3B8",
              }}
            >
              {row.oldVal}
            </span>
            <span
              style={{
                fontFamily: sansFont,
                fontSize: 19,
                fontWeight: 600,
                color: "#F8FAFC",
              }}
            >
              {row.newVal}
            </span>
          </div>
        );
      })}
    </Interactive.Div>
  );
};

const PostZoneComparisonSceneInner: React.FC<PostZoneComparisonProps> = ({
  eyebrow,
  heading,
}) => {
  return (
    <>
      <Backdrop glowPosition="center" />
      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: "76px 104px 88px 104px",
          display: "flex",
          flexDirection: "column",
          gap: 30,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <Interactive.Div
            name="Post-zone eyebrow"
            style={{
              fontFamily: monoFont,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: "#38BDF8",
            }}
          >
            {eyebrow}
          </Interactive.Div>
          <Interactive.Div
            name="Post-zone heading"
            style={{
              fontFamily: sansFont,
              fontSize: 52,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              color: "#F8FAFC",
            }}
          >
            {heading}
          </Interactive.Div>
        </div>

        <div style={{ display: "flex", gap: 32, flex: 1 }}>
          <DirectNotificationVisual />
          <ComparisonMatrix />
        </div>
      </div>
    </>
  );
};

export const PostZoneComparisonScene = Interactive.create({
  Component: PostZoneComparisonSceneInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    eyebrow: {
      type: "string",
      default: "PART 3 · THE POST-ZONE.JS ERA",
      description: "Eyebrow",
    },
    heading: {
      type: "string",
      default: "How Angular v22+ Thinks at a Glance",
      description: "Heading",
    },
  },
});

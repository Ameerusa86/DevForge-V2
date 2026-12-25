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

type ZoneJsFireAlarmProps = {
  readonly eyebrow: string;
  readonly heading: string;
};

type TreeNode = {
  readonly id: string;
  readonly label: string;
  readonly x: number;
  readonly y: number;
  readonly scanOrder: number;
  readonly changed?: boolean;
};

const TREE_NODES: readonly TreeNode[] = [
  { id: "root", label: "AppRoot", x: 340, y: 52, scanOrder: 0 },
  { id: "nav", label: "Header", x: 150, y: 175, scanOrder: 1 },
  { id: "main", label: "Dashboard", x: 530, y: 175, scanOrder: 2 },
  { id: "menu", label: "NavMenu", x: 75, y: 310, scanOrder: 3 },
  { id: "user", label: "UserPill", x: 245, y: 310, scanOrder: 4 },
  { id: "chart", label: "Analytics", x: 430, y: 310, scanOrder: 5 },
  {
    id: "timer",
    label: "Floor 4 · Timer",
    x: 610,
    y: 310,
    scanOrder: 6,
    changed: true,
  },
];

const EDGES: readonly (readonly [string, string])[] = [
  ["root", "nav"],
  ["root", "main"],
  ["nav", "menu"],
  ["nav", "user"],
  ["main", "chart"],
  ["main", "timer"],
];

const FireAlarmTree: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Alarm triggers at 1.4s, then scans all 7 nodes from 1.9s -> 5.2s
  const alarmProgress = interpolate(frame, [1.4 * fps, 2.0 * fps], [0, 1], {
    easing: Easing.spring({ damping: 200 }),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const scanProgress = interpolate(frame, [1.9 * fps, 5.2 * fps], [-0.5, 7], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const pulse = 0.55 + 0.45 * Math.sin((frame / fps) * Math.PI * 5);

  const nodeMap = new Map(TREE_NODES.map((n) => [n.id, n]));

  return (
    <Interactive.Div
      name="Building fire alarm diagram"
      style={{
        flex: 1.15,
        borderRadius: 24,
        padding: "30px 34px",
        backgroundColor: "rgba(15, 23, 42, 0.9)",
        border: "1.5px solid rgba(248, 113, 113, 0.35)",
        boxShadow: "0 24px 64px rgba(2, 6, 23, 0.65)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        opacity: interpolate(frame, [0.25 * fps, 0.8 * fps], [0, 1], {
          easing: Easing.spring({ damping: 200 }),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            fontFamily: sansFont,
            fontSize: 26,
            fontWeight: 700,
            color: "#F8FAFC",
          }}
        >
          The &ldquo;Building Fire Alarm&rdquo; Analogy
        </div>
        <div
          style={{
            fontFamily: monoFont,
            fontSize: 17,
            fontWeight: 700,
            padding: "8px 16px",
            borderRadius: 999,
            backgroundColor: `rgba(239, 68, 68, ${0.14 + 0.14 * alarmProgress * pulse})`,
            border: `1.5px solid rgba(248, 113, 113, ${0.35 + 0.65 * alarmProgress})`,
            color: "#FCA5A5",
          }}
        >
          {alarmProgress > 0.2
            ? "ALARM: CHECK EVERY NODE!"
            : "Waiting for async event..."}
        </div>
      </div>

      {/* Component Tree SVG */}
      <svg
        width="100%"
        height="395"
        viewBox="0 0 720 385"
        style={{ overflow: "visible" }}
      >
        {EDGES.map(([fromId, toId]) => {
          const from = nodeMap.get(fromId)!;
          const to = nodeMap.get(toId)!;
          const active = scanProgress >= to.scanOrder;
          return (
            <line
              key={`${fromId}-${toId}`}
              x1={from.x}
              y1={from.y + 29}
              x2={to.x}
              y2={to.y - 29}
              stroke={active ? "#F87171" : "#334155"}
              strokeWidth={active ? 3 : 2}
              strokeDasharray={active ? "none" : "6 6"}
            />
          );
        })}

        {TREE_NODES.map((node) => {
          const checked = scanProgress >= node.scanOrder;
          const isScanningNow =
            scanProgress >= node.scanOrder &&
            scanProgress < node.scanOrder + 1.1;
          const fill = node.changed
            ? "rgba(251, 191, 36, 0.2)"
            : checked
              ? "rgba(248, 113, 113, 0.18)"
              : "#1E293B";
          const stroke = node.changed
            ? "#FBBF24"
            : isScanningNow
              ? "#EF4444"
              : checked
                ? "#F87171"
                : "#475569";

          return (
            <g key={node.id}>
              <rect
                x={node.x - 78}
                y={node.y - 29}
                width={156}
                height={58}
                rx={12}
                fill={fill}
                stroke={stroke}
                strokeWidth={isScanningNow || node.changed ? 2.5 : 1.5}
              />
              <text
                x={node.x}
                y={checked || node.changed ? node.y - 4 : node.y + 6}
                textAnchor="middle"
                fill={checked || node.changed ? "#F8FAFC" : "#94A3B8"}
                fontFamily={monoFont}
                fontSize={15}
                fontWeight={700}
              >
                {node.label}
              </text>
              {checked && !node.changed ? (
                <text
                  x={node.x}
                  y={node.y + 16}
                  textAnchor="middle"
                  fill="#FCA5A5"
                  fontFamily={monoFont}
                  fontSize={12}
                  fontWeight={600}
                >
                  Wasted check
                </text>
              ) : null}
              {node.changed ? (
                <text
                  x={node.x}
                  y={node.y + 16}
                  textAnchor="middle"
                  fill="#FBBF24"
                  fontFamily={monoFont}
                  fontSize={12}
                  fontWeight={700}
                >
                  Only node changed!
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>

      <div
        style={{
          fontFamily: sansFont,
          fontSize: 21,
          color: "#CBD5E1",
          lineHeight: 1.4,
        }}
      >
        Zone.js knew <em style={{ color: "#FCA5A5" }}>something async ran</em>,
        not which variable changed — forcing top-down checks across every floor.
      </div>
    </Interactive.Div>
  );
};

const LegacyCodeAndReasons: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const reasons = [
    {
      title: "Wasted CPU Work",
      desc: "Harmless timers or mouse events checked unrelated views.",
      delay: 2.2,
    },
    {
      title: "~35KB+ Boot Overhead",
      desc: "Monkey-patched setTimeout, Promise, fetch & addEventListener.",
      delay: 3.1,
    },
    {
      title: "Hostile to async / await",
      desc: "Native ES async/await bypassed Zone unless downleveled.",
      delay: 4.0,
    },
    {
      title: "Noisy Stacks & Tricky SSR",
      desc: "Zone frames cluttered debugging & hydration stability.",
      delay: 4.9,
    },
  ];

  return (
    <div
      style={{
        flex: 0.95,
        display: "flex",
        flexDirection: "column",
        gap: 20,
      }}
    >
      {/* Legacy snippet */}
      <Interactive.Div
        name="Legacy Zone.js snippet"
        style={{
          borderRadius: 20,
          padding: "24px 28px",
          backgroundColor: "#0B1120",
          border: "1.5px solid rgba(148, 163, 184, 0.2)",
          fontFamily: monoFont,
          fontSize: 20,
          lineHeight: 1.62,
          color: "#CBD5E1",
          opacity: interpolate(frame, [0.4 * fps, 1.0 * fps], [0, 1], {
            easing: Easing.spring({ damping: 200 }),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <div style={{ color: "#64748B", marginBottom: 4 }}>
          {"// Legacy Angular (Pre-Zoneless)"}
        </div>
        <div>
          <span style={{ color: "#F8FAFC" }}>seconds</span> ={" "}
          <span style={{ color: "#FBBF24" }}>0</span>;
        </div>
        <div>
          <span style={{ color: "#FCA5A5" }}>setTimeout</span>(() =&gt; {"{"}
        </div>
        <div style={{ paddingLeft: 20 }}>
          <span style={{ color: "#C084FC" }}>this</span>.seconds +={" "}
          <span style={{ color: "#FBBF24" }}>1</span>;{" "}
          <span style={{ color: "#64748B" }}>{"// Plain mutation"}</span>
        </div>
        <div>
          {"}"}, <span style={{ color: "#FBBF24" }}>1000</span>);
        </div>
      </Interactive.Div>

      {/* 4 Reasons Zone.js Retired */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 16,
          flex: 1,
        }}
      >
        {reasons.map((item) => {
          const p = interpolate(
            frame,
            [item.delay * fps, (item.delay + 0.55) * fps],
            [0, 1],
            {
              easing: Easing.spring({ damping: 200 }),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          );
          return (
            <div
              key={item.title}
              style={{
                borderRadius: 18,
                padding: "20px 22px",
                backgroundColor: "rgba(30, 41, 59, 0.78)",
                border: "1px solid rgba(248, 113, 113, 0.28)",
                opacity: p,
                translate: `0px ${(1 - p) * 20}px`,
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              <div
                style={{
                  fontFamily: sansFont,
                  fontSize: 22,
                  fontWeight: 700,
                  color: "#FCA5A5",
                }}
              >
                {item.title}
              </div>
              <div
                style={{
                  fontFamily: sansFont,
                  fontSize: 18,
                  color: "#CBD5E1",
                  lineHeight: 1.4,
                }}
              >
                {item.desc}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const ZoneJsFireAlarmSceneInner: React.FC<ZoneJsFireAlarmProps> = ({
  eyebrow,
  heading,
}) => {
  return (
    <>
      <Backdrop glowPosition="bottom-left" />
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
            name="Zone eyebrow"
            style={{
              fontFamily: monoFont,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: "#F87171",
            }}
          >
            {eyebrow}
          </Interactive.Div>
          <Interactive.Div
            name="Zone heading"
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
          <FireAlarmTree />
          <LegacyCodeAndReasons />
        </div>
      </div>
    </>
  );
};

export const ZoneJsFireAlarmScene = Interactive.create({
  Component: ZoneJsFireAlarmSceneInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    eyebrow: {
      type: "string",
      default: "PART 2 · THE OLD WORLD (PRE-v22)",
      description: "Eyebrow",
    },
    heading: {
      type: "string",
      default: "How Zone.js Worked — And Why It Retired",
      description: "Heading",
    },
  },
});

import React from "react";
import {
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { monoFont, sansFont } from "../fonts";

export type CodeToken = {
  readonly text: string;
  readonly color: string;
};

export type CodeLineSpec = {
  readonly lineNumber: number;
  readonly tokens: readonly CodeToken[];
  readonly highlight?: boolean;
  readonly tag?: string;
};

export type NarrationCue = {
  readonly fromSec: number;
  readonly speakerTag?: string;
  readonly text: string;
};

export const lineCharLength = (line: CodeLineSpec): number =>
  line.tokens.reduce((sum, token) => sum + token.text.length, 0);

export const totalChars = (lines: readonly CodeLineSpec[]): number =>
  lines.reduce((sum, line) => sum + lineCharLength(line), 0);

const renderSlicedTokens = (
  tokens: readonly CodeToken[],
  visibleChars: number,
): React.ReactNode => {
  let remaining = visibleChars;
  const parts: React.ReactNode[] = [];
  for (let i = 0; i < tokens.length; i++) {
    if (remaining <= 0) {
      break;
    }
    const token = tokens[i];
    const slice = token.text.slice(0, remaining);
    remaining -= slice.length;
    parts.push(
      <span key={i} style={{ color: token.color }}>
        {slice}
      </span>,
    );
  }
  return parts;
};

export const TypedCodeView: React.FC<{
  readonly lines: readonly CodeLineSpec[];
  readonly startSec: number;
  readonly endSec: number;
  readonly spotlightSec?: number;
  readonly fontSize?: number;
  readonly lineHeight?: number;
}> = ({
  lines,
  startSec,
  endSec,
  spotlightSec,
  fontSize = 24,
  lineHeight = 1.62,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const total = totalChars(lines);
  const typed = Math.floor(
    interpolate(frame, [startSec * fps, endSec * fps], [0, total], {
      easing: Easing.bezier(0.22, 1, 0.36, 1),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  const spotlight =
    spotlightSec !== undefined
      ? interpolate(
          frame,
          [spotlightSec * fps, (spotlightSec + 0.6) * fps],
          [0, 1],
          {
            easing: Easing.spring({ damping: 200 }),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        )
      : 0;

  const isTyping = frame >= startSec * fps && frame <= (endSec + 0.35) * fps;
  const cursorBlink = Math.floor(frame / 10) % 2 === 0 ? 1 : 0.15;

  let remaining = typed;
  let activeLine = -1;

  const computed = lines.map((line, index) => {
    const len = lineCharLength(line);
    const visible = Math.min(len, Math.max(0, remaining));
    remaining -= len;
    if (isTyping && visible > 0 && visible <= len) {
      activeLine = line.lineNumber;
    }
    return {
      line,
      visible,
      started: visible > 0 || (index === 0 && frame >= startSec * fps),
    };
  });

  const hasHighlight = lines.some((l) => l.highlight);

  return (
    <div
      style={{
        fontFamily: monoFont,
        fontSize,
        lineHeight,
        padding: "18px 0",
      }}
    >
      {computed.map(({ line, visible, started }) => {
        const dimmed =
          hasHighlight && spotlight > 0
            ? line.highlight
              ? 1
              : 1 - spotlight * 0.52
            : 1;
        const opacity = started ? dimmed : 0.14;

        return (
          <div
            key={line.lineNumber}
            style={{
              display: "flex",
              alignItems: "center",
              padding: "2px 24px 2px 16px",
              minHeight: Math.round(fontSize * lineHeight),
              backgroundColor:
                line.highlight && spotlight > 0.02
                  ? `rgba(56, 189, 248, ${0.15 * spotlight})`
                  : "transparent",
              borderLeft:
                line.highlight && spotlight > 0.02
                  ? `4px solid rgba(56, 189, 248, ${spotlight})`
                  : "4px solid transparent",
              opacity,
            }}
          >
            <span
              style={{
                width: 42,
                textAlign: "right",
                paddingRight: 20,
                color:
                  line.highlight && spotlight > 0.3 ? "#38BDF8" : "#475569",
                fontWeight: line.highlight && spotlight > 0.3 ? 700 : 400,
                userSelect: "none",
                flexShrink: 0,
              }}
            >
              {line.lineNumber}
            </span>
            <span style={{ whiteSpace: "pre" }}>
              {renderSlicedTokens(line.tokens, visible)}
              {activeLine === line.lineNumber ? (
                <span
                  style={{
                    display: "inline-block",
                    width: 11,
                    height: Math.round(fontSize * 1.1),
                    backgroundColor: "#38BDF8",
                    marginLeft: 2,
                    verticalAlign: "middle",
                    opacity: cursorBlink,
                    boxShadow: "0 0 10px rgba(56, 189, 248, 0.8)",
                  }}
                />
              ) : null}
            </span>
            {line.highlight && line.tag && spotlight > 0.05 ? (
              <span
                style={{
                  marginLeft: 18,
                  padding: "3px 12px",
                  borderRadius: 7,
                  backgroundColor: "rgba(56, 189, 248, 0.2)",
                  border: "1px solid rgba(56, 189, 248, 0.55)",
                  color: "#7DD3FC",
                  fontSize: 15,
                  fontWeight: 600,
                  fontFamily: sansFont,
                  opacity: spotlight,
                  whiteSpace: "nowrap",
                }}
              >
                {line.tag}
              </span>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

type TreeEntry = {
  readonly path: string;
  readonly label: string;
  readonly depth: number;
  readonly isFolder?: boolean;
  readonly badge?: string;
  readonly badgeColor?: string;
};

export const WORKSPACE_TREE: readonly TreeEntry[] = [
  { path: "public", label: "public/", depth: 0, isFolder: true },
  { path: "src", label: "src/", depth: 0, isFolder: true },
  { path: "src/app", label: "app/", depth: 1, isFolder: true },
  {
    path: "src/app/app.ts",
    label: "app.ts",
    depth: 2,
    badge: "TS",
    badgeColor: "#38BDF8",
  },
  {
    path: "src/app/app.html",
    label: "app.html",
    depth: 2,
    badge: "HT",
    badgeColor: "#FB923C",
  },
  {
    path: "src/app/app.css",
    label: "app.css",
    depth: 2,
    badge: "CS",
    badgeColor: "#60A5FA",
  },
  {
    path: "src/app/app.spec.ts",
    label: "app.spec.ts",
    depth: 2,
    badge: "VT",
    badgeColor: "#34D399",
  },
  {
    path: "src/app/app.config.ts",
    label: "app.config.ts",
    depth: 2,
    badge: "TS",
    badgeColor: "#38BDF8",
  },
  {
    path: "src/app/app.routes.ts",
    label: "app.routes.ts",
    depth: 2,
    badge: "TS",
    badgeColor: "#38BDF8",
  },
  {
    path: "src/index.html",
    label: "index.html",
    depth: 1,
    badge: "HT",
    badgeColor: "#FB923C",
  },
  {
    path: "src/main.ts",
    label: "main.ts",
    depth: 1,
    badge: "TS",
    badgeColor: "#38BDF8",
  },
  {
    path: "src/styles.css",
    label: "styles.css",
    depth: 1,
    badge: "CS",
    badgeColor: "#60A5FA",
  },
  {
    path: "angular.json",
    label: "angular.json",
    depth: 0,
    badge: "{}",
    badgeColor: "#FBBF24",
  },
  {
    path: "package.json",
    label: "package.json",
    depth: 0,
    badge: "{}",
    badgeColor: "#FBBF24",
  },
  {
    path: "tsconfig.json",
    label: "tsconfig.json",
    depth: 0,
    badge: "TS",
    badgeColor: "#94A3B8",
  },
];

export const WorkspaceExplorerSidebar: React.FC<{
  readonly activePath?: string;
  readonly secondaryActivePath?: string;
  readonly width?: number;
}> = ({ activePath, secondaryActivePath, width = 300 }) => {
  return (
    <div
      style={{
        width,
        backgroundColor: "#0E1629",
        borderRight: "1px solid rgba(148, 163, 184, 0.14)",
        padding: "16px 0",
        display: "flex",
        flexDirection: "column",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          padding: "0 18px 12px 18px",
          fontFamily: monoFont,
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: "0.1em",
          color: "#64748B",
        }}
      >
        EXPLORER · MY-V22-APP
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {WORKSPACE_TREE.map((entry) => {
          const isActive = entry.path === activePath;
          const isSecondary = entry.path === secondaryActivePath;
          return (
            <div
              key={entry.path}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 9,
                padding: `5px 16px 5px ${18 + entry.depth * 20}px`,
                backgroundColor: isActive
                  ? "rgba(56, 189, 248, 0.16)"
                  : isSecondary
                    ? "rgba(56, 189, 248, 0.08)"
                    : "transparent",
                borderLeft: isActive
                  ? "3px solid #38BDF8"
                  : isSecondary
                    ? "3px solid rgba(56, 189, 248, 0.5)"
                    : "3px solid transparent",
                fontFamily: monoFont,
                fontSize: 16,
                fontWeight: isActive ? 700 : entry.isFolder ? 600 : 400,
                color: isActive
                  ? "#F8FAFC"
                  : isSecondary
                    ? "#7DD3FC"
                    : entry.isFolder
                      ? "#94A3B8"
                      : "#CBD5E1",
              }}
            >
              {entry.isFolder ? (
                <span style={{ color: "#38BDF8", fontSize: 13 }}>▾</span>
              ) : (
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: entry.badgeColor ?? "#94A3B8",
                    width: 20,
                    textAlign: "center",
                    flexShrink: 0,
                  }}
                >
                  {entry.badge}
                </span>
              )}
              <span>{entry.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const IdeWindowFrame: React.FC<{
  readonly tabs: readonly { readonly label: string; readonly active?: boolean }[];
  readonly breadcrumb: string;
  readonly activeSidebarPath?: string;
  readonly secondarySidebarPath?: string;
  readonly showSidebar?: boolean;
  readonly children: React.ReactNode;
}> = ({
  tabs,
  breadcrumb,
  activeSidebarPath,
  secondarySidebarPath,
  showSidebar = true,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pulse = 0.5 + 0.5 * Math.sin((frame / fps) * Math.PI * 2.5);

  return (
    <div
      style={{
        flex: 1,
        borderRadius: 20,
        overflow: "hidden",
        backgroundColor: "#0B1120",
        border: "1.5px solid rgba(56, 189, 248, 0.28)",
        boxShadow:
          "0 28px 80px rgba(2, 6, 23, 0.72), 0 0 0 1px rgba(148, 163, 184, 0.08)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* IDE Title / Tab Chrome */}
      <div
        style={{
          height: 54,
          padding: "0 22px",
          backgroundColor: "#131C31",
          borderBottom: "1px solid rgba(148, 163, 184, 0.14)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ display: "flex", gap: 9 }}>
            <span
              style={{
                width: 13,
                height: 13,
                borderRadius: 999,
                backgroundColor: "#EF4444",
              }}
            />
            <span
              style={{
                width: 13,
                height: 13,
                borderRadius: 999,
                backgroundColor: "#F59E0B",
              }}
            />
            <span
              style={{
                width: 13,
                height: 13,
                borderRadius: 999,
                backgroundColor: "#22C55E",
              }}
            />
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {tabs.map((tab) => (
              <div
                key={tab.label}
                style={{
                  padding: "7px 16px",
                  borderRadius: 9,
                  backgroundColor: tab.active ? "#0B1120" : "transparent",
                  border: tab.active
                    ? "1px solid rgba(56, 189, 248, 0.35)"
                    : "1px solid transparent",
                  fontFamily: monoFont,
                  fontSize: 17,
                  fontWeight: tab.active ? 600 : 400,
                  color: tab.active ? "#F8FAFC" : "#64748B",
                }}
              >
                {tab.label}
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <span
            style={{
              fontFamily: monoFont,
              fontSize: 15,
              color: "#94A3B8",
            }}
          >
            {breadcrumb}
          </span>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "5px 13px",
              borderRadius: 999,
              backgroundColor: "rgba(52, 211, 153, 0.14)",
              border: "1px solid rgba(52, 211, 153, 0.4)",
              fontFamily: monoFont,
              fontSize: 13,
              fontWeight: 700,
              color: "#34D399",
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: 999,
                backgroundColor: "#34D399",
                opacity: 0.45 + 0.55 * pulse,
                boxShadow: "0 0 10px #34D399",
              }}
            />
            LIVE CODING
          </div>
        </div>
      </div>

      {/* Main IDE Workspace */}
      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        {showSidebar ? (
          <WorkspaceExplorerSidebar
            activePath={activeSidebarPath}
            secondaryActivePath={secondarySidebarPath}
          />
        ) : null}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            position: "relative",
            minWidth: 0,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

export const InstructorCaptionBar: React.FC<{
  readonly cues: readonly NarrationCue[];
}> = ({ cues }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  let currentCue = cues[0];
  let cueStartFrame = 0;

  for (const cue of cues) {
    const start = cue.fromSec * fps;
    if (frame >= start) {
      currentCue = cue;
      cueStartFrame = start;
    }
  }

  const localProgress = interpolate(
    frame - cueStartFrame,
    [0, 0.35 * fps],
    [0, 1],
    {
      easing: Easing.spring({ damping: 200 }),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  const barHeights = [0, 1, 2, 3].map(
    (i) => 8 + Math.round(14 * (0.5 + 0.5 * Math.sin((frame / fps) * 9 + i * 1.4))),
  );

  return (
    <div
      style={{
        height: 86,
        borderRadius: 18,
        padding: "0 28px",
        backgroundColor: "rgba(15, 23, 42, 0.94)",
        border: "1.5px solid rgba(56, 189, 248, 0.36)",
        boxShadow:
          "0 16px 44px rgba(2, 6, 23, 0.65), 0 0 28px rgba(56, 189, 248, 0.12)",
        display: "flex",
        alignItems: "center",
        gap: 22,
        flexShrink: 0,
      }}
    >
      {/* Live instructor avatar + voice wave */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          paddingRight: 20,
          borderRight: "1px solid rgba(148, 163, 184, 0.2)",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: 46,
            height: 46,
            borderRadius: 14,
            background: "linear-gradient(135deg, #0284C7, #38BDF8)",
            boxShadow: "0 0 20px rgba(56, 189, 248, 0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: monoFont,
            fontSize: 18,
            fontWeight: 800,
            color: "#0F172A",
          }}
        >
          DEV
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span
            style={{
              fontFamily: monoFont,
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: "#38BDF8",
            }}
          >
            {currentCue.speakerTag ?? "INSTRUCTOR · TEACHING"}
          </span>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 22 }}>
            {barHeights.map((h, i) => (
              <span
                key={i}
                style={{
                  width: 4,
                  height: h,
                  borderRadius: 99,
                  backgroundColor: "#38BDF8",
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Conversational teacher explanation */}
      <div
        style={{
          fontFamily: sansFont,
          fontSize: 23,
          fontWeight: 500,
          lineHeight: 1.35,
          color: "#F8FAFC",
          opacity: localProgress,
          translate: `0px ${(1 - localProgress) * 10}px`,
        }}
      >
        &ldquo;{currentCue.text}&rdquo;
      </div>
    </div>
  );
};

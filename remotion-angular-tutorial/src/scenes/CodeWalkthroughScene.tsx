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

type CodeWalkthroughProps = {
  readonly eyebrow: string;
  readonly headerTitle: string;
  readonly fileName: string;
  readonly calloutEyebrow: string;
  readonly calloutTitle: string;
  readonly calloutBody: string;
};

type Token = {
  readonly text: string;
  readonly color: string;
};

type CodeLine = {
  readonly lineNumber: number;
  readonly stage: 1 | 2;
  readonly tokens: readonly Token[];
  readonly isKeyLine?: boolean;
  readonly isRelatedSignalLine?: boolean;
};

const CODE_LINES: readonly CodeLine[] = [
  {
    lineNumber: 1,
    stage: 1,
    tokens: [
      { text: "@Component", color: "#38BDF8" },
      { text: "({", color: "#94A3B8" },
    ],
  },
  {
    lineNumber: 2,
    stage: 1,
    tokens: [
      { text: "  selector", color: "#E2E8F0" },
      { text: ": ", color: "#94A3B8" },
      { text: "'app-counter'", color: "#7DD3FC" },
      { text: ",", color: "#94A3B8" },
    ],
  },
  {
    lineNumber: 3,
    stage: 1,
    tokens: [
      { text: "  template", color: "#E2E8F0" },
      { text: ": ", color: "#94A3B8" },
      { text: "`<button (click)=\"add()\">", color: "#7DD3FC" },
    ],
  },
  {
    lineNumber: 4,
    stage: 1,
    isRelatedSignalLine: true,
    tokens: [
      { text: "    Items: ", color: "#7DD3FC" },
      { text: "{{ ", color: "#38BDF8" },
      { text: "count()", color: "#F8FAFC" },
      { text: " }}", color: "#38BDF8" },
    ],
  },
  {
    lineNumber: 5,
    stage: 1,
    tokens: [
      { text: "  </button>`", color: "#7DD3FC" },
      { text: ",", color: "#94A3B8" },
    ],
  },
  {
    lineNumber: 6,
    stage: 1,
    tokens: [{ text: "})", color: "#94A3B8" }],
  },
  {
    lineNumber: 7,
    stage: 2,
    tokens: [
      { text: "export class ", color: "#C084FC" },
      { text: "CounterComponent ", color: "#F8FAFC" },
      { text: "{", color: "#94A3B8" },
    ],
  },
  {
    lineNumber: 8,
    stage: 2,
    isKeyLine: true,
    tokens: [
      { text: "  count", color: "#F8FAFC" },
      { text: " = ", color: "#94A3B8" },
      { text: "signal", color: "#38BDF8" },
      { text: "(", color: "#94A3B8" },
      { text: "0", color: "#FBBF24" },
      { text: ");", color: "#94A3B8" },
    ],
  },
  {
    lineNumber: 9,
    stage: 2,
    isRelatedSignalLine: true,
    tokens: [
      { text: "  add", color: "#E2E8F0" },
      { text: " = () => ", color: "#94A3B8" },
      { text: "this", color: "#C084FC" },
      { text: ".count.", color: "#E2E8F0" },
      { text: "update", color: "#38BDF8" },
      { text: "((n) => n + ", color: "#94A3B8" },
      { text: "1", color: "#FBBF24" },
      { text: ");", color: "#94A3B8" },
    ],
  },
  {
    lineNumber: 10,
    stage: 2,
    tokens: [{ text: "}", color: "#94A3B8" }],
  },
];

const lineLength = (line: CodeLine): number =>
  line.tokens.reduce((sum, token) => sum + token.text.length, 0);

const STAGE_1_TOTAL_CHARS = CODE_LINES.filter((l) => l.stage === 1).reduce(
  (sum, l) => sum + lineLength(l),
  0,
);

const STAGE_2_TOTAL_CHARS = CODE_LINES.filter((l) => l.stage === 2).reduce(
  (sum, l) => sum + lineLength(l),
  0,
);

const renderSlicedTokens = (
  tokens: readonly Token[],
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

const StagePill: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const stage = frame < 2.6 * fps ? 1 : frame < 5.2 * fps ? 2 : 3;

  const label =
    stage === 1
      ? "1 / 3 · Declarative Template"
      : stage === 2
        ? "2 / 3 · Signal State (No Zone.js)"
        : "3 / 3 · Direct Notification Spotlight";

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 22px",
        borderRadius: 999,
        backgroundColor: "rgba(56, 189, 248, 0.12)",
        border: "1px solid rgba(56, 189, 248, 0.35)",
        fontFamily: monoFont,
        fontSize: 20,
        fontWeight: 600,
        color: "#38BDF8",
      }}
    >
      <span
        style={{
          width: 9,
          height: 9,
          borderRadius: 999,
          backgroundColor: "#38BDF8",
          boxShadow: "0 0 12px #38BDF8",
        }}
      />
      {label}
    </div>
  );
};

const CodeEditorBody: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Stage 1 typing: 0.4s -> 2.4s
  const stage1Typed = Math.floor(
    interpolate(frame, [0.4 * fps, 2.4 * fps], [0, STAGE_1_TOTAL_CHARS], {
      easing: Easing.bezier(0.22, 1, 0.36, 1),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  // Stage 2 typing: 2.75s -> 4.85s
  const stage2Typed = Math.floor(
    interpolate(frame, [2.75 * fps, 4.85 * fps], [0, STAGE_2_TOTAL_CHARS], {
      easing: Easing.bezier(0.22, 1, 0.36, 1),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  // Stage 3 spotlight: 5.25s -> 5.95s
  const spotlight = interpolate(frame, [5.25 * fps, 5.95 * fps], [0, 1], {
    easing: Easing.spring({ damping: 200 }),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cursorBlink = Math.floor(frame / 10) % 2 === 0 ? 1 : 0.15;
  const isTypingStage1 = frame >= 0.35 * fps && frame < 2.6 * fps;
  const isTypingStage2 = frame >= 2.7 * fps && frame < 5.15 * fps;

  let stage1Remaining = stage1Typed;
  let stage2Remaining = stage2Typed;
  let activeCursorLine = -1;

  const lineStates = CODE_LINES.map((line) => {
    const len = lineLength(line);
    if (line.stage === 1) {
      const visible = Math.min(len, Math.max(0, stage1Remaining));
      stage1Remaining -= len;
      if (isTypingStage1 && visible > 0 && visible <= len) {
        activeCursorLine = line.lineNumber;
      }
      return { line, visible, started: visible > 0 || line.lineNumber === 1 };
    }
    const visible = Math.min(len, Math.max(0, stage2Remaining));
    stage2Remaining -= len;
    if (isTypingStage2 && visible > 0 && visible <= len) {
      activeCursorLine = line.lineNumber;
    }
    return { line, visible, started: frame >= 2.7 * fps && visible > 0 };
  });

  return (
    <div
      style={{
        padding: "26px 0 30px 0",
        fontFamily: monoFont,
        fontSize: 30,
        lineHeight: 1.66,
        position: "relative",
      }}
    >
      {lineStates.map(({ line, visible, started }) => {
        const dimmedOpacity = line.isKeyLine
          ? 1
          : line.isRelatedSignalLine
            ? 1 - spotlight * 0.22
            : 1 - spotlight * 0.58;

        const rowOpacity = started ? dimmedOpacity : 0.16;

        return (
          <div
            key={line.lineNumber}
            style={{
              display: "flex",
              alignItems: "center",
              padding: "2px 36px 2px 24px",
              position: "relative",
              backgroundColor: line.isKeyLine
                ? `rgba(56, 189, 248, ${0.16 * spotlight})`
                : "transparent",
              borderLeft: line.isKeyLine
                ? `5px solid rgba(56, 189, 248, ${spotlight})`
                : "5px solid transparent",
              boxShadow:
                line.isKeyLine && spotlight > 0.05
                  ? `inset 0 0 28px rgba(56, 189, 248, ${0.14 * spotlight})`
                  : "none",
              opacity: rowOpacity,
              minHeight: 50,
            }}
          >
            <span
              style={{
                width: 54,
                textAlign: "right",
                paddingRight: 26,
                color:
                  line.isKeyLine && spotlight > 0.3 ? "#38BDF8" : "#475569",
                fontWeight: line.isKeyLine && spotlight > 0.3 ? 700 : 400,
                userSelect: "none",
                flexShrink: 0,
              }}
            >
              {line.lineNumber}
            </span>

            <span style={{ whiteSpace: "pre" }}>
              {renderSlicedTokens(line.tokens, visible)}
              {activeCursorLine === line.lineNumber ? (
                <span
                  style={{
                    display: "inline-block",
                    width: 14,
                    height: 34,
                    backgroundColor: "#38BDF8",
                    marginLeft: 3,
                    verticalAlign: "middle",
                    opacity: cursorBlink,
                    boxShadow: "0 0 12px rgba(56, 189, 248, 0.8)",
                  }}
                />
              ) : null}
            </span>

            {line.isKeyLine && spotlight > 0.05 ? (
              <span
                style={{
                  marginLeft: 28,
                  padding: "4px 14px",
                  borderRadius: 8,
                  backgroundColor: "rgba(56, 189, 248, 0.2)",
                  border: "1px solid rgba(56, 189, 248, 0.55)",
                  color: "#7DD3FC",
                  fontSize: 18,
                  fontWeight: 600,
                  fontFamily: sansFont,
                  letterSpacing: "0.02em",
                  opacity: spotlight,
                }}
              >
                Reactive Signal
              </span>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

const KeyLineCallout: React.FC<{
  readonly eyebrow: string;
  readonly title: string;
  readonly body: string;
}> = ({ eyebrow, title, body }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <Interactive.Div
      name="Key line callout"
      style={{
        position: "absolute",
        right: 104,
        bottom: 92,
        width: 590,
        padding: "26px 30px",
        borderRadius: 20,
        backgroundColor: "rgba(15, 23, 42, 0.96)",
        border: "2px solid #38BDF8",
        boxShadow:
          "0 24px 64px rgba(2, 6, 23, 0.78), 0 0 42px rgba(56, 189, 248, 0.24)",
        opacity: interpolate(frame, [5.5 * fps, 6.15 * fps], [0, 1], {
          easing: Easing.spring({ damping: 200 }),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        translate: interpolate(
          frame,
          [5.5 * fps, 6.2 * fps],
          ["36px 24px", "0px 0px"],
          {
            easing: Easing.spring({ damping: 200 }),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        ),
        scale: interpolate(frame, [5.5 * fps, 6.2 * fps], [0.94, 1], {
          easing: Easing.spring({ damping: 200 }),
          output: "perceptual-scale",
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          fontFamily: monoFont,
          fontSize: 18,
          fontWeight: 700,
          letterSpacing: "0.08em",
          color: "#38BDF8",
          marginBottom: 10,
        }}
      >
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: 999,
            backgroundColor: "#38BDF8",
            boxShadow: "0 0 12px #38BDF8",
          }}
        />
        {eyebrow}
      </div>
      <div
        style={{
          fontFamily: sansFont,
          fontSize: 29,
          fontWeight: 700,
          lineHeight: 1.24,
          color: "#F8FAFC",
          marginBottom: 10,
        }}
      >
        {title}
      </div>
      <div
        style={{
          fontFamily: sansFont,
          fontSize: 21,
          fontWeight: 400,
          lineHeight: 1.46,
          color: "#CBD5E1",
        }}
      >
        {body}
      </div>
    </Interactive.Div>
  );
};

const EditorWindowShell: React.FC<{
  readonly fileName: string;
}> = ({ fileName }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <Interactive.Div
      name="Code editor window"
      style={{
        width: "100%",
        borderRadius: 22,
        overflow: "hidden",
        backgroundColor: "#0B1120",
        border: "1.5px solid rgba(56, 189, 248, 0.26)",
        boxShadow:
          "0 30px 90px rgba(2, 6, 23, 0.72), 0 0 0 1px rgba(148, 163, 184, 0.08)",
        opacity: interpolate(frame, [0, 0.45 * fps], [0, 1], {
          easing: Easing.spring({ damping: 200 }),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        translate: interpolate(
          frame,
          [0, 0.55 * fps],
          ["0px 28px", "0px 0px"],
          {
            easing: Easing.spring({ damping: 200 }),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        ),
        scale: interpolate(frame, [0, 0.55 * fps], [0.97, 1], {
          easing: Easing.spring({ damping: 200 }),
          output: "perceptual-scale",
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      }}
    >
      <div
        style={{
          height: 58,
          padding: "0 28px",
          backgroundColor: "#131D33",
          borderBottom: "1px solid rgba(148, 163, 184, 0.14)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <div style={{ display: "flex", gap: 10 }}>
            <span
              style={{
                width: 14,
                height: 14,
                borderRadius: 999,
                backgroundColor: "#EF4444",
              }}
            />
            <span
              style={{
                width: 14,
                height: 14,
                borderRadius: 999,
                backgroundColor: "#F59E0B",
              }}
            />
            <span
              style={{
                width: 14,
                height: 14,
                borderRadius: 999,
                backgroundColor: "#22C55E",
              }}
            />
          </div>

          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "8px 18px",
              borderRadius: 10,
              backgroundColor: "#0B1120",
              border: "1px solid rgba(56, 189, 248, 0.25)",
              fontFamily: monoFont,
              fontSize: 20,
              fontWeight: 500,
              color: "#F8FAFC",
            }}
          >
            <span style={{ color: "#38BDF8", fontWeight: 700 }}>TS</span>
            {fileName}
          </div>
        </div>

        <div
          style={{
            fontFamily: monoFont,
            fontSize: 17,
            fontWeight: 500,
            color: "#94A3B8",
          }}
        >
          No standalone: true · No OnPush boilerplate · Zoneless Default
        </div>
      </div>

      <CodeEditorBody />
    </Interactive.Div>
  );
};

const CodeWalkthroughSceneInner: React.FC<CodeWalkthroughProps> = ({
  eyebrow,
  headerTitle,
  fileName,
  calloutEyebrow,
  calloutTitle,
  calloutBody,
}) => {
  return (
    <>
      <Backdrop glowPosition="top-right" />
      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: "70px 104px 84px 104px",
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <Interactive.Div
              name="Walkthrough eyebrow"
              style={{
                fontFamily: monoFont,
                fontSize: 19,
                fontWeight: 700,
                letterSpacing: "0.1em",
                color: "#38BDF8",
              }}
            >
              {eyebrow}
            </Interactive.Div>
            <Interactive.Div
              name="Walkthrough heading"
              style={{
                fontFamily: sansFont,
                fontSize: 44,
                fontWeight: 800,
                letterSpacing: "-0.025em",
                color: "#F8FAFC",
              }}
            >
              {headerTitle}
            </Interactive.Div>
          </div>
          <StagePill />
        </div>

        <EditorWindowShell fileName={fileName} />
      </div>

      <KeyLineCallout
        eyebrow={calloutEyebrow}
        title={calloutTitle}
        body={calloutBody}
      />
    </>
  );
};

export const CodeWalkthroughScene = Interactive.create({
  Component: CodeWalkthroughSceneInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    eyebrow: {
      type: "string",
      default: "PART 4 · ANGULAR v22+ IN CODE",
      description: "Section eyebrow",
    },
    headerTitle: {
      type: "string",
      default: "Minimal Reactive Component",
      description: "Scene heading",
    },
    fileName: {
      type: "string",
      default: "counter.component.ts",
      description: "Editor tab filename",
    },
    calloutEyebrow: {
      type: "string",
      default: "LINE 8 · DIRECT NOTIFICATION",
      description: "Callout eyebrow",
    },
    calloutTitle: {
      type: "string",
      default: "Signals replace Zone.js guesswork",
      description: "Callout title",
    },
    calloutBody: {
      type: "string",
      default:
        "When count() updates, Angular marks only this dependent view dirty — skipping the rest of the component tree.",
      description: "Callout description",
    },
  },
});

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

type L2ScaffoldProps = {
  readonly eyebrow: string;
  readonly heading: string;
};

type FolderRow = {
  readonly text: string;
  readonly note: string;
  readonly accent?: string;
};

const GENERATED_TREE: readonly FolderRow[] = [
  { text: "my-v22-app/", note: "Workspace root", accent: "#38BDF8" },
  { text: "├── public/", note: 'Static assets served at "/"' },
  { text: "├── src/", note: "Application source code" },
  { text: "│   ├── app/app.ts", note: "Root component (suffix-free!)", accent: "#38BDF8" },
  { text: "│   ├── app/app.html & app.css", note: "Template + scoped styles" },
  { text: "│   ├── app/app.spec.ts", note: "Vitest unit test" },
  { text: "│   ├── app/app.config.ts", note: "Global providers (router, SSR)" },
  { text: "│   ├── app/app.routes.ts", note: "Application route table" },
  { text: "│   ├── index.html & main.ts", note: "HTML shell + TS boot entry" },
  { text: "│   └── styles.css", note: "Global stylesheets" },
  { text: "├── angular.json & package.json", note: "CLI config, scripts & deps" },
  { text: "└── tsconfig.{,app.,spec.}json", note: "TS 6 compiler + Vitest types" },
];

const TerminalAndTree: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cmd1 = "npm install -g @angular/cli";
  const cmd2 = "ng new my-v22-app";

  const cmd1Count = Math.floor(
    interpolate(frame, [0.4 * fps, 1.8 * fps], [0, cmd1.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  const cmd2Count = Math.floor(
    interpolate(frame, [2.2 * fps, 3.3 * fps], [0, cmd2.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  const scaffoldDone = frame >= 3.7 * fps;
  const styleTipReveal = interpolate(frame, [8.4 * fps, 9.1 * fps], [0, 1], {
    easing: Easing.spring({ damping: 200 }),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cursorBlink = Math.floor(frame / 10) % 2 === 0 ? 1 : 0.15;

  return (
    <div style={{ display: "flex", gap: 28, flex: 1, minHeight: 0 }}>
      {/* Left: Live Terminal + Style Guide Callout */}
      <div
        style={{
          flex: 0.92,
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        <Interactive.Div
          name="CLI Terminal"
          style={{
            flex: 1,
            borderRadius: 20,
            overflow: "hidden",
            backgroundColor: "#0B1120",
            border: "1.5px solid rgba(56, 189, 248, 0.3)",
            boxShadow: "0 24px 64px rgba(2, 6, 23, 0.65)",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              height: 46,
              padding: "0 20px",
              backgroundColor: "#131C31",
              borderBottom: "1px solid rgba(148, 163, 184, 0.14)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontFamily: monoFont,
              fontSize: 15,
              color: "#94A3B8",
            }}
          >
            <span>TERMINAL · bash</span>
            <span style={{ color: "#38BDF8", fontWeight: 600 }}>
              Node 22+ · TS 6+
            </span>
          </div>

          <div
            style={{
              padding: "22px 24px",
              fontFamily: monoFont,
              fontSize: 21,
              lineHeight: 1.72,
              color: "#E2E8F0",
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <div>
              <span style={{ color: "#34D399" }}>$ </span>
              <span>{cmd1.slice(0, cmd1Count)}</span>
              {frame >= 0.35 * fps && frame < 2.1 * fps ? (
                <span
                  style={{
                    display: "inline-block",
                    width: 10,
                    height: 22,
                    backgroundColor: "#38BDF8",
                    marginLeft: 3,
                    verticalAlign: "middle",
                    opacity: cursorBlink,
                  }}
                />
              ) : null}
            </div>

            {frame >= 2.1 * fps ? (
              <div>
                <span style={{ color: "#34D399" }}>$ </span>
                <span style={{ color: "#38BDF8", fontWeight: 700 }}>
                  {cmd2.slice(0, cmd2Count)}
                </span>
                {frame < 3.65 * fps ? (
                  <span
                    style={{
                      display: "inline-block",
                      width: 10,
                      height: 22,
                      backgroundColor: "#38BDF8",
                      marginLeft: 3,
                      verticalAlign: "middle",
                      opacity: cursorBlink,
                    }}
                  />
                ) : null}
              </div>
            ) : null}

            {scaffoldDone ? (
              <div
                style={{
                  marginTop: 8,
                  padding: "14px 18px",
                  borderRadius: 12,
                  backgroundColor: "rgba(52, 211, 153, 0.1)",
                  border: "1px solid rgba(52, 211, 153, 0.35)",
                  fontSize: 18,
                  lineHeight: 1.6,
                  color: "#A7F3D0",
                }}
              >
                <div>✓ Generated lean Angular v22 workspace!</div>
                <div style={{ color: "#94A3B8" }}>
                  • Zero NgModule · Zero Zone.js · Zero Karma/Jasmine
                </div>
              </div>
            ) : null}
          </div>
        </Interactive.Div>

        {/* Style Guide Update Callout */}
        <Interactive.Div
          name="Style guide note"
          style={{
            borderRadius: 20,
            padding: "22px 26px",
            backgroundColor: "rgba(56, 189, 248, 0.1)",
            border: "1.5px solid rgba(56, 189, 248, 0.45)",
            opacity: styleTipReveal,
            translate: `0px ${(1 - styleTipReveal) * 20}px`,
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <div
            style={{
              fontFamily: monoFont,
              fontSize: 16,
              fontWeight: 700,
              color: "#38BDF8",
              letterSpacing: "0.06em",
            }}
          >
            STYLE GUIDE UPDATE (v20+) · SUFFIX-FREE NAMES
          </div>
          <div
            style={{
              fontFamily: sansFont,
              fontSize: 20,
              lineHeight: 1.42,
              color: "#F8FAFC",
            }}
          >
            New CLI generates <code style={{ color: "#7DD3FC" }}>app.ts</code>{" "}
            &amp; class <code style={{ color: "#7DD3FC" }}>App</code> instead of{" "}
            <code style={{ color: "#94A3B8" }}>app.component.ts</code> /{" "}
            <code style={{ color: "#94A3B8" }}>AppComponent</code>. Both work
            identically—recognize both!
          </div>
        </Interactive.Div>
      </div>

      {/* Right: Generated Folder Tree */}
      <Interactive.Div
        name="Generated folder tree"
        style={{
          flex: 1.15,
          borderRadius: 20,
          padding: "22px 28px",
          backgroundColor: "#0B1120",
          border: "1.5px solid rgba(148, 163, 184, 0.22)",
          boxShadow: "0 24px 64px rgba(2, 6, 23, 0.65)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            fontFamily: monoFont,
            fontSize: 15,
            fontWeight: 700,
            letterSpacing: "0.08em",
            color: "#94A3B8",
            paddingBottom: 10,
            borderBottom: "1px solid rgba(148, 163, 184, 0.14)",
          }}
        >
          GENERATED WORKSPACE TREE
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 6,
            marginTop: 10,
            flex: 1,
            justifyContent: "center",
          }}
        >
          {GENERATED_TREE.map((row, idx) => {
            const p = interpolate(
              frame,
              [(3.8 + idx * 0.28) * fps, (4.2 + idx * 0.28) * fps],
              [0, 1],
              {
                easing: Easing.spring({ damping: 200 }),
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              },
            );
            return (
              <div
                key={row.text}
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  justifyContent: "space-between",
                  gap: 16,
                  opacity: p,
                  translate: `${(1 - p) * 16}px 0px`,
                  padding: "3px 8px",
                  borderRadius: 8,
                  backgroundColor:
                    row.accent && idx === 3
                      ? "rgba(56, 189, 248, 0.1)"
                      : "transparent",
                }}
              >
                <span
                  style={{
                    fontFamily: monoFont,
                    fontSize: 19,
                    fontWeight: row.accent ? 700 : 500,
                    color: row.accent ?? "#E2E8F0",
                    whiteSpace: "pre",
                  }}
                >
                  {row.text}
                </span>
                <span
                  style={{
                    fontFamily: sansFont,
                    fontSize: 17,
                    color: "#94A3B8",
                    textAlign: "right",
                  }}
                >
                  {row.note}
                </span>
              </div>
            );
          })}
        </div>
      </Interactive.Div>
    </div>
  );
};

const L2ScaffoldTerminalSceneInner: React.FC<L2ScaffoldProps> = ({
  eyebrow,
  heading,
}) => {
  return (
    <>
      <Backdrop glowPosition="top-right" />
      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: "56px 86px 46px 86px",
          display: "flex",
          flexDirection: "column",
          gap: 22,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <Interactive.Div
            name="Scaffold eyebrow"
            style={{
              fontFamily: monoFont,
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: "#38BDF8",
            }}
          >
            {eyebrow}
          </Interactive.Div>
          <Interactive.Div
            name="Scaffold heading"
            style={{
              fontFamily: sansFont,
              fontSize: 44,
              fontWeight: 800,
              letterSpacing: "-0.025em",
              color: "#F8FAFC",
            }}
          >
            {heading}
          </Interactive.Div>
        </div>

        <TerminalAndTree />

        <InstructorCaptionBar
          cues={[
            {
              fromSec: 0,
              text: "First, make sure you have Node 22+ installed. Let's install the Angular CLI and run ng new my-v22-app in our terminal.",
            },
            {
              fromSec: 3.9,
              text: "Look how lean this generated tree is—no NgModule, no Zone.js, and no Karma. Everything has one clear job.",
            },
            {
              fromSec: 8.3,
              text: "Quick heads-up: since v20+, Angular drops .component suffixes by default (app.ts), though legacy app.component.ts still works too!",
            },
          ]}
        />
      </div>
    </>
  );
};

export const L2ScaffoldTerminalScene = Interactive.create({
  Component: L2ScaffoldTerminalSceneInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    eyebrow: {
      type: "string",
      default: "PART 1 · SCAFFOLDING & RUNTIME BASELINE",
      description: "Eyebrow",
    },
    heading: {
      type: "string",
      default: "Creating a Fresh Angular v22 Workspace (ng new)",
      description: "Heading",
    },
  },
});

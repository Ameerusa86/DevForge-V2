import React from "react";
import {
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Backdrop } from "../../components/Backdrop";
import {
  type CodeLineSpec,
  IdeWindowFrame,
  InstructorCaptionBar,
  TypedCodeView,
} from "../../components/InstructorChrome";
import { monoFont, sansFont } from "../../fonts";

type L2IndexAndMainProps = {
  readonly eyebrow: string;
  readonly heading: string;
};

const INDEX_HTML_LINES: readonly CodeLineSpec[] = [
  { lineNumber: 1, tokens: [{ text: "<!doctype html>", color: "#94A3B8" }] },
  {
    lineNumber: 2,
    tokens: [
      { text: "<html ", color: "#38BDF8" },
      { text: 'lang="en"', color: "#7DD3FC" },
      { text: ">", color: "#38BDF8" },
    ],
  },
  { lineNumber: 3, tokens: [{ text: "  <head>", color: "#38BDF8" }] },
  {
    lineNumber: 4,
    tokens: [
      { text: "    <meta ", color: "#38BDF8" },
      { text: 'charset="utf-8" ', color: "#7DD3FC" },
      { text: "/>", color: "#38BDF8" },
    ],
  },
  {
    lineNumber: 5,
    tokens: [
      { text: "    <title>", color: "#38BDF8" },
      { text: "MyV22App", color: "#F8FAFC" },
      { text: "</title>", color: "#38BDF8" },
    ],
  },
  {
    lineNumber: 6,
    tokens: [
      { text: "    <base ", color: "#38BDF8" },
      { text: 'href="/" ', color: "#FBBF24" },
      { text: "/>", color: "#38BDF8" },
    ],
  },
  {
    lineNumber: 7,
    tokens: [
      { text: '    <link rel="icon" href="', color: "#94A3B8" },
      { text: "favicon.ico", color: "#7DD3FC" },
      { text: '" />', color: "#94A3B8" },
    ],
  },
  { lineNumber: 8, tokens: [{ text: "  </head>", color: "#38BDF8" }] },
  { lineNumber: 9, tokens: [{ text: "  <body>", color: "#38BDF8" }] },
  {
    lineNumber: 10,
    tokens: [
      {
        text: "    <!-- Angular mounts your root App right here -->",
        color: "#64748B",
      },
    ],
  },
  {
    lineNumber: 11,
    highlight: true,
    tag: "SPA Mount Target",
    tokens: [
      { text: "    <app-root></app-root>", color: "#38BDF8" },
    ],
  },
  { lineNumber: 12, tokens: [{ text: "  </body>", color: "#38BDF8" }] },
  { lineNumber: 13, tokens: [{ text: "</html>", color: "#38BDF8" }] },
];

const MAIN_TS_LINES: readonly CodeLineSpec[] = [
  {
    lineNumber: 1,
    tokens: [
      { text: "import ", color: "#C084FC" },
      { text: "{ bootstrapApplication } ", color: "#F8FAFC" },
      { text: "from ", color: "#C084FC" },
      { text: "'@angular/platform-browser'", color: "#7DD3FC" },
      { text: ";", color: "#94A3B8" },
    ],
  },
  {
    lineNumber: 2,
    tokens: [
      { text: "import ", color: "#C084FC" },
      { text: "{ appConfig } ", color: "#F8FAFC" },
      { text: "from ", color: "#C084FC" },
      { text: "'./app/app.config'", color: "#7DD3FC" },
      { text: ";", color: "#94A3B8" },
    ],
  },
  {
    lineNumber: 3,
    tokens: [
      { text: "import ", color: "#C084FC" },
      { text: "{ App } ", color: "#F8FAFC" },
      { text: "from ", color: "#C084FC" },
      { text: "'./app/app'", color: "#7DD3FC" },
      { text: ";", color: "#94A3B8" },
    ],
  },
  { lineNumber: 4, tokens: [{ text: "", color: "#94A3B8" }] },
  {
    lineNumber: 5,
    highlight: true,
    tag: "Root Component + Global Config",
    tokens: [
      { text: "bootstrapApplication", color: "#38BDF8" },
      { text: "(", color: "#94A3B8" },
      { text: "App", color: "#FBBF24" },
      { text: ", ", color: "#94A3B8" },
      { text: "appConfig", color: "#34D399" },
      { text: ")", color: "#94A3B8" },
    ],
  },
  {
    lineNumber: 6,
    tokens: [
      { text: "  .catch((err) => ", color: "#94A3B8" },
      { text: "console.error", color: "#E2E8F0" },
      { text: "(err));", color: "#94A3B8" },
    ],
  },
];

const LiveStep1And2Ide: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const onMainTs = frame >= 7.0 * fps;

  const mainCalloutProgress = interpolate(
    frame,
    [10.2 * fps, 10.9 * fps],
    [0, 1],
    {
      easing: Easing.spring({ damping: 200 }),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  return (
    <IdeWindowFrame
      tabs={[
        { label: "index.html", active: !onMainTs },
        { label: "main.ts", active: onMainTs },
      ]}
      breadcrumb={onMainTs ? "src > main.ts" : "src > index.html"}
      activeSidebarPath={onMainTs ? "src/main.ts" : "src/index.html"}
    >
      {!onMainTs ? (
        <TypedCodeView
          lines={INDEX_HTML_LINES}
          startSec={0.25}
          endSec={3.4}
          spotlightSec={3.9}
          fontSize={23}
          lineHeight={1.52}
        />
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            flex: 1,
            paddingBottom: 26,
          }}
        >
          <TypedCodeView
            lines={MAIN_TS_LINES}
            startSec={7.15}
            endSec={9.8}
            spotlightSec={10.1}
            fontSize={25}
            lineHeight={1.72}
          />

          {/* 2-Argument Explanation Cards */}
          <div
            style={{
              display: "flex",
              gap: 20,
              padding: "0 32px",
              opacity: mainCalloutProgress,
              translate: `0px ${(1 - mainCalloutProgress) * 18}px`,
            }}
          >
            <div
              style={{
                flex: 1,
                padding: "18px 22px",
                borderRadius: 14,
                backgroundColor: "rgba(251, 191, 36, 0.1)",
                border: "1.5px solid rgba(251, 191, 36, 0.42)",
              }}
            >
              <div
                style={{
                  fontFamily: monoFont,
                  fontSize: 17,
                  fontWeight: 700,
                  color: "#FBBF24",
                  marginBottom: 6,
                }}
              >
                ARG 1 · App
              </div>
              <div
                style={{
                  fontFamily: sansFont,
                  fontSize: 19,
                  color: "#E2E8F0",
                  lineHeight: 1.4,
                }}
              >
                Which standalone root component starts the UI tree.
              </div>
            </div>

            <div
              style={{
                flex: 1,
                padding: "18px 22px",
                borderRadius: 14,
                backgroundColor: "rgba(52, 211, 153, 0.1)",
                border: "1.5px solid rgba(52, 211, 153, 0.42)",
              }}
            >
              <div
                style={{
                  fontFamily: monoFont,
                  fontSize: 17,
                  fontWeight: 700,
                  color: "#34D399",
                  marginBottom: 6,
                }}
              >
                ARG 2 · appConfig
              </div>
              <div
                style={{
                  fontFamily: sansFont,
                  fontSize: 19,
                  color: "#E2E8F0",
                  lineHeight: 1.4,
                }}
              >
                Which global providers &amp; configuration power the entire app.
              </div>
            </div>
          </div>
        </div>
      )}
    </IdeWindowFrame>
  );
};

const L2IndexAndMainSceneInner: React.FC<L2IndexAndMainProps> = ({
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
          padding: "52px 82px 44px 82px",
          display: "flex",
          flexDirection: "column",
          gap: 18,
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
            name="Steps 1-2 heading"
            style={{
              fontFamily: sansFont,
              fontSize: 40,
              fontWeight: 800,
              color: "#F8FAFC",
              letterSpacing: "-0.025em",
            }}
          >
            {heading}
          </Interactive.Div>
          <Interactive.Div
            name="Steps 1-2 eyebrow"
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

        <LiveStep1And2Ide />

        <InstructorCaptionBar
          cues={[
            {
              fromSec: 0,
              text: "Let's click src/index.html first. Notice Angular is an SPA—everything starts from this one HTML shell with <base href='/' />.",
            },
            {
              fromSec: 3.8,
              text: "Right here on line 11 is <app-root></app-root>. That custom tag is where Angular will mount our entire application!",
            },
            {
              fromSec: 7.0,
              text: "Now I'm opening src/main.ts—our ignition switch. Notice it's just 6 lines calling bootstrapApplication(App, appConfig)!",
            },
            {
              fromSec: 10.2,
              text: "We pass two things: App (the root UI component) and appConfig (our global providers). No AppModule anywhere!",
            },
          ]}
        />
      </div>
    </>
  );
};

export const L2IndexAndMainScene = Interactive.create({
  Component: L2IndexAndMainSceneInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    eyebrow: {
      type: "string",
      default: "BOOT CHAIN · STEPS 1 & 2",
      description: "Eyebrow",
    },
    heading: {
      type: "string",
      default: "src/index.html (Host Shell)  →  src/main.ts (Ignition Switch)",
      description: "Heading",
    },
  },
});

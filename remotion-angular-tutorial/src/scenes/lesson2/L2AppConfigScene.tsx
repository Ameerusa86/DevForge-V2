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

type L2AppConfigProps = {
  readonly eyebrow: string;
  readonly heading: string;
};

const APP_CONFIG_LINES: readonly CodeLineSpec[] = [
  {
    lineNumber: 1,
    tokens: [
      { text: "import ", color: "#C084FC" },
      { text: "{ ApplicationConfig } ", color: "#F8FAFC" },
      { text: "from ", color: "#C084FC" },
      { text: "'@angular/core'", color: "#7DD3FC" },
      { text: ";", color: "#94A3B8" },
    ],
  },
  {
    lineNumber: 2,
    tokens: [
      { text: "import ", color: "#C084FC" },
      { text: "{ provideRouter } ", color: "#F8FAFC" },
      { text: "from ", color: "#C084FC" },
      { text: "'@angular/router'", color: "#7DD3FC" },
      { text: ";", color: "#94A3B8" },
    ],
  },
  {
    lineNumber: 3,
    tokens: [
      { text: "import ", color: "#C084FC" },
      { text: "{ routes } ", color: "#F8FAFC" },
      { text: "from ", color: "#C084FC" },
      { text: "'./app.routes'", color: "#7DD3FC" },
      { text: ";", color: "#94A3B8" },
    ],
  },
  { lineNumber: 4, tokens: [{ text: "", color: "#94A3B8" }] },
  {
    lineNumber: 5,
    tokens: [
      { text: "export const ", color: "#C084FC" },
      { text: "appConfig", color: "#F8FAFC" },
      { text: ": ", color: "#94A3B8" },
      { text: "ApplicationConfig", color: "#38BDF8" },
      { text: " = {", color: "#94A3B8" },
    ],
  },
  {
    lineNumber: 6,
    tokens: [{ text: "  providers: [", color: "#E2E8F0" }],
  },
  {
    lineNumber: 7,
    highlight: true,
    tag: "Root DI Providers",
    tokens: [
      { text: "    provideRouter", color: "#38BDF8" },
      { text: "(routes),", color: "#94A3B8" },
    ],
  },
  { lineNumber: 8, tokens: [{ text: "  ],", color: "#E2E8F0" }] },
  { lineNumber: 9, tokens: [{ text: "};", color: "#94A3B8" }] },
];

const BuiltInDefaultsCards: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const card1 = interpolate(frame, [4.0 * fps, 4.7 * fps], [0, 1], {
    easing: Easing.spring({ damping: 200 }),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const card2 = interpolate(frame, [6.6 * fps, 7.3 * fps], [0, 1], {
    easing: Easing.spring({ damping: 200 }),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        display: "flex",
        gap: 20,
        padding: "0 28px 24px 28px",
      }}
    >
      <div
        style={{
          flex: 1,
          padding: "20px 24px",
          borderRadius: 16,
          backgroundColor: "rgba(56, 189, 248, 0.1)",
          border: "1.5px solid rgba(56, 189, 248, 0.4)",
          opacity: card1,
          translate: `0px ${(1 - card1) * 20}px`,
        }}
      >
        <div
          style={{
            fontFamily: monoFont,
            fontSize: 16,
            fontWeight: 700,
            color: "#38BDF8",
            marginBottom: 8,
          }}
        >
          BUILT-IN #1 · NO provideZonelessChangeDetection()
        </div>
        <div
          style={{
            fontFamily: sansFont,
            fontSize: 19,
            color: "#E2E8F0",
            lineHeight: 1.44,
          }}
        >
          Zoneless change detection is active automatically out of the box in
          Angular v22.
        </div>
      </div>

      <div
        style={{
          flex: 1,
          padding: "20px 24px",
          borderRadius: 16,
          backgroundColor: "rgba(52, 211, 153, 0.1)",
          border: "1.5px solid rgba(52, 211, 153, 0.4)",
          opacity: card2,
          translate: `0px ${(1 - card2) * 20}px`,
        }}
      >
        <div
          style={{
            fontFamily: monoFont,
            fontSize: 16,
            fontWeight: 700,
            color: "#34D399",
            marginBottom: 8,
          }}
        >
          BUILT-IN #2 · NO BASIC provideHttpClient()
        </div>
        <div
          style={{
            fontFamily: sansFont,
            fontSize: 19,
            color: "#E2E8F0",
            lineHeight: 1.44,
          }}
        >
          Fetch-backed <code>HttpClient</code> is already in root—only call it
          when configuring features like <code>withInterceptors(...)</code>.
        </div>
      </div>
    </div>
  );
};

const L2AppConfigSceneInner: React.FC<L2AppConfigProps> = ({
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
            name="Step 3 heading"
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
            name="Step 3 eyebrow"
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

        <IdeWindowFrame
          tabs={[
            { label: "main.ts" },
            { label: "app.config.ts", active: true },
          ]}
          breadcrumb="src > app > app.config.ts"
          activeSidebarPath="src/app/app.config.ts"
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              flex: 1,
            }}
          >
            <TypedCodeView
              lines={APP_CONFIG_LINES}
              startSec={0.3}
              endSec={3.4}
              spotlightSec={3.7}
              fontSize={24}
              lineHeight={1.6}
            />
            <BuiltInDefaultsCards />
          </div>
        </IdeWindowFrame>

        <InstructorCaptionBar
          cues={[
            {
              fromSec: 0,
              text: "Step 3: let's inspect src/app/app.config.ts. This is where all root-level providers live—like provideRouter(routes) or SSR hydration.",
            },
            {
              fromSec: 4.0,
              text: "Notice what's intentionally MISSING: you don't need provideZonelessChangeDetection() anymore—zoneless is built in by default!",
            },
            {
              fromSec: 6.6,
              text: "And for basic HTTP calls, Fetch-backed HttpClient is already available in root—you only add provideHttpClient() for options like withInterceptors().",
            },
          ]}
        />
      </div>
    </>
  );
};

export const L2AppConfigScene = Interactive.create({
  Component: L2AppConfigSceneInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    eyebrow: {
      type: "string",
      default: "BOOT CHAIN · STEP 3",
      description: "Eyebrow",
    },
    heading: {
      type: "string",
      default: "src/app/app.config.ts — Clean Global Wiring",
      description: "Heading",
    },
  },
});

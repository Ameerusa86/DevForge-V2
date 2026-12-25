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

type L2RootComponentProps = {
  readonly eyebrow: string;
  readonly heading: string;
};

const APP_TS_LINES: readonly CodeLineSpec[] = [
  {
    lineNumber: 1,
    tokens: [
      { text: "import ", color: "#C084FC" },
      { text: "{ Component, signal } ", color: "#F8FAFC" },
      { text: "from ", color: "#C084FC" },
      { text: "'@angular/core'", color: "#7DD3FC" },
      { text: ";", color: "#94A3B8" },
    ],
  },
  {
    lineNumber: 2,
    tokens: [
      { text: "import ", color: "#C084FC" },
      { text: "{ RouterOutlet } ", color: "#F8FAFC" },
      { text: "from ", color: "#C084FC" },
      { text: "'@angular/router'", color: "#7DD3FC" },
      { text: ";", color: "#94A3B8" },
    ],
  },
  { lineNumber: 3, tokens: [{ text: "", color: "#94A3B8" }] },
  {
    lineNumber: 4,
    tokens: [
      { text: "@Component", color: "#38BDF8" },
      { text: "({", color: "#94A3B8" },
    ],
  },
  {
    lineNumber: 5,
    highlight: true,
    tag: "Matches index.html",
    tokens: [
      { text: "  selector", color: "#E2E8F0" },
      { text: ": ", color: "#94A3B8" },
      { text: "'app-root'", color: "#FBBF24" },
      { text: ",", color: "#94A3B8" },
    ],
  },
  {
    lineNumber: 6,
    highlight: true,
    tag: "Renders Routed Views",
    tokens: [
      { text: "  imports", color: "#E2E8F0" },
      { text: ": [", color: "#94A3B8" },
      { text: "RouterOutlet", color: "#34D399" },
      { text: "],", color: "#94A3B8" },
    ],
  },
  {
    lineNumber: 7,
    tokens: [
      { text: "  templateUrl", color: "#E2E8F0" },
      { text: ": ", color: "#94A3B8" },
      { text: "'./app.html'", color: "#7DD3FC" },
      { text: ",", color: "#94A3B8" },
    ],
  },
  {
    lineNumber: 8,
    tokens: [
      { text: "  styleUrl", color: "#E2E8F0" },
      { text: ": ", color: "#94A3B8" },
      { text: "'./app.css'", color: "#7DD3FC" },
      { text: ",", color: "#94A3B8" },
    ],
  },
  { lineNumber: 9, tokens: [{ text: "})", color: "#94A3B8" }] },
  {
    lineNumber: 10,
    tokens: [
      { text: "export class ", color: "#C084FC" },
      { text: "App ", color: "#F8FAFC" },
      { text: "{", color: "#94A3B8" },
    ],
  },
  {
    lineNumber: 11,
    tokens: [
      { text: "  protected readonly ", color: "#C084FC" },
      { text: "title = ", color: "#F8FAFC" },
      { text: "signal", color: "#38BDF8" },
      { text: "('my-v22-app');", color: "#7DD3FC" },
    ],
  },
  { lineNumber: 12, tokens: [{ text: "}", color: "#94A3B8" }] },
];

const ROUTES_TS_LINES: readonly CodeLineSpec[] = [
  {
    lineNumber: 1,
    tokens: [
      { text: "// src/app/app.routes.ts", color: "#64748B" },
    ],
  },
  {
    lineNumber: 2,
    tokens: [
      { text: "import ", color: "#C084FC" },
      { text: "{ Routes } ", color: "#F8FAFC" },
      { text: "from ", color: "#C084FC" },
      { text: "'@angular/router'", color: "#7DD3FC" },
      { text: ";", color: "#94A3B8" },
    ],
  },
  { lineNumber: 3, tokens: [{ text: "", color: "#94A3B8" }] },
  {
    lineNumber: 4,
    tokens: [
      { text: "export const ", color: "#C084FC" },
      { text: "routes", color: "#F8FAFC" },
      { text: ": ", color: "#94A3B8" },
      { text: "Routes", color: "#38BDF8" },
      { text: " = [];", color: "#94A3B8" },
    ],
  },
];

const RightSplitPane: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const browserMount = interpolate(frame, [9.2 * fps, 9.9 * fps], [0, 1], {
    easing: Easing.spring({ damping: 200 }),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        width: 520,
        borderLeft: "1px solid rgba(148, 163, 184, 0.16)",
        display: "flex",
        flexDirection: "column",
        flexShrink: 0,
      }}
    >
      {/* Top Split: app.routes.ts */}
      <div
        style={{
          borderBottom: "1px solid rgba(148, 163, 184, 0.16)",
          paddingBottom: 10,
        }}
      >
        <div
          style={{
            padding: "10px 20px",
            backgroundColor: "#10192D",
            fontFamily: monoFont,
            fontSize: 15,
            fontWeight: 600,
            color: "#7DD3FC",
          }}
        >
          app.routes.ts
        </div>
        <TypedCodeView
          lines={ROUTES_TS_LINES}
          startSec={6.0}
          endSec={8.2}
          fontSize={18}
          lineHeight={1.6}
        />
      </div>

      {/* Bottom Split: Live Browser Mount Preview */}
      <div
        style={{
          flex: 1,
          padding: "20px 22px",
          backgroundColor: "#0D1527",
          display: "flex",
          flexDirection: "column",
          gap: 14,
          opacity: browserMount,
          translate: `0px ${(1 - browserMount) * 18}px`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "8px 14px",
            borderRadius: 10,
            backgroundColor: "#131D33",
            fontFamily: monoFont,
            fontSize: 14,
            color: "#94A3B8",
          }}
        >
          <span>localhost:4200</span>
          <span style={{ color: "#34D399", fontWeight: 700 }}>MOUNTED</span>
        </div>

        <div
          style={{
            flex: 1,
            borderRadius: 14,
            padding: "20px 22px",
            backgroundColor: "rgba(56, 189, 248, 0.08)",
            border: "1.5px dashed rgba(56, 189, 248, 0.5)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              fontFamily: monoFont,
              fontSize: 15,
              color: "#FBBF24",
            }}
          >
            &lt;app-root&gt;
          </div>
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                fontFamily: sansFont,
                fontSize: 28,
                fontWeight: 800,
                color: "#F8FAFC",
              }}
            >
              Hello, my-v22-app
            </div>
            <div
              style={{
                marginTop: 8,
                display: "inline-block",
                padding: "5px 14px",
                borderRadius: 8,
                backgroundColor: "rgba(52, 211, 153, 0.14)",
                border: "1px solid rgba(52, 211, 153, 0.45)",
                fontFamily: monoFont,
                fontSize: 15,
                color: "#34D399",
              }}
            >
              &lt;router-outlet /&gt; active
            </div>
          </div>
          <div
            style={{
              fontFamily: monoFont,
              fontSize: 15,
              color: "#FBBF24",
              textAlign: "right",
            }}
          >
            &lt;/app-root&gt;
          </div>
        </div>
      </div>
    </div>
  );
};

const L2RootComponentSceneInner: React.FC<L2RootComponentProps> = ({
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
            name="Step 4 heading"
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
            name="Step 4 eyebrow"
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
            { label: "app.config.ts" },
            { label: "app.ts", active: true },
            { label: "app.routes.ts" },
          ]}
          breadcrumb="src > app > app.ts  |  app.routes.ts"
          activeSidebarPath="src/app/app.ts"
          secondarySidebarPath="src/app/app.routes.ts"
        >
          <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <TypedCodeView
                lines={APP_TS_LINES}
                startSec={0.3}
                endSec={5.0}
                spotlightSec={5.4}
                fontSize={21}
                lineHeight={1.58}
              />
            </div>
            <RightSplitPane />
          </div>
        </IdeWindowFrame>

        <InstructorCaptionBar
          cues={[
            {
              fromSec: 0,
              text: "Step 4: here's src/app/app.ts—our root component. Look at selector: 'app-root', which matches the mount tag in index.html.",
            },
            {
              fromSec: 5.4,
              text: "It imports RouterOutlet directly (standalone by default!), keeps title in a signal(), and links right to app.routes.ts on the right.",
            },
            {
              fromSec: 9.2,
              text: "Boom—Angular mounts App inside <app-root> and renders <router-outlet /> wherever your routed pages will appear!",
            },
          ]}
        />
      </div>
    </>
  );
};

export const L2RootComponentScene = Interactive.create({
  Component: L2RootComponentSceneInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    eyebrow: {
      type: "string",
      default: "BOOT CHAIN · STEP 4",
      description: "Eyebrow",
    },
    heading: {
      type: "string",
      default: "src/app/app.ts & app.routes.ts — Root Component + Navigation",
      description: "Heading",
    },
  },
});

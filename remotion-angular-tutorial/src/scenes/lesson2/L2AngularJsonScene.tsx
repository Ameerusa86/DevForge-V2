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

type L2AngularJsonProps = {
  readonly eyebrow: string;
  readonly heading: string;
};

const ANGULAR_JSON_LINES: readonly CodeLineSpec[] = [
  { lineNumber: 1, tokens: [{ text: '"architect": {', color: "#E2E8F0" }] },
  {
    lineNumber: 2,
    tokens: [{ text: '  "build": {', color: "#E2E8F0" }],
  },
  {
    lineNumber: 3,
    highlight: true,
    tag: "Unified Vite + esbuild",
    tokens: [
      { text: '    "builder": ', color: "#94A3B8" },
      { text: '"@angular/build:application"', color: "#38BDF8" },
      { text: ",", color: "#94A3B8" },
    ],
  },
  {
    lineNumber: 4,
    tokens: [
      { text: '    "options": { ', color: "#94A3B8" },
      { text: "/* No polyfills: [zone.js]! */", color: "#34D399" },
      { text: " }", color: "#94A3B8" },
    ],
  },
  { lineNumber: 5, tokens: [{ text: "  },", color: "#E2E8F0" }] },
  { lineNumber: 6, tokens: [{ text: '  "test": {', color: "#E2E8F0" }] },
  {
    lineNumber: 7,
    highlight: true,
    tag: "Modern Test Builder",
    tokens: [
      { text: '    "builder": ', color: "#94A3B8" },
      { text: '"@angular/build:unit-test"', color: "#38BDF8" },
      { text: ",", color: "#94A3B8" },
    ],
  },
  { lineNumber: 8, tokens: [{ text: '    "options": {', color: "#94A3B8" }] },
  {
    lineNumber: 9,
    tokens: [
      { text: '      "tsConfig": ', color: "#94A3B8" },
      { text: '"tsconfig.spec.json"', color: "#7DD3FC" },
      { text: ",", color: "#94A3B8" },
    ],
  },
  {
    lineNumber: 10,
    highlight: true,
    tag: "Replaces Karma/Jasmine",
    tokens: [
      { text: '      "runner": ', color: "#94A3B8" },
      { text: '"vitest"', color: "#34D399" },
      { text: ",", color: "#94A3B8" },
    ],
  },
  {
    lineNumber: 11,
    tokens: [
      { text: '      "buildTarget": ', color: "#94A3B8" },
      { text: '"my-v22-app:build:development"', color: "#7DD3FC" },
    ],
  },
  { lineNumber: 12, tokens: [{ text: "    }", color: "#94A3B8" }] },
  { lineNumber: 13, tokens: [{ text: "  }", color: "#E2E8F0" }] },
  { lineNumber: 14, tokens: [{ text: "}", color: "#E2E8F0" }] },
];

const AngularJsonHighlights: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const p1 = interpolate(frame, [4.6 * fps, 5.3 * fps], [0, 1], {
    easing: Easing.spring({ damping: 200 }),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const p2 = interpolate(frame, [7.2 * fps, 7.9 * fps], [0, 1], {
    easing: Easing.spring({ damping: 200 }),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        width: 470,
        borderLeft: "1px solid rgba(148, 163, 184, 0.16)",
        padding: "24px 26px",
        backgroundColor: "#0D1527",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 22,
        flexShrink: 0,
      }}
    >
      <div
        style={{
          padding: "22px 24px",
          borderRadius: 16,
          backgroundColor: "rgba(56, 189, 248, 0.1)",
          border: "1.5px solid rgba(56, 189, 248, 0.42)",
          opacity: p1,
          translate: `0px ${(1 - p1) * 20}px`,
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
          1 · @angular/build:application
        </div>
        <div
          style={{
            fontFamily: sansFont,
            fontSize: 19,
            color: "#E2E8F0",
            lineHeight: 1.46,
          }}
        >
          Unified <strong>Vite + esbuild</strong> pipeline for instant cold
          starts &amp; HMR (replacing Webpack), with{" "}
          <strong>no zone.js polyfill</strong>.
        </div>
      </div>

      <div
        style={{
          padding: "22px 24px",
          borderRadius: 16,
          backgroundColor: "rgba(52, 211, 153, 0.1)",
          border: "1.5px solid rgba(52, 211, 153, 0.42)",
          opacity: p2,
          translate: `0px ${(1 - p2) * 20}px`,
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
          2 · @angular/build:unit-test
        </div>
        <div
          style={{
            fontFamily: sansFont,
            fontSize: 19,
            color: "#E2E8F0",
            lineHeight: 1.46,
          }}
        >
          Runs unit tests with <strong>Vitest</strong> out of the box—fast,
          modern testing instead of legacy Karma &amp; Jasmine.
        </div>
      </div>
    </div>
  );
};

const L2AngularJsonSceneInner: React.FC<L2AngularJsonProps> = ({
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
            name="angular.json heading"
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
            name="angular.json eyebrow"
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
          tabs={[{ label: "angular.json", active: true }]}
          breadcrumb="my-v22-app > angular.json"
          activeSidebarPath="angular.json"
        >
          <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <TypedCodeView
                lines={ANGULAR_JSON_LINES}
                startSec={0.25}
                endSec={4.2}
                spotlightSec={4.5}
                fontSize={19}
                lineHeight={1.5}
              />
            </div>
            <AngularJsonHighlights />
          </div>
        </IdeWindowFrame>

        <InstructorCaptionBar
          cues={[
            {
              fromSec: 0,
              text: "Let's open angular.json in our Explorer—there are two huge modern defaults every Angular v22 engineer should recognize right away.",
            },
            {
              fromSec: 4.5,
              text: "First: @angular/build:application runs Vite + esbuild for blazing-fast HMR—and look, zero polyfills: ['zone.js'] entry!",
            },
            {
              fromSec: 7.2,
              text: "Second: @angular/build:unit-test wires runner: 'vitest' with tsconfig.spec.json—no Karma browser launcher required!",
            },
          ]}
        />
      </div>
    </>
  );
};

export const L2AngularJsonScene = Interactive.create({
  Component: L2AngularJsonSceneInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    eyebrow: {
      type: "string",
      default: "PART 3B · SPOTLIGHT ON angular.json",
      description: "Eyebrow",
    },
    heading: {
      type: "string",
      default: "Inside angular.json: Vite/esbuild + Vitest Defaults",
      description: "Heading",
    },
  },
});

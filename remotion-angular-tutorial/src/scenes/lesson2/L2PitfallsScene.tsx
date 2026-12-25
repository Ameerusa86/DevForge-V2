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

type L2PitfallsProps = {
  readonly eyebrow: string;
  readonly heading: string;
};

type PitfallCardSpec = {
  readonly num: string;
  readonly title: string;
  readonly legacyTrap: string;
  readonly modernRule: string;
  readonly delay: number;
};

const PITFALLS: readonly PitfallCardSpec[] = [
  {
    num: "PITFALL #1",
    title: "Searching for app.module.ts",
    legacyTrap:
      "Old courses edit @NgModule in app.module.ts and call platformBrowserDynamic().bootstrapModule(AppModule).",
    modernRule:
      "Angular v22 is 100% standalone-first. app.module.ts does not exist—boot directly via bootstrapApplication(App, appConfig).",
    delay: 0.4,
  },
  {
    num: "PITFALL #2",
    title: "Putting Images in src/assets/",
    legacyTrap:
      "Creating src/assets/logo.png without registering it in angular.json causes broken 404 errors in the browser.",
    modernRule:
      "Place static files in root public/! Any file at public/logo.png is automatically served right from /logo.png.",
    delay: 3.9,
  },
  {
    num: "PITFALL #3",
    title: "Karma Config & standalone: true",
    legacyTrap:
      "Looking for karma.conf.js / Jasmine specs, or manually adding standalone: true to every @Component decorator.",
    modernRule:
      "Vitest (@angular/build:unit-test) replaces Karma/Jasmine, and standalone: true is already the implicit default.",
    delay: 7.4,
  },
];

const PitfallsTrio: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div style={{ display: "flex", gap: 24, flex: 1 }}>
      {PITFALLS.map((item) => {
        const p = interpolate(
          frame,
          [item.delay * fps, (item.delay + 0.65) * fps],
          [0, 1],
          {
            easing: Easing.spring({ damping: 200 }),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        );

        return (
          <div
            key={item.num}
            style={{
              flex: 1,
              borderRadius: 22,
              padding: "28px 28px",
              backgroundColor: "rgba(15, 23, 42, 0.92)",
              border: "1.5px solid rgba(251, 191, 36, 0.4)",
              boxShadow: "0 24px 64px rgba(2, 6, 23, 0.65)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 18,
              opacity: p,
              translate: `0px ${(1 - p) * 30}px`,
              scale: `${0.95 + 0.05 * p}`,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <span
                style={{
                  alignSelf: "flex-start",
                  padding: "6px 14px",
                  borderRadius: 9,
                  backgroundColor: "rgba(251, 191, 36, 0.16)",
                  border: "1px solid rgba(251, 191, 36, 0.45)",
                  fontFamily: monoFont,
                  fontSize: 16,
                  fontWeight: 700,
                  color: "#FBBF24",
                }}
              >
                {item.num}
              </span>
              <div
                style={{
                  fontFamily: sansFont,
                  fontSize: 28,
                  fontWeight: 800,
                  color: "#F8FAFC",
                  lineHeight: 1.22,
                  letterSpacing: "-0.02em",
                }}
              >
                {item.title}
              </div>
            </div>

            {/* Legacy Trap box */}
            <div
              style={{
                padding: "16px 18px",
                borderRadius: 14,
                backgroundColor: "rgba(248, 113, 113, 0.1)",
                border: "1px solid rgba(248, 113, 113, 0.35)",
              }}
            >
              <div
                style={{
                  fontFamily: monoFont,
                  fontSize: 14,
                  fontWeight: 700,
                  color: "#F87171",
                  marginBottom: 6,
                }}
              >
                ✕ LEGACY TRAP
              </div>
              <div
                style={{
                  fontFamily: sansFont,
                  fontSize: 18,
                  color: "#E2E8F0",
                  lineHeight: 1.44,
                }}
              >
                {item.legacyTrap}
              </div>
            </div>

            {/* Modern v22 Fix box */}
            <div
              style={{
                padding: "16px 18px",
                borderRadius: 14,
                backgroundColor: "rgba(56, 189, 248, 0.1)",
                border: "1px solid rgba(56, 189, 248, 0.4)",
              }}
            >
              <div
                style={{
                  fontFamily: monoFont,
                  fontSize: 14,
                  fontWeight: 700,
                  color: "#38BDF8",
                  marginBottom: 6,
                }}
              >
                ✓ ANGULAR v22+ WAY
              </div>
              <div
                style={{
                  fontFamily: sansFont,
                  fontSize: 18,
                  color: "#F8FAFC",
                  lineHeight: 1.44,
                }}
              >
                {item.modernRule}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const L2PitfallsSceneInner: React.FC<L2PitfallsProps> = ({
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
          gap: 20,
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
            name="Pitfalls heading"
            style={{
              fontFamily: sansFont,
              fontSize: 42,
              fontWeight: 800,
              color: "#F8FAFC",
              letterSpacing: "-0.025em",
            }}
          >
            {heading}
          </Interactive.Div>
          <Interactive.Div
            name="Pitfalls eyebrow"
            style={{
              fontFamily: monoFont,
              fontSize: 17,
              fontWeight: 700,
              color: "#FBBF24",
              letterSpacing: "0.08em",
            }}
          >
            {eyebrow}
          </Interactive.Div>
        </div>

        <PitfallsTrio />

        <InstructorCaptionBar
          cues={[
            {
              fromSec: 0,
              text: "Before we wrap up, watch out for 3 traps I see students hit constantly! First: don't go hunting for app.module.ts—it's gone in standalone-first Angular.",
            },
            {
              fromSec: 3.9,
              text: "Second: put static images in root public/ so /logo.png just works—dropping files in an unregistered src/assets/ folder will 404!",
            },
            {
              fromSec: 7.4,
              text: "Third: skip karma.conf.js (we're on Vitest now) and stop typing standalone: true on every component—it's already the default!",
            },
          ]}
        />
      </div>
    </>
  );
};

export const L2PitfallsScene = Interactive.create({
  Component: L2PitfallsSceneInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    eyebrow: {
      type: "string",
      default: "PART 5 · LEGACY TRAPS TO AVOID",
      description: "Eyebrow",
    },
    heading: {
      type: "string",
      default: "3 Outdated Habits That Trip Up Angular Devs",
      description: "Heading",
    },
  },
});

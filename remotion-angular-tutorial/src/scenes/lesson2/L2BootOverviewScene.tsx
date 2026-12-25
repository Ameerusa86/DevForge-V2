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

type L2BootOverviewProps = {
  readonly eyebrow: string;
  readonly heading: string;
};

const BOOT_STEPS = [
  {
    step: "STEP 01",
    file: "src/index.html",
    role: "The Host Shell",
    detail: "Browser renders <app-root></app-root> & loads bundled main.js",
    delay: 0.4,
  },
  {
    step: "STEP 02",
    file: "src/main.ts",
    role: "The Ignition Switch",
    detail: "Calls bootstrapApplication(App, appConfig) to start Angular",
    delay: 2.1,
  },
  {
    step: "STEP 03",
    file: "src/app/app.config.ts",
    role: "Global Wiring",
    detail: "Registers root DI providers (router, interceptors, SSR hydration)",
    delay: 3.8,
  },
  {
    step: "STEP 04",
    file: "src/app/app.ts",
    role: "Root Component",
    detail: "Mounts App into <app-root> & renders <router-outlet />",
    delay: 5.5,
  },
];

const BootChainFlow: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
      }}
    >
      {BOOT_STEPS.map((item, idx) => {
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
        const arrowP = interpolate(
          frame,
          [(item.delay + 0.9) * fps, (item.delay + 1.45) * fps],
          [0, 1],
          {
            easing: Easing.spring({ damping: 200 }),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        );

        return (
          <React.Fragment key={item.step}>
            <div
              style={{
                flex: 1,
                height: 410,
                borderRadius: 24,
                padding: "30px 26px",
                backgroundColor: "rgba(15, 23, 42, 0.92)",
                border: "1.5px solid rgba(56, 189, 248, 0.42)",
                boxShadow:
                  "0 24px 60px rgba(2, 6, 23, 0.68), 0 0 32px rgba(56, 189, 248, 0.1)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                opacity: p,
                translate: `0px ${(1 - p) * 34}px`,
                scale: `${0.94 + 0.06 * p}`,
              }}
            >
              <div
                style={{
                  display: "inline-flex",
                  alignSelf: "flex-start",
                  padding: "7px 16px",
                  borderRadius: 10,
                  backgroundColor: "rgba(56, 189, 248, 0.16)",
                  border: "1px solid rgba(56, 189, 248, 0.45)",
                  fontFamily: monoFont,
                  fontSize: 18,
                  fontWeight: 700,
                  color: "#38BDF8",
                }}
              >
                {item.step}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div
                  style={{
                    fontFamily: monoFont,
                    fontSize: 23,
                    fontWeight: 700,
                    color: "#7DD3FC",
                  }}
                >
                  {item.file}
                </div>
                <div
                  style={{
                    fontFamily: sansFont,
                    fontSize: 28,
                    fontWeight: 800,
                    color: "#F8FAFC",
                    letterSpacing: "-0.02em",
                  }}
                >
                  {item.role}
                </div>
              </div>

              <div
                style={{
                  fontFamily: sansFont,
                  fontSize: 20,
                  lineHeight: 1.48,
                  color: "#CBD5E1",
                  paddingTop: 16,
                  borderTop: "1px solid rgba(148, 163, 184, 0.16)",
                }}
              >
                {item.detail}
              </div>
            </div>

            {idx < BOOT_STEPS.length - 1 ? (
              <div
                style={{
                  fontFamily: monoFont,
                  fontSize: 34,
                  fontWeight: 800,
                  color: "#38BDF8",
                  opacity: arrowP,
                  translate: `${(1 - arrowP) * -14}px 0px`,
                  flexShrink: 0,
                }}
              >
                →
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
    </div>
  );
};

const L2BootOverviewSceneInner: React.FC<L2BootOverviewProps> = ({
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
          padding: "64px 86px 46px 86px",
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Interactive.Div
            name="Boot overview eyebrow"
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
            name="Boot overview heading"
            style={{
              fontFamily: sansFont,
              fontSize: 48,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              color: "#F8FAFC",
            }}
          >
            {heading}
          </Interactive.Div>
        </div>

        <BootChainFlow />

        <InstructorCaptionBar
          cues={[
            {
              fromSec: 0,
              text: "Before we open the code, memorize this exact 4-step boot chain. Every time a user visits your app, Angular follows these 4 files in order.",
            },
            {
              fromSec: 4.0,
              text: "index.html hands off to main.ts, which loads app.config.ts and mounts App into <app-root>. Now let's open each file in our IDE!",
            },
          ]}
        />
      </div>
    </>
  );
};

export const L2BootOverviewScene = Interactive.create({
  Component: L2BootOverviewSceneInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    eyebrow: {
      type: "string",
      default: "PART 2 · THE 4-STEP BOOT CHAIN",
      description: "Eyebrow",
    },
    heading: {
      type: "string",
      default: "How Angular v22 Starts in the Browser",
      description: "Heading",
    },
  },
});

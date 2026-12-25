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

type L2CliCommandsProps = {
  readonly eyebrow: string;
  readonly heading: string;
};

type CliCommandItem = {
  readonly command: string;
  readonly shortForm: string;
  readonly description: string;
  readonly output: string;
  readonly delay: number;
};

const CLI_COMMANDS: readonly CliCommandItem[] = [
  {
    command: "ng serve",
    shortForm: "ng s",
    description:
      "Starts the Vite-powered local dev server with instant hot reload",
    output: "➜ Local: http://localhost:4200/  (ready in 312 ms)",
    delay: 0.4,
  },
  {
    command: "ng build",
    shortForm: "ng b",
    description:
      "Compiles and tree-shakes production bundles into dist/",
    output: "✓ Application bundle generation complete → dist/my-v22-app",
    delay: 3.1,
  },
  {
    command: "ng test",
    shortForm: "ng t",
    description: "Executes unit tests using Vitest",
    output: "✓ Test Files  1 passed (1)  |  Tests  2 passed  (vitest 180ms)",
    delay: 5.8,
  },
  {
    command: "ng generate component user-card",
    shortForm: "ng g c user-card",
    description:
      "Scaffolds a standalone v22 component (suffix-free files)",
    output: "CREATE src/app/user-card/user-card.{ts,html,css,spec.ts}",
    delay: 8.5,
  },
];

const LiveCliDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gridTemplateRows: "1fr 1fr",
        gap: 22,
        flex: 1,
      }}
    >
      {CLI_COMMANDS.map((item) => {
        const cardP = interpolate(
          frame,
          [item.delay * fps, (item.delay + 0.55) * fps],
          [0, 1],
          {
            easing: Easing.spring({ damping: 200 }),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        );
        const typedLen = Math.floor(
          interpolate(
            frame,
            [(item.delay + 0.25) * fps, (item.delay + 1.25) * fps],
            [0, item.command.length],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          ),
        );
        const outputP = interpolate(
          frame,
          [(item.delay + 1.4) * fps, (item.delay + 1.9) * fps],
          [0, 1],
          {
            easing: Easing.spring({ damping: 200 }),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        );

        const isActive =
          frame >= item.delay * fps && frame < (item.delay + 2.7) * fps;

        return (
          <div
            key={item.command}
            style={{
              borderRadius: 20,
              padding: "24px 28px",
              backgroundColor: "rgba(15, 23, 42, 0.92)",
              border: isActive
                ? "2px solid #38BDF8"
                : "1.5px solid rgba(148, 163, 184, 0.24)",
              boxShadow: isActive
                ? "0 20px 56px rgba(2, 6, 23, 0.7), 0 0 32px rgba(56, 189, 248, 0.16)"
                : "0 18px 46px rgba(2, 6, 23, 0.55)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 14,
              opacity: cardP,
              translate: `0px ${(1 - cardP) * 24}px`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <span
                style={{
                  fontFamily: monoFont,
                  fontSize: 22,
                  fontWeight: 700,
                  color: "#F8FAFC",
                }}
              >
                <span style={{ color: "#34D399" }}>$ </span>
                {item.command.slice(0, typedLen)}
              </span>
              <span
                style={{
                  padding: "5px 14px",
                  borderRadius: 999,
                  backgroundColor: "rgba(56, 189, 248, 0.16)",
                  border: "1px solid rgba(56, 189, 248, 0.4)",
                  fontFamily: monoFont,
                  fontSize: 16,
                  fontWeight: 700,
                  color: "#38BDF8",
                  whiteSpace: "nowrap",
                }}
              >
                {item.shortForm}
              </span>
            </div>

            <div
              style={{
                fontFamily: sansFont,
                fontSize: 20,
                color: "#CBD5E1",
                lineHeight: 1.4,
              }}
            >
              {item.description}
            </div>

            <div
              style={{
                padding: "12px 16px",
                borderRadius: 12,
                backgroundColor: "#0B1120",
                border: "1px solid rgba(52, 211, 153, 0.28)",
                fontFamily: monoFont,
                fontSize: 16,
                color: "#A7F3D0",
                opacity: outputP,
                translate: `0px ${(1 - outputP) * 10}px`,
              }}
            >
              {item.output}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const L2CliCommandsSceneInner: React.FC<L2CliCommandsProps> = ({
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
            name="CLI commands heading"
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
            name="CLI commands eyebrow"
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

        <LiveCliDemo />

        <InstructorCaptionBar
          cues={[
            {
              fromSec: 0,
              text: "Here are the 4 Angular CLI commands I run every single day. First, ng serve (or ng s) launches our Vite dev server on localhost:4200.",
            },
            {
              fromSec: 3.2,
              text: "When you're ready to ship, ng build (ng b) compiles and tree-shakes production bundles straight into dist/.",
            },
            {
              fromSec: 5.9,
              text: "Run ng test (ng t) to fire up Vitest—and use ng g c user-card to scaffold brand-new standalone v22 components in one second!",
            },
          ]}
        />
      </div>
    </>
  );
};

export const L2CliCommandsScene = Interactive.create({
  Component: L2CliCommandsSceneInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    eyebrow: {
      type: "string",
      default: "PART 4 · DAILY WORKFLOW",
      description: "Eyebrow",
    },
    heading: {
      type: "string",
      default: "Essential Angular CLI Commands & Short Forms",
      description: "Heading",
    },
  },
});

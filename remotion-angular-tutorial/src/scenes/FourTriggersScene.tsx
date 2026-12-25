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

type FourTriggersProps = {
  readonly eyebrow: string;
  readonly heading: string;
};

type TriggerItem = {
  readonly num: string;
  readonly title: string;
  readonly code: string;
  readonly desc: string;
  readonly primary?: boolean;
  readonly delay: number;
};

const TRIGGERS: readonly TriggerItem[] = [
  {
    num: "01",
    title: "Signal Read in Template Changes",
    code: "count.set(1)  |  count.update(n => n + 1)",
    desc: "Primary Angular v22 pattern — marks only views reading that Signal.",
    primary: true,
    delay: 0.45,
  },
  {
    num: "02",
    title: "Template Event Binding Fires",
    code: '(click)="add()"  |  (input)="onSearch($event)"',
    desc: "DOM events bound inside a component or child schedule an update.",
    delay: 1.55,
  },
  {
    num: "03",
    title: "Component input() Receives New Value",
    code: "title = input.required<string>()",
    desc: "When a parent passes a new input reference, the child view updates.",
    delay: 2.65,
  },
  {
    num: "04",
    title: "Explicit Marking or AsyncPipe",
    code: "cdr.markForCheck()  |  obs$ | async",
    desc: "Escape hatch for bridging RxJS streams or 3rd-party non-signal callbacks.",
    delay: 3.75,
  },
];

const TriggersGrid: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gridTemplateRows: "1fr 1fr",
        gap: 28,
        flex: 1,
      }}
    >
      {TRIGGERS.map((item) => {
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
              borderRadius: 24,
              padding: "32px 36px",
              backgroundColor: item.primary
                ? "rgba(15, 23, 42, 0.94)"
                : "rgba(15, 23, 42, 0.86)",
              border: item.primary
                ? "2px solid #38BDF8"
                : "1.5px solid rgba(148, 163, 184, 0.24)",
              boxShadow: item.primary
                ? "0 24px 64px rgba(2, 6, 23, 0.7), 0 0 38px rgba(56, 189, 248, 0.18)"
                : "0 20px 54px rgba(2, 6, 23, 0.55)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 16,
              opacity: p,
              translate: `0px ${(1 - p) * 28}px`,
              scale: `${0.95 + 0.05 * p}`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span
                style={{
                  fontFamily: monoFont,
                  fontSize: 22,
                  fontWeight: 700,
                  padding: "6px 16px",
                  borderRadius: 10,
                  backgroundColor: "rgba(56, 189, 248, 0.16)",
                  color: "#38BDF8",
                  border: "1px solid rgba(56, 189, 248, 0.35)",
                }}
              >
                TRIGGER {item.num}
              </span>
              {item.primary ? (
                <span
                  style={{
                    fontFamily: monoFont,
                    fontSize: 16,
                    fontWeight: 700,
                    padding: "6px 14px",
                    borderRadius: 999,
                    backgroundColor: "#38BDF8",
                    color: "#0F172A",
                  }}
                >
                  PRIMARY PATTERN
                </span>
              ) : null}
            </div>

            <div
              style={{
                fontFamily: sansFont,
                fontSize: 31,
                fontWeight: 700,
                color: "#F8FAFC",
                letterSpacing: "-0.02em",
              }}
            >
              {item.title}
            </div>

            <div
              style={{
                padding: "12px 18px",
                borderRadius: 12,
                backgroundColor: "#0B1120",
                border: "1px solid rgba(56, 189, 248, 0.22)",
                fontFamily: monoFont,
                fontSize: 20,
                color: "#7DD3FC",
              }}
            >
              {item.code}
            </div>

            <div
              style={{
                fontFamily: sansFont,
                fontSize: 21,
                color: "#CBD5E1",
                lineHeight: 1.4,
              }}
            >
              {item.desc}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const FourTriggersSceneInner: React.FC<FourTriggersProps> = ({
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
          padding: "76px 104px 88px 104px",
          display: "flex",
          flexDirection: "column",
          gap: 32,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <Interactive.Div
            name="Triggers eyebrow"
            style={{
              fontFamily: monoFont,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: "#38BDF8",
            }}
          >
            {eyebrow}
          </Interactive.Div>
          <Interactive.Div
            name="Triggers heading"
            style={{
              fontFamily: sansFont,
              fontSize: 52,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              color: "#F8FAFC",
            }}
          >
            {heading}
          </Interactive.Div>
        </div>

        <TriggersGrid />
      </div>
    </>
  );
};

export const FourTriggersScene = Interactive.create({
  Component: FourTriggersSceneInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    eyebrow: {
      type: "string",
      default: "PART 5 · EXPLICIT REACTIVITY",
      description: "Eyebrow",
    },
    heading: {
      type: "string",
      default: "The Only 4 Triggers That Update the UI in v22",
      description: "Heading",
    },
  },
});

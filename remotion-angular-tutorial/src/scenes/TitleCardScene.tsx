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

type TitleCardProps = {
  readonly badge: string;
  readonly titleLine1: string;
  readonly titleLine2: string;
  readonly subtitle: string;
  readonly formula: string;
};

const BadgePill: React.FC<{ readonly text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <Interactive.Div
      name="Lesson badge"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 14,
        padding: "12px 26px",
        borderRadius: 999,
        backgroundColor: "rgba(56, 189, 248, 0.12)",
        border: "1.5px solid rgba(56, 189, 248, 0.38)",
        fontFamily: monoFont,
        fontSize: 22,
        fontWeight: 600,
        letterSpacing: "0.1em",
        color: "#38BDF8",
        opacity: interpolate(frame, [0, 0.45 * fps], [0, 1], {
          easing: Easing.spring({ damping: 200 }),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        translate: interpolate(frame, [0, 0.55 * fps], ["0px 24px", "0px 0px"], {
          easing: Easing.spring({ damping: 200 }),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      }}
    >
      <span
        style={{
          width: 10,
          height: 10,
          borderRadius: 999,
          backgroundColor: "#38BDF8",
          boxShadow: "0 0 14px #38BDF8",
          display: "inline-block",
        }}
      />
      {text}
    </Interactive.Div>
  );
};

const HeroTitle: React.FC<{
  readonly line1: string;
  readonly line2: string;
}> = ({ line1, line2 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <Interactive.Div
      name="Lesson title"
      style={{
        fontFamily: sansFont,
        fontSize: 92,
        fontWeight: 800,
        lineHeight: 1.08,
        letterSpacing: "-0.035em",
        textAlign: "center",
        color: "#F8FAFC",
        maxWidth: 1520,
        opacity: interpolate(frame, [0.12 * fps, 0.65 * fps], [0, 1], {
          easing: Easing.spring({ damping: 200 }),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        translate: interpolate(
          frame,
          [0.12 * fps, 0.8 * fps],
          ["0px 38px", "0px 0px"],
          {
            easing: Easing.spring({ damping: 200 }),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        ),
        scale: interpolate(frame, [0.12 * fps, 0.8 * fps], [0.96, 1], {
          easing: Easing.spring({ damping: 200 }),
          output: "perceptual-scale",
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      }}
    >
      <div>{line1}</div>
      <div style={{ color: "#38BDF8", marginTop: 6 }}>{line2}</div>
    </Interactive.Div>
  );
};

const AccentDivider: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const barWidth = interpolate(frame, [0.32 * fps, 0.95 * fps], [0, 220], {
    easing: Easing.spring({ damping: 200 }),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        width: barWidth,
        height: 4,
        borderRadius: 999,
        background:
          "linear-gradient(90deg, rgba(56, 189, 248, 0.2), #38BDF8, rgba(56, 189, 248, 0.2))",
        boxShadow: "0 0 20px rgba(56, 189, 248, 0.55)",
      }}
    />
  );
};

const SubtitleBlock: React.FC<{ readonly subtitle: string }> = ({
  subtitle,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <Interactive.Div
      name="Lesson subtitle"
      style={{
        fontFamily: sansFont,
        fontSize: 36,
        fontWeight: 400,
        lineHeight: 1.45,
        color: "#CBD5E1",
        textAlign: "center",
        maxWidth: 1180,
        opacity: interpolate(frame, [0.38 * fps, 0.95 * fps], [0, 1], {
          easing: Easing.spring({ damping: 200 }),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        translate: interpolate(
          frame,
          [0.38 * fps, 1.05 * fps],
          ["0px 26px", "0px 0px"],
          {
            easing: Easing.spring({ damping: 200 }),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        ),
      }}
    >
      {subtitle}
    </Interactive.Div>
  );
};

const FormulaChip: React.FC<{ readonly formula: string }> = ({ formula }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <Interactive.Div
      name="UI equation pill"
      style={{
        marginTop: 8,
        padding: "16px 38px",
        borderRadius: 16,
        backgroundColor: "rgba(15, 23, 42, 0.86)",
        border: "1.5px solid rgba(56, 189, 248, 0.45)",
        boxShadow:
          "0 14px 40px rgba(2, 6, 23, 0.55), 0 0 28px rgba(56, 189, 248, 0.14)",
        fontFamily: monoFont,
        fontSize: 32,
        fontWeight: 600,
        color: "#F8FAFC",
        letterSpacing: "0.02em",
        opacity: interpolate(frame, [0.6 * fps, 1.15 * fps], [0, 1], {
          easing: Easing.spring({ damping: 200 }),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        scale: interpolate(frame, [0.6 * fps, 1.2 * fps], [0.92, 1], {
          easing: Easing.spring({ damping: 200 }),
          output: "perceptual-scale",
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      }}
    >
      {formula}
    </Interactive.Div>
  );
};

const TitleCardSceneInner: React.FC<TitleCardProps> = ({
  badge,
  titleLine1,
  titleLine2,
  subtitle,
  formula,
}) => {
  return (
    <>
      <Backdrop glowPosition="center" />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "100px 120px",
          gap: 32,
        }}
      >
        <BadgePill text={badge} />
        <HeroTitle line1={titleLine1} line2={titleLine2} />
        <AccentDivider />
        <SubtitleBlock subtitle={subtitle} />
        <FormulaChip formula={formula} />
      </div>
    </>
  );
};

export const TitleCardScene = Interactive.create({
  Component: TitleCardSceneInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    badge: {
      type: "string",
      default: "PHASE 1 · MODULE 1 · ANGULAR v22+",
      description: "Eyebrow badge",
    },
    titleLine1: {
      type: "string",
      default: "The UI Equation &",
      description: "Title line 1",
    },
    titleLine2: {
      type: "string",
      default: "The Post-Zone.js Era",
      description: "Title line 2",
    },
    subtitle: {
      type: "string",
      default:
        "Zoneless & OnPush by default — how Angular v22 keeps the screen in sync with fine-grained Signals.",
      description: "Subtitle",
    },
    formula: {
      type: "string",
      default: "UI = f(State)",
      description: "Equation pill",
    },
  },
});

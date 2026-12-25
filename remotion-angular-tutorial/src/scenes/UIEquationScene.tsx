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

type UIEquationProps = {
  readonly eyebrow: string;
  readonly heading: string;
};

const SceneHeader: React.FC<{
  readonly eyebrow: string;
  readonly heading: string;
}> = ({ eyebrow, heading }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <Interactive.Div
        name="Section eyebrow"
        style={{
          fontFamily: monoFont,
          fontSize: 20,
          fontWeight: 700,
          letterSpacing: "0.1em",
          color: "#38BDF8",
          opacity: interpolate(frame, [0, 0.4 * fps], [0, 1], {
            easing: Easing.spring({ damping: 200 }),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        {eyebrow}
      </Interactive.Div>
      <Interactive.Div
        name="Section heading"
        style={{
          fontFamily: sansFont,
          fontSize: 54,
          fontWeight: 800,
          letterSpacing: "-0.03em",
          color: "#F8FAFC",
          opacity: interpolate(frame, [0.1 * fps, 0.55 * fps], [0, 1], {
            easing: Easing.spring({ damping: 200 }),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(
            frame,
            [0.1 * fps, 0.6 * fps],
            ["0px 20px", "0px 0px"],
            {
              easing: Easing.spring({ damping: 200 }),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          ),
        }}
      >
        {heading}
      </Interactive.Div>
    </div>
  );
};

const ManualDomPanel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const driftReveal = interpolate(frame, [1.5 * fps, 2.2 * fps], [0, 1], {
    easing: Easing.spring({ damping: 200 }),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <Interactive.Div
      name="Manual DOM panel"
      style={{
        flex: 1,
        borderRadius: 24,
        padding: "36px 40px",
        backgroundColor: "rgba(15, 23, 42, 0.88)",
        border: "1.5px solid rgba(248, 113, 113, 0.35)",
        boxShadow: "0 24px 64px rgba(2, 6, 23, 0.6)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 24,
        opacity: interpolate(frame, [0.3 * fps, 0.85 * fps], [0, 1], {
          easing: Easing.spring({ damping: 200 }),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        translate: interpolate(
          frame,
          [0.3 * fps, 0.9 * fps],
          ["-32px 0px", "0px 0px"],
          {
            easing: Easing.spring({ damping: 200 }),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        ),
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span
            style={{
              fontFamily: sansFont,
              fontSize: 28,
              fontWeight: 700,
              color: "#FCA5A5",
            }}
          >
            Plain JS — Manual DOM Sync
          </span>
          <span
            style={{
              fontFamily: monoFont,
              fontSize: 16,
              fontWeight: 600,
              padding: "6px 14px",
              borderRadius: 999,
              backgroundColor: "rgba(248, 113, 113, 0.14)",
              color: "#F87171",
              border: "1px solid rgba(248, 113, 113, 0.35)",
            }}
          >
            FRAGILE
          </span>
        </div>

        {/* Mini code block */}
        <div
          style={{
            backgroundColor: "#0B1120",
            borderRadius: 16,
            padding: "24px 26px",
            border: "1px solid rgba(148, 163, 184, 0.14)",
            fontFamily: monoFont,
            fontSize: 21,
            lineHeight: 1.72,
            color: "#CBD5E1",
          }}
        >
          <div>
            <span style={{ color: "#C084FC" }}>function</span>{" "}
            <span style={{ color: "#F8FAFC" }}>addItem</span>() {"{"}
          </div>
          <div style={{ paddingLeft: 20 }}>
            itemCount = itemCount + <span style={{ color: "#FBBF24" }}>1</span>;
          </div>
          <div style={{ paddingLeft: 20, color: "#64748B", marginTop: 6 }}>
            {"// Must manually hunt down EVERY node:"}
          </div>
          <div style={{ paddingLeft: 20, color: "#FCA5A5" }}>
            getElementById(&apos;cart-badge&apos;).textContent = ...
          </div>
          <div style={{ paddingLeft: 20, color: "#FCA5A5" }}>
            getElementById(&apos;checkout-btn&apos;).disabled = ...
          </div>
          <div style={{ paddingLeft: 20, color: "#FCA5A5" }}>
            getElementById(&apos;empty-banner&apos;).hidden = ...
          </div>
          <div>{"}"}</div>
        </div>
      </div>

      {/* State Drift warning callout */}
      <div
        style={{
          padding: "20px 24px",
          borderRadius: 16,
          backgroundColor: "rgba(248, 113, 113, 0.12)",
          border: "1.5px solid rgba(248, 113, 113, 0.45)",
          opacity: driftReveal,
          translate: `0px ${(1 - driftReveal) * 18}px`,
        }}
      >
        <div
          style={{
            fontFamily: monoFont,
            fontSize: 18,
            fontWeight: 700,
            color: "#F87171",
            marginBottom: 6,
          }}
        >
          PROBLEM: STATE DRIFT
        </div>
        <div
          style={{
            fontFamily: sansFont,
            fontSize: 22,
            color: "#E2E8F0",
            lineHeight: 1.4,
          }}
        >
          Scale to 40 components and variables say one thing while the screen
          shows stale data.
        </div>
      </div>
    </Interactive.Div>
  );
};

const FrameworkEquationPanel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const splitReveal = interpolate(frame, [2.6 * fps, 3.3 * fps], [0, 1], {
    easing: Easing.spring({ damping: 200 }),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const qReveal = interpolate(frame, [4.2 * fps, 4.9 * fps], [0, 1], {
    easing: Easing.spring({ damping: 200 }),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <Interactive.Div
      name="UI Equation panel"
      style={{
        flex: 1,
        borderRadius: 24,
        padding: "36px 40px",
        backgroundColor: "rgba(15, 23, 42, 0.92)",
        border: "1.5px solid rgba(56, 189, 248, 0.45)",
        boxShadow:
          "0 24px 64px rgba(2, 6, 23, 0.65), 0 0 40px rgba(56, 189, 248, 0.1)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 24,
        opacity: interpolate(frame, [1.8 * fps, 2.4 * fps], [0, 1], {
          easing: Easing.spring({ damping: 200 }),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        translate: interpolate(
          frame,
          [1.8 * fps, 2.45 * fps],
          ["32px 0px", "0px 0px"],
          {
            easing: Easing.spring({ damping: 200 }),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        ),
      }}
    >
      {/* Hero formula banner */}
      <div
        style={{
          padding: "22px 28px",
          borderRadius: 18,
          backgroundColor: "rgba(56, 189, 248, 0.12)",
          border: "1.5px solid rgba(56, 189, 248, 0.45)",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: monoFont,
            fontSize: 48,
            fontWeight: 700,
            color: "#F8FAFC",
            letterSpacing: "0.02em",
          }}
        >
          UI = <span style={{ color: "#38BDF8" }}>f</span>(State)
        </div>
        <div
          style={{
            fontFamily: sansFont,
            fontSize: 20,
            color: "#94A3B8",
            marginTop: 6,
          }}
        >
          Your UI is a pure projection of application state
        </div>
      </div>

      {/* Clean responsibility split */}
      <div
        style={{
          display: "flex",
          gap: 18,
          opacity: splitReveal,
          translate: `0px ${(1 - splitReveal) * 16}px`,
        }}
      >
        <div
          style={{
            flex: 1,
            padding: "20px 22px",
            borderRadius: 16,
            backgroundColor: "#131F37",
            border: "1px solid rgba(148, 163, 184, 0.18)",
          }}
        >
          <div
            style={{
              fontFamily: monoFont,
              fontSize: 18,
              fontWeight: 700,
              color: "#38BDF8",
              marginBottom: 8,
            }}
          >
            1 · YOU OWN STATE
          </div>
          <div
            style={{
              fontFamily: sansFont,
              fontSize: 21,
              color: "#E2E8F0",
              lineHeight: 1.4,
            }}
          >
            Cart items, current user, filters &amp; data.
          </div>
        </div>

        <div
          style={{
            flex: 1,
            padding: "20px 22px",
            borderRadius: 16,
            backgroundColor: "#131F37",
            border: "1px solid rgba(148, 163, 184, 0.18)",
          }}
        >
          <div
            style={{
              fontFamily: monoFont,
              fontSize: 18,
              fontWeight: 700,
              color: "#38BDF8",
              marginBottom: 8,
            }}
          >
            2 · ANGULAR OWNS f()
          </div>
          <div
            style={{
              fontFamily: sansFont,
              fontSize: 21,
              color: "#E2E8F0",
              lineHeight: 1.4,
            }}
          >
            Turns State into DOM nodes &amp; keeps them in sync.
          </div>
        </div>
      </div>

      {/* Two questions Angular must solve */}
      <div
        style={{
          padding: "20px 24px",
          borderRadius: 16,
          backgroundColor: "rgba(30, 41, 59, 0.72)",
          border: "1px solid rgba(56, 189, 248, 0.3)",
          opacity: qReveal,
          translate: `0px ${(1 - qReveal) * 16}px`,
        }}
      >
        <div
          style={{
            fontFamily: monoFont,
            fontSize: 17,
            fontWeight: 700,
            color: "#7DD3FC",
            marginBottom: 10,
          }}
        >
          TWO QUESTIONS ANGULAR SOLVES
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            fontFamily: sansFont,
            fontSize: 21,
            color: "#CBD5E1",
          }}
        >
          <div>
            <strong style={{ color: "#F8FAFC" }}>1. Initial Render</strong> —
            Project starting state to HTML
          </div>
          <div>
            <strong style={{ color: "#38BDF8" }}>2. Change Detection</strong> —
            Know <em>when</em> &amp; <em>which</em> parts changed
          </div>
        </div>
      </div>
    </Interactive.Div>
  );
};

const UIEquationSceneInner: React.FC<UIEquationProps> = ({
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
          gap: 34,
        }}
      >
        <SceneHeader eyebrow={eyebrow} heading={heading} />
        <div style={{ display: "flex", gap: 36, flex: 1 }}>
          <ManualDomPanel />
          <FrameworkEquationPanel />
        </div>
      </div>
    </>
  );
};

export const UIEquationScene = Interactive.create({
  Component: UIEquationSceneInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    eyebrow: {
      type: "string",
      default: "PART 1 · WHY FRAMEWORKS EXIST",
      description: "Section eyebrow",
    },
    heading: {
      type: "string",
      default: "The UI Equation Solves State Drift",
      description: "Section heading",
    },
  },
});

import React from "react";
import { AbsoluteFill } from "remotion";

type BackdropProps = {
  readonly glowPosition?: "center" | "top-right" | "bottom-left";
};

export const Backdrop: React.FC<BackdropProps> = ({
  glowPosition = "center",
}) => {
  const glowOrigin =
    glowPosition === "top-right"
      ? "82% 18%"
      : glowPosition === "bottom-left"
        ? "22% 82%"
        : "50% 42%";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0F172A",
        overflow: "hidden",
      }}
    >
      {/* Subtle architectural grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(148, 163, 184, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(148, 163, 184, 0.05) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      {/* Primary ambient sky-blue glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(920px 620px at ${glowOrigin}, rgba(56, 189, 248, 0.16), rgba(56, 189, 248, 0.03) 48%, transparent 74%)`,
        }}
      />

      {/* Secondary deep indigo edge depth */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(1200px 800px at 15% 95%, rgba(30, 64, 175, 0.16), transparent 65%)",
        }}
      />

      {/* Soft perimeter vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          boxShadow: "inset 0 0 180px rgba(2, 6, 23, 0.65)",
        }}
      />
    </AbsoluteFill>
  );
};

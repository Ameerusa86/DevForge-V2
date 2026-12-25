import React from "react";
import { TransitionSeries, springTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { useVideoConfig } from "remotion";
import { L2TitleScene } from "./scenes/lesson2/L2TitleScene";
import { L2ScaffoldTerminalScene } from "./scenes/lesson2/L2ScaffoldTerminalScene";
import { L2BootOverviewScene } from "./scenes/lesson2/L2BootOverviewScene";
import { L2IndexAndMainScene } from "./scenes/lesson2/L2IndexAndMainScene";
import { L2AppConfigScene } from "./scenes/lesson2/L2AppConfigScene";
import { L2RootComponentScene } from "./scenes/lesson2/L2RootComponentScene";
import { L2WorkspaceMapScene } from "./scenes/lesson2/L2WorkspaceMapScene";
import { L2AngularJsonScene } from "./scenes/lesson2/L2AngularJsonScene";
import { L2CliCommandsScene } from "./scenes/lesson2/L2CliCommandsScene";
import { L2PitfallsScene } from "./scenes/lesson2/L2PitfallsScene";
import { L2SummaryScene } from "./scenes/lesson2/L2SummaryScene";

export const Lesson2WorkspaceVideo: React.FC = () => {
  const { fps } = useVideoConfig();

  // Exact 120.0s (2:00 = 3,600 frames @ 30fps):
  // 135 + 390 + 270 + 420 + 360 + 420 + 390 + 360 + 390 + 390 + 255 - (10 * 18) = 3780 - 180 = 3600
  return (
    <TransitionSeries>
      <TransitionSeries.Sequence
        name="1. Lesson 2 Title"
        durationInFrames={4.5 * fps}
      >
        <L2TitleScene
          name="L2 Title Scene"
          badge="PHASE 1 · MODULE 1 · UNIT 2 OF 29 · LESSON 2"
          titleLine1="The Anatomy of an"
          titleLine2="Angular v22 Workspace"
          subtitle="Live walkthrough of the 4-step boot chain, modern folder tree, angular.json, daily CLI commands, and legacy traps."
          style={{ backgroundColor: "#0F172A" }}
        />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={springTiming({
          config: { damping: 200 },
          durationInFrames: 0.6 * fps,
        })}
      />

      <TransitionSeries.Sequence
        name="2. ng new & Folder Tree"
        durationInFrames={13 * fps}
      >
        <L2ScaffoldTerminalScene
          name="L2 Scaffold Terminal Scene"
          eyebrow="PART 1 · SCAFFOLDING & RUNTIME BASELINE"
          heading="Creating a Fresh Angular v22 Workspace (ng new)"
          style={{ backgroundColor: "#0F172A" }}
        />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={springTiming({
          config: { damping: 200 },
          durationInFrames: 0.6 * fps,
        })}
      />

      <TransitionSeries.Sequence
        name="3. 4-Step Boot Chain"
        durationInFrames={9 * fps}
      >
        <L2BootOverviewScene
          name="L2 Boot Overview Scene"
          eyebrow="PART 2 · THE 4-STEP BOOT CHAIN"
          heading="How Angular v22 Starts in the Browser"
          style={{ backgroundColor: "#0F172A" }}
        />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={springTiming({
          config: { damping: 200 },
          durationInFrames: 0.6 * fps,
        })}
      />

      <TransitionSeries.Sequence
        name="4. index.html & main.ts"
        durationInFrames={14 * fps}
      >
        <L2IndexAndMainScene
          name="L2 Index & Main Scene"
          eyebrow="BOOT CHAIN · STEPS 1 & 2"
          heading="src/index.html (Host Shell)  →  src/main.ts (Ignition Switch)"
          style={{ backgroundColor: "#0F172A" }}
        />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={springTiming({
          config: { damping: 200 },
          durationInFrames: 0.6 * fps,
        })}
      />

      <TransitionSeries.Sequence
        name="5. app.config.ts"
        durationInFrames={12 * fps}
      >
        <L2AppConfigScene
          name="L2 App Config Scene"
          eyebrow="BOOT CHAIN · STEP 3"
          heading="src/app/app.config.ts — Clean Global Wiring"
          style={{ backgroundColor: "#0F172A" }}
        />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={springTiming({
          config: { damping: 200 },
          durationInFrames: 0.6 * fps,
        })}
      />

      <TransitionSeries.Sequence
        name="6. app.ts & app.routes.ts"
        durationInFrames={14 * fps}
      >
        <L2RootComponentScene
          name="L2 Root Component Scene"
          eyebrow="BOOT CHAIN · STEP 4"
          heading="src/app/app.ts & app.routes.ts — Root Component + Navigation"
          style={{ backgroundColor: "#0F172A" }}
        />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={springTiming({
          config: { damping: 200 },
          durationInFrames: 0.6 * fps,
        })}
      />

      <TransitionSeries.Sequence
        name="7. Workspace File Map"
        durationInFrames={13 * fps}
      >
        <L2WorkspaceMapScene
          name="L2 Workspace Map Scene"
          eyebrow="PART 3 · WORKSPACE FILE MAP"
          heading="What Every File Does — And When You Edit It"
          style={{ backgroundColor: "#0F172A" }}
        />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={springTiming({
          config: { damping: 200 },
          durationInFrames: 0.6 * fps,
        })}
      />

      <TransitionSeries.Sequence
        name="8. angular.json Spotlight"
        durationInFrames={12 * fps}
      >
        <L2AngularJsonScene
          name="L2 Angular Json Scene"
          eyebrow="PART 3B · SPOTLIGHT ON angular.json"
          heading="Inside angular.json: Vite/esbuild + Vitest Defaults"
          style={{ backgroundColor: "#0F172A" }}
        />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={springTiming({
          config: { damping: 200 },
          durationInFrames: 0.6 * fps,
        })}
      />

      <TransitionSeries.Sequence
        name="9. Essential CLI Commands"
        durationInFrames={13 * fps}
      >
        <L2CliCommandsScene
          name="L2 CLI Commands Scene"
          eyebrow="PART 4 · DAILY WORKFLOW"
          heading="Essential Angular CLI Commands & Short Forms"
          style={{ backgroundColor: "#0F172A" }}
        />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={springTiming({
          config: { damping: 200 },
          durationInFrames: 0.6 * fps,
        })}
      />

      <TransitionSeries.Sequence
        name="10. 3 Legacy Pitfalls"
        durationInFrames={13 * fps}
      >
        <L2PitfallsScene
          name="L2 Pitfalls Scene"
          eyebrow="PART 5 · LEGACY TRAPS TO AVOID"
          heading="3 Outdated Habits That Trip Up Angular Devs"
          style={{ backgroundColor: "#0F172A" }}
        />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={springTiming({
          config: { damping: 200 },
          durationInFrames: 0.6 * fps,
        })}
      />

      <TransitionSeries.Sequence
        name="11. Unit 2 Summary"
        durationInFrames={8.5 * fps}
      >
        <L2SummaryScene
          name="L2 Summary Scene"
          eyebrow="UNIT 2 SUMMARY · LESSON 2"
          heading="Key Takeaways — Angular v22 Workspace Mastery"
          point1="4-step boot chain: index.html (<app-root>) → main.ts (bootstrapApplication) → app.config.ts → app.ts (App)."
          point2="Modern CLI uses suffix-free file names (app.ts, app.html, app.css), no NgModule, and no zone.js."
          point3="angular.json wires @angular/build:application (Vite/esbuild) and @angular/build:unit-test (Vitest)."
          point4="Static assets live in public/, global CSS in src/styles.css, and global providers in src/app/app.config.ts."
          bootRibbon="index.html  →  main.ts  →  app.config.ts  →  app.ts (<router-outlet />)"
          style={{ backgroundColor: "#0F172A" }}
        />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};

import React from "react";
import { Composition, Folder } from "remotion";
import { AngularLessonVideo } from "./AngularLessonVideo";
import { Lesson2WorkspaceVideo } from "./Lesson2WorkspaceVideo";
import { TitleCardScene } from "./scenes/TitleCardScene";
import { UIEquationScene } from "./scenes/UIEquationScene";
import { ZoneJsFireAlarmScene } from "./scenes/ZoneJsFireAlarmScene";
import { PostZoneComparisonScene } from "./scenes/PostZoneComparisonScene";
import { CodeWalkthroughScene } from "./scenes/CodeWalkthroughScene";
import { FourTriggersScene } from "./scenes/FourTriggersScene";
import { PitfallScene } from "./scenes/PitfallScene";
import { KeyTakeawayScene } from "./scenes/KeyTakeawayScene";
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

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="AngularV22WorkspaceAnatomy"
        component={Lesson2WorkspaceVideo}
        durationInFrames={3600}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="AngularV22UIEquation"
        component={AngularLessonVideo}
        durationInFrames={1800}
        fps={30}
        width={1920}
        height={1080}
      />
      <Folder name="Lesson-2-Scenes">
        <Composition
          id="L2TitleScene"
          component={L2TitleScene}
          durationInFrames={135}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            badge: "PHASE 1 · MODULE 1 · UNIT 2 OF 29 · LESSON 2",
            titleLine1: "The Anatomy of an",
            titleLine2: "Angular v22 Workspace",
            subtitle:
              "Live walkthrough of the 4-step boot chain, modern folder tree, angular.json, daily CLI commands, and legacy traps.",
            style: { backgroundColor: "#0F172A" },
          }}
        />
        <Composition
          id="L2ScaffoldTerminalScene"
          component={L2ScaffoldTerminalScene}
          durationInFrames={390}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            eyebrow: "PART 1 · SCAFFOLDING & RUNTIME BASELINE",
            heading: "Creating a Fresh Angular v22 Workspace (ng new)",
            style: { backgroundColor: "#0F172A" },
          }}
        />
        <Composition
          id="L2BootOverviewScene"
          component={L2BootOverviewScene}
          durationInFrames={270}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            eyebrow: "PART 2 · THE 4-STEP BOOT CHAIN",
            heading: "How Angular v22 Starts in the Browser",
            style: { backgroundColor: "#0F172A" },
          }}
        />
        <Composition
          id="L2IndexAndMainScene"
          component={L2IndexAndMainScene}
          durationInFrames={420}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            eyebrow: "BOOT CHAIN · STEPS 1 & 2",
            heading:
              "src/index.html (Host Shell)  →  src/main.ts (Ignition Switch)",
            style: { backgroundColor: "#0F172A" },
          }}
        />
        <Composition
          id="L2AppConfigScene"
          component={L2AppConfigScene}
          durationInFrames={360}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            eyebrow: "BOOT CHAIN · STEP 3",
            heading: "src/app/app.config.ts — Clean Global Wiring",
            style: { backgroundColor: "#0F172A" },
          }}
        />
        <Composition
          id="L2RootComponentScene"
          component={L2RootComponentScene}
          durationInFrames={420}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            eyebrow: "BOOT CHAIN · STEP 4",
            heading:
              "src/app/app.ts & app.routes.ts — Root Component + Navigation",
            style: { backgroundColor: "#0F172A" },
          }}
        />
        <Composition
          id="L2WorkspaceMapScene"
          component={L2WorkspaceMapScene}
          durationInFrames={390}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            eyebrow: "PART 3 · WORKSPACE FILE MAP",
            heading: "What Every File Does — And When You Edit It",
            style: { backgroundColor: "#0F172A" },
          }}
        />
        <Composition
          id="L2AngularJsonScene"
          component={L2AngularJsonScene}
          durationInFrames={360}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            eyebrow: "PART 3B · SPOTLIGHT ON angular.json",
            heading: "Inside angular.json: Vite/esbuild + Vitest Defaults",
            style: { backgroundColor: "#0F172A" },
          }}
        />
        <Composition
          id="L2CliCommandsScene"
          component={L2CliCommandsScene}
          durationInFrames={390}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            eyebrow: "PART 4 · DAILY WORKFLOW",
            heading: "Essential Angular CLI Commands & Short Forms",
            style: { backgroundColor: "#0F172A" },
          }}
        />
        <Composition
          id="L2PitfallsScene"
          component={L2PitfallsScene}
          durationInFrames={390}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            eyebrow: "PART 5 · LEGACY TRAPS TO AVOID",
            heading: "3 Outdated Habits That Trip Up Angular Devs",
            style: { backgroundColor: "#0F172A" },
          }}
        />
        <Composition
          id="L2SummaryScene"
          component={L2SummaryScene}
          durationInFrames={255}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            eyebrow: "UNIT 2 SUMMARY · LESSON 2",
            heading: "Key Takeaways — Angular v22 Workspace Mastery",
            point1:
              "4-step boot chain: index.html (<app-root>) → main.ts (bootstrapApplication) → app.config.ts → app.ts (App).",
            point2:
              "Modern CLI uses suffix-free file names (app.ts, app.html, app.css), no NgModule, and no zone.js.",
            point3:
              "angular.json wires @angular/build:application (Vite/esbuild) and @angular/build:unit-test (Vitest).",
            point4:
              "Static assets live in public/, global CSS in src/styles.css, and global providers in src/app/app.config.ts.",
            bootRibbon:
              "index.html  →  main.ts  →  app.config.ts  →  app.ts (<router-outlet />)",
            style: { backgroundColor: "#0F172A" },
          }}
        />
      </Folder>
      <Folder name="Lesson-1-Scenes">
        <Composition
          id="TitleCardScene"
          component={TitleCardScene}
          durationInFrames={120}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            badge: "PHASE 1 · MODULE 1 · UNIT 1 OF 29 · ANGULAR v22+",
            titleLine1: "The UI Equation &",
            titleLine2: "The Post-Zone.js Era",
            subtitle:
              "Zoneless & OnPush by default — how Angular v22 decides when and what to update on screen.",
            formula: "UI = f(State)",
            style: { backgroundColor: "#0F172A" },
          }}
        />
        <Composition
          id="UIEquationScene"
          component={UIEquationScene}
          durationInFrames={240}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            eyebrow: "PART 1 · WHY FRAMEWORKS EXIST",
            heading: "The UI Equation Solves State Drift",
            style: { backgroundColor: "#0F172A" },
          }}
        />
        <Composition
          id="ZoneJsFireAlarmScene"
          component={ZoneJsFireAlarmScene}
          durationInFrames={270}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            eyebrow: "PART 2 · THE OLD WORLD (PRE-v22)",
            heading: "How Zone.js Worked — And Why It Retired",
            style: { backgroundColor: "#0F172A" },
          }}
        />
        <Composition
          id="PostZoneComparisonScene"
          component={PostZoneComparisonScene}
          durationInFrames={270}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            eyebrow: "PART 3 · THE POST-ZONE.JS ERA",
            heading: "How Angular v22+ Thinks at a Glance",
            style: { backgroundColor: "#0F172A" },
          }}
        />
        <Composition
          id="CodeWalkthroughScene"
          component={CodeWalkthroughScene}
          durationInFrames={330}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            eyebrow: "PART 4 · ANGULAR v22+ IN CODE",
            headerTitle: "Minimal Reactive Component",
            fileName: "counter.component.ts",
            calloutEyebrow: "LINE 8 · DIRECT NOTIFICATION",
            calloutTitle: "Signals replace Zone.js guesswork",
            calloutBody:
              "When count() updates, Angular marks only this dependent view dirty — skipping the rest of the component tree.",
            style: { backgroundColor: "#0F172A" },
          }}
        />
        <Composition
          id="FourTriggersScene"
          component={FourTriggersScene}
          durationInFrames={255}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            eyebrow: "PART 5 · EXPLICIT REACTIVITY",
            heading: "The Only 4 Triggers That Update the UI in v22",
            style: { backgroundColor: "#0F172A" },
          }}
        />
        <Composition
          id="PitfallScene"
          component={PitfallScene}
          durationInFrames={285}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            eyebrow: "PART 6 · COMMON TRAPS TO AVOID",
            heading: "Pitfall #1: Plain Variables in Async Callbacks",
            legacyWarning:
              "Skip old boilerplate: provideZonelessChangeDetection() is already default, and ChangeDetectionStrategy.Default was renamed to Eager.",
            style: { backgroundColor: "#0F172A" },
          }}
        />
        <Composition
          id="KeyTakeawayScene"
          component={KeyTakeawayScene}
          durationInFrames={156}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            eyebrow: "UNIT 1 SUMMARY · ANGULAR v22+",
            heading: "Key Takeaways to Lock In",
            point1:
              "UI = f(State) — You manage State; Angular projects it cleanly to the DOM.",
            point2:
              "Legacy Zone.js pulled a full-tree fire alarm whenever any async task ran.",
            point3:
              "Angular v22 is Zoneless and OnPush by default with fine-grained Signals.",
            point4:
              "Plain async mutations never re-render in v22 — store reactive UI state in Signals.",
            flowNote:
              "Signal update  →  Exact view marked dirty  →  Minimal DOM diff",
            style: { backgroundColor: "#0F172A" },
          }}
        />
      </Folder>
    </>
  );
};

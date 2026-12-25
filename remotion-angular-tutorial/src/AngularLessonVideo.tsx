import React from "react";
import { TransitionSeries, springTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { useVideoConfig } from "remotion";
import { TitleCardScene } from "./scenes/TitleCardScene";
import { UIEquationScene } from "./scenes/UIEquationScene";
import { ZoneJsFireAlarmScene } from "./scenes/ZoneJsFireAlarmScene";
import { PostZoneComparisonScene } from "./scenes/PostZoneComparisonScene";
import { CodeWalkthroughScene } from "./scenes/CodeWalkthroughScene";
import { FourTriggersScene } from "./scenes/FourTriggersScene";
import { PitfallScene } from "./scenes/PitfallScene";
import { KeyTakeawayScene } from "./scenes/KeyTakeawayScene";

export const AngularLessonVideo: React.FC = () => {
  const { fps } = useVideoConfig();

  // Exact 60.0s (1,800 frames @ 30fps):
  // 120 + 240 + 270 + 270 + 330 + 255 + 285 + 156 - (7 * 18) = 1926 - 126 = 1800
  return (
    <TransitionSeries>
      <TransitionSeries.Sequence name="1. Title Card" durationInFrames={4 * fps}>
        <TitleCardScene
          name="Title Card Scene"
          badge="PHASE 1 · MODULE 1 · UNIT 1 OF 29 · ANGULAR v22+"
          titleLine1="The UI Equation &"
          titleLine2="The Post-Zone.js Era"
          subtitle="Zoneless & OnPush by default — how Angular v22 decides when and what to update on screen."
          formula="UI = f(State)"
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
        name="2. UI Equation & State Drift"
        durationInFrames={8 * fps}
      >
        <UIEquationScene
          name="UI Equation Scene"
          eyebrow="PART 1 · WHY FRAMEWORKS EXIST"
          heading="The UI Equation Solves State Drift"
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
        name="3. Old World: Zone.js Fire Alarm"
        durationInFrames={9 * fps}
      >
        <ZoneJsFireAlarmScene
          name="Zone.js Fire Alarm Scene"
          eyebrow="PART 2 · THE OLD WORLD (PRE-v22)"
          heading="How Zone.js Worked — And Why It Retired"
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
        name="4. Post-Zone.js Era & Comparison"
        durationInFrames={9 * fps}
      >
        <PostZoneComparisonScene
          name="Post-Zone.js Comparison Scene"
          eyebrow="PART 3 · THE POST-ZONE.JS ERA"
          heading="How Angular v22+ Thinks at a Glance"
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
        name="5. Code Walkthrough"
        durationInFrames={11 * fps}
      >
        <CodeWalkthroughScene
          name="Code Walkthrough Scene"
          eyebrow="PART 4 · ANGULAR v22+ IN CODE"
          headerTitle="Minimal Reactive Component"
          fileName="counter.component.ts"
          calloutEyebrow="LINE 8 · DIRECT NOTIFICATION"
          calloutTitle="Signals replace Zone.js guesswork"
          calloutBody="When count() updates, Angular marks only this dependent view dirty — skipping the rest of the component tree."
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
        name="6. The 4 Explicit UI Triggers"
        durationInFrames={8.5 * fps}
      >
        <FourTriggersScene
          name="Four Triggers Scene"
          eyebrow="PART 5 · EXPLICIT REACTIVITY"
          heading="The Only 4 Triggers That Update the UI in v22"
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
        name="7. Pitfalls & v22 Fix"
        durationInFrames={9.5 * fps}
      >
        <PitfallScene
          name="Pitfall Scene"
          eyebrow="PART 6 · COMMON TRAPS TO AVOID"
          heading="Pitfall #1: Plain Variables in Async Callbacks"
          legacyWarning="Skip old boilerplate: provideZonelessChangeDetection() is already default, and ChangeDetectionStrategy.Default was renamed to Eager."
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
        name="8. Key Takeaways"
        durationInFrames={5.2 * fps}
      >
        <KeyTakeawayScene
          name="Key Takeaway Scene"
          eyebrow="UNIT 1 SUMMARY · ANGULAR v22+"
          heading="Key Takeaways to Lock In"
          point1="UI = f(State) — You manage State; Angular projects it cleanly to the DOM."
          point2="Legacy Zone.js pulled a full-tree fire alarm whenever any async task ran."
          point3="Angular v22 is Zoneless and OnPush by default with fine-grained Signals."
          point4="Plain async mutations never re-render in v22 — store reactive UI state in Signals."
          flowNote="Signal update  →  Exact view marked dirty  →  Minimal DOM diff"
          style={{ backgroundColor: "#0F172A" }}
        />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};

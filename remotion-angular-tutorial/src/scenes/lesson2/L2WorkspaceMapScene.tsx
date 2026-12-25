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

type L2WorkspaceMapProps = {
  readonly eyebrow: string;
  readonly heading: string;
};

type MapRow = {
  readonly file: string;
  readonly purpose: string;
  readonly whenToEdit: string;
  readonly delay: number;
};

const FILE_MAP_ROWS: readonly MapRow[] = [
  {
    file: "angular.json",
    purpose: "CLI blueprint: builds, global CSS, assets, test runner",
    whenToEdit: "Changing global styles, budgets, proxy, or build options",
    delay: 0.4,
  },
  {
    file: "package.json",
    purpose: "Installed npm packages & scripts (start, build, test)",
    whenToEdit: "Adding libraries (SignalStore, Tailwind) or scripts",
    delay: 1.25,
  },
  {
    file: "tsconfig.json",
    purpose: "Base TypeScript 6 compiler strictness & path aliases",
    whenToEdit: "Tweaking strict checks or adding @shared/* aliases",
    delay: 2.1,
  },
  {
    file: "public/",
    purpose: "Unprocessed static files served at root (/logo.png)",
    whenToEdit: "Adding favicon, manifest, or static images",
    delay: 2.95,
  },
  {
    file: "src/styles.css",
    purpose: "Global CSS loaded across the entire page",
    whenToEdit: "Setting CSS resets, theme variables, or fonts",
    delay: 4.9,
  },
  {
    file: "src/main.ts",
    purpose: "Calls bootstrapApplication(App, appConfig)",
    whenToEdit: "Rarely touched after initial workspace setup",
    delay: 5.75,
  },
  {
    file: "src/app/app.config.ts",
    purpose: "Global providers (router, interceptors, hydration)",
    whenToEdit: "Registering app-wide features & error handlers",
    delay: 6.6,
  },
  {
    file: "src/app/app.routes.ts",
    purpose: "Top-level URL-to-component navigation table",
    whenToEdit: "Every time you add a new page or lazy route",
    delay: 7.45,
  },
];

const WorkspaceMapTable: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <Interactive.Div
      name="Workspace file map table"
      style={{
        flex: 1,
        borderRadius: 22,
        padding: "20px 26px",
        backgroundColor: "rgba(15, 23, 42, 0.92)",
        border: "1.5px solid rgba(56, 189, 248, 0.3)",
        boxShadow: "0 24px 64px rgba(2, 6, 23, 0.65)",
        display: "flex",
        flexDirection: "column",
        gap: 9,
      }}
    >
      {/* Header row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "280px 1fr 1fr",
          gap: 18,
          padding: "6px 16px 10px 16px",
          borderBottom: "1px solid rgba(148, 163, 184, 0.2)",
          fontFamily: monoFont,
          fontSize: 15,
          fontWeight: 700,
          letterSpacing: "0.08em",
        }}
      >
        <span style={{ color: "#38BDF8" }}>FILE / FOLDER</span>
        <span style={{ color: "#94A3B8" }}>PURPOSE</span>
        <span style={{ color: "#7DD3FC" }}>WHEN YOU EDIT IT</span>
      </div>

      {/* All 8 rows */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
        {FILE_MAP_ROWS.map((row) => {
          const p = interpolate(
            frame,
            [row.delay * fps, (row.delay + 0.5) * fps],
            [0, 1],
            {
              easing: Easing.spring({ damping: 200 }),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          );
          const isRecent =
            frame >= row.delay * fps && frame < (row.delay + 1.1) * fps;
          return (
            <div
              key={row.file}
              style={{
                display: "grid",
                gridTemplateColumns: "280px 1fr 1fr",
                gap: 18,
                alignItems: "center",
                padding: "11px 16px",
                borderRadius: 12,
                backgroundColor: isRecent
                  ? "rgba(56, 189, 248, 0.14)"
                  : "rgba(30, 41, 59, 0.66)",
                border: isRecent
                  ? "1px solid rgba(56, 189, 248, 0.55)"
                  : "1px solid rgba(148, 163, 184, 0.12)",
                opacity: p,
                translate: `0px ${(1 - p) * 14}px`,
              }}
            >
              <span
                style={{
                  fontFamily: monoFont,
                  fontSize: 19,
                  fontWeight: 700,
                  color: "#7DD3FC",
                }}
              >
                {row.file}
              </span>
              <span
                style={{
                  fontFamily: sansFont,
                  fontSize: 19,
                  color: "#F8FAFC",
                }}
              >
                {row.purpose}
              </span>
              <span
                style={{
                  fontFamily: sansFont,
                  fontSize: 18,
                  color: "#CBD5E1",
                }}
              >
                {row.whenToEdit}
              </span>
            </div>
          );
        })}
      </div>
    </Interactive.Div>
  );
};

const L2WorkspaceMapSceneInner: React.FC<L2WorkspaceMapProps> = ({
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
          padding: "50px 82px 42px 82px",
          display: "flex",
          flexDirection: "column",
          gap: 18,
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
            name="File map heading"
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
            name="File map eyebrow"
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

        <WorkspaceMapTable />

        <InstructorCaptionBar
          cues={[
            {
              fromSec: 0,
              text: "Let's zoom out and map every root config file: angular.json controls CLI builds, package.json holds deps, tsconfig.json tunes TS 6, and public/ serves static assets.",
            },
            {
              fromSec: 4.8,
              text: "Inside src/: styles.css is global CSS, main.ts rarely changes, app.config.ts registers app-wide features, and you'll edit app.routes.ts whenever you add new pages!",
            },
          ]}
        />
      </div>
    </>
  );
};

export const L2WorkspaceMapScene = Interactive.create({
  Component: L2WorkspaceMapSceneInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    eyebrow: {
      type: "string",
      default: "PART 3 · WORKSPACE FILE MAP",
      description: "Eyebrow",
    },
    heading: {
      type: "string",
      default: "What Every File Does — And When You Edit It",
      description: "Heading",
    },
  },
});

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MotionConfig, motion } from "framer-motion";

import ImageLightbox from "../../components/ImageLightbox";
import CaseStudySectionNav from "../../components/CaseStudySectionNav";
import InfoTooltip from "../../components/InfoTooltip";
import { useCaseStudyMotion } from "../../lib/useCaseStudyMotion";
import { cn } from "../../lib/utils";
import {
  CS_BODY_CLASS,
  CS_HEADING_CLASS,
  CS_HIGHLIGHT_CLASS,
  CS_MEDIA_PANEL_CLASS,
  CS_PILL_CLASS,
  CS_SECTION_CLASS,
  CS_SECTION_HEAD_CLASS,
  CS_STAT_VALUE_CLASS,
  CS_SUMMARY_ROW_CLASS,
  CS_SUMMARY_VALUE_CLASS,
} from "../../lib/caseStudyStyles";

import finalEditor from "./assets/finalEditor.webp";
import legacyConsole from "./assets/legacyConsole.webp";
import schemaBrowser from "./assets/schemaBrowser.webp";
import autocompleteErrors from "./assets/autocompleteErrors.webp";
import sqlError from "./assets/sqlError.webp";
import readOnlyBlocked from "./assets/readOnlyBlocked.webp";
import slowQuery from "./assets/slowQuery.webp";
import zeroRows from "./assets/zeroRows.webp";
import connectionLost from "./assets/connectionLost.webp";
import unsavedTab from "./assets/unsavedTab.webp";
import hugeResult from "./assets/hugeResult.webp";
import runningCancel from "./assets/runningCancel.webp";
import datagripConsole from "./assets/datagripConsole.jpg";
import snowsightWorksheet from "./assets/snowsightWorksheet.jpg";
import metabaseSqlEditor from "./assets/metabaseSqlEditor.jpg";
import dbeaverSqlEditor from "./assets/dbeaverSqlEditor.jpg";

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "challenge", label: "Challenge" },
  { id: "scope", label: "Scope" },
  { id: "problem", label: "Problem" },
  { id: "research", label: "Research" },
  { id: "process", label: "Process" },
  { id: "solution", label: "Solution" },
  { id: "outcome", label: "Outcome" },
  { id: "impact", label: "Impact" },
  { id: "next", label: "What's next" },
];

// EDIT: role and team wording for this project
const projectMeta = [
  { label: "Role", value: "Product Designer" },
  { label: "Platform", value: "Zoho · internal engineering tool" },
  { label: "Team", value: "1 designer · 3 devs · 1 PM" },
  { label: "Year", value: "2020" },
];

// TODO: edit my-role summary
const myRoleSummary =
  "I owned the research, the run-state model, error and empty-state copy, the role check flow and the final UI, working with 3 developers and a PM.";

const MUTED_TEXT_CLASS =
  "text-[16px] leading-[26px] text-cs-fg/60 max-lg:text-[14px] max-lg:leading-[22px]";

const CARD_CLASS =
  "flex flex-col gap-[16px] rounded-[14px] bg-cs-panel p-[28px] max-lg:rounded-[6px] max-lg:p-[24px]";

const CARD_MEDIA_CLASS = "overflow-hidden rounded-[8px] border border-black/5";

const CARD_TEXT_CLASS =
  "m-0 text-[16px] leading-[26px] text-cs-fg max-lg:text-[14px] max-lg:leading-[22px]";

const glanceSteps = [
  {
    label: "Challenge",
    headline: "Only our team could find its way around it.",
    detail:
      "A flat list of 200+ tables, a plain textarea, runs that froze until a 60-second timeout, Java stack traces and a silent 500-row cap sent other engineers back to us.",
  },
  {
    label: "Approach",
    headline: "Start where engineers gave up.",
    detail:
      "I went through the query requests other teams sent us, sat with engineers from those teams as they tried to answer a real data question, and compared how four established SQL tools handled the same tasks. The same four breakpoints kept coming up: finding the right table, running the query, reading the result, and trusting it.",
  },
  {
    label: "Solution",
    headline: "An editor that never loses work and always shows its state.",
    detail:
      "Tabs with autosave, a schema tree with autocomplete, Run ⇄ Cancel with live status, plain-language errors, and a role check before any query runs.",
  },
];

// EDIT: swap these for shipped impact metrics when you have them
const scopeStats = [
  {
    value: "3",
    label: "user journeys mapped",
    tooltip:
      "Find the right table · Run a query safely · Read and share the result. Each traced from first step to last with engineers outside our team.",
  },
  { value: "4", label: "established SQL tools studied" },
  { value: "8", label: "failure and recovery states designed" },
  { value: "5", label: "run states specified" },
];

const designVersions = [
  {
    step: "V1",
    name: "Initial version",
    media: {
      src: legacyConsole,
      alt: "V1 initial version of the SQL editor: a console with a plain table list and a raw Java exception above the query",
    },
    description:
      "Built for our team. Engineers from other teams couldn't find tables, couldn't read errors, and refreshed frozen runs, which lost their query.",
  },
  {
    step: "V2",
    name: "Schema browser",
    media: {
      src: schemaBrowser,
      alt: "V2 of the SQL editor: a schema tree with columns and row counts and a saved-queries list on the left, the raw Java exception still above the query, and the data source tucked into the sidebar",
    },
    description:
      "First bet: make the schema visible and queries reusable. Testing showed engineers now found the table but still mistyped columns and lost track of which data source they were on.",
  },
  {
    step: "V3",
    name: "Autocomplete and plain errors",
    media: {
      src: autocompleteErrors,
      alt: "V3 of the SQL editor: column autocomplete open in the query, the data source picker next to Run, and a plain-language error suggesting the correct column name",
    },
    description:
      "Added autocomplete, the data source next to Run and plain-language errors. The remaining stumble: not knowing whether a long run was working or stuck.",
  },
  {
    step: "Final",
    name: "Run ⇄ Cancel",
    media: {
      src: runningCancel,
      alt: "Final version of the SQL editor: a query running, with Run turned into Cancel and a live timer",
    },
    description: "Run ⇄ Cancel with a live timer, plus autosave, closed that gap.",
  },
];

const runStates = ["Idle", "Running", "Slow", "Cancelled", "Done / Failed"];

const nextSteps = [
  "Track time-to-first-query for new users, not just monthly actives.",
  "Revisit the deferred features, starting with query variables, which were the most requested.",
];

const impactStats = [
  {
    value: "~20 hrs/month",
    label:
      "returned to our team: requests to run queries for others dropped from ~12 a week to ~3",
  },
  {
    value: "0",
    label: "lost queries in the first quarter, down from 2–3 complaints a month",
  },
  {
    value: "~15",
    label: "destructive queries stopped by the role check, with no data incidents",
  },
  {
    value: "1 → 5 teams",
    label: "8 engineers from 4 other teams became regular users (+60% adoption)",
    showsTeamDots: true,
  },
];

const estimateNotes = [
  "Hours returned = drop in weekly requests (~12 → ~3, from our team channel) × ~30 min per request × ~4.3 weeks.",
  "Time to answer = typical wait for our team to pick up a request vs time to run it self-serve.",
  "Lost queries = complaints in our team channel and bug tracker, before vs the first quarter after autosave.",
  "Destructive queries stopped = role-check block events in the first quarter.",
  "Adoption = monthly active query users ÷ engineers with data access across the 5 teams (~65). Compares 30 days before release with days 31–60 after. 13 → 21 users (20% → 32%).",
];

const TEAMS_BEFORE = 1;
const TEAMS_AFTER = 5;

const establishedToolTakeaways = [
  {
    name: "JetBrains DataGrip",
    screenshot: {
      src: datagripConsole,
      alt: "DataGrip query console with a Run button above the editor and a result grid below",
    },
    took: "⌘↵ runs the selection, or the statement under the caret.",
    left: "Separate tabs for grid, output and plan. Too heavy for our users.",
  },
  {
    name: "Snowflake Snowsight",
    screenshot: {
      src: snowsightWorksheet,
      alt: "Snowsight worksheet with role, warehouse, database and schema pickers in the bar beside Run",
    },
    took: "The database context sits right next to Run.",
    left: "Four context dropdowns. One data source picker is enough.",
  },
  {
    name: "Metabase",
    screenshot: {
      src: metabaseSqlEditor,
      alt: "Metabase native SQL editor with a database picker, a short query and a plain result table",
    },
    took: "Errors and empty states written the way a person talks.",
    left: "Built for questions, not for people who write heavy SQL.",
  },
  {
    name: "DBeaver",
    screenshot: {
      src: dbeaverSqlEditor,
      alt: "DBeaver SQL editor with a column of tool icons, a filter bar and a dense result grid",
    },
    took: "A confirm step before destructive SQL, made role-aware.",
    left: "A toolbar so dense that everything lives behind right-click.",
  },
];

const insights = [
  {
    headline: "People can't query what they can't find.",
    response:
      "Schema tree with search and row counts, alias-aware autocomplete, click a name to insert it.",
  },
  {
    headline: "Losing a query once is enough to stop trusting the tool.",
    response:
      "Tabs that survive navigation, autosave every few seconds, version history with authors.",
  },
  {
    headline: "A frozen run causes the refresh that loses the work.",
    response:
      "Run turns into Cancel, with a timer and rows scanned. A slow banner appears after 20 seconds.",
  },
  {
    headline: "Errors made sense only to the people who built the console.",
    response:
      "One plain-language line first, a squiggle on the failing token, go to line. Raw output stays one click away.",
  },
  {
    headline: "Silent limits turn into wrong decisions.",
    response:
      "Raise the grid cap to 1,000 rows and state it, export the full result as a job, explain why a query returned nothing.",
  },
  {
    headline: "Context and permissions stayed invisible until it was too late.",
    response:
      "Data source and role next to Run. A role check before the run: block read-only users, warn admins.",
  },
];

const stickyNoteTones = [
  "bg-[var(--sticky-yellow)]",
  "bg-[var(--sticky-pink)]",
  "bg-[var(--sticky-blue)]",
  "bg-[var(--sticky-green)]",
  "bg-[var(--sticky-orange)]",
];

const principles = [
  "Never lose work",
  "Always show state",
  "Plain words first",
  "Safe by default, role-aware",
  "Say the limit",
];

const edgeCaseGroups = [
  {
    title: "When the run fails",
    items: [
      {
        src: sqlError,
        alt: "Failed query with a plain-language error and a squiggle under the misspelled column",
        title: "SQL error",
        description: "A squiggle on the token and a one-click jump to the line.",
      },
      {
        src: readOnlyBlocked,
        alt: "Dialog stopping a DELETE statement before it runs on a read-only connection",
        title: "Read-only role",
        description: "The DELETE is stopped before it runs, and nothing changes.",
      },
      {
        src: slowQuery,
        alt: "Banner explaining a query is taking longer than usual, with options to keep waiting, cancel or view the plan",
        title: "Slow query",
        description: "A banner with the likely cause, after 20 seconds.",
      },
      {
        src: zeroRows,
        alt: "Empty result state explaining why no rows matched and suggesting valid filter values",
        title: "0 rows",
        description: "Say why, and show the values that do exist.",
      },
    ],
  },
  {
    title: "Recovery and safety",
    items: [
      {
        src: connectionLost,
        alt: "Banner showing the connection was lost while edits are kept on the device",
        title: "Connection lost",
        description: "Edits are kept locally while it reconnects.",
      },
      {
        src: unsavedTab,
        alt: "Dialog asking whether to save changes before closing a tab",
        title: "Unsaved tab",
        description: "Closing a tab with unsaved changes asks first.",
      },
      {
        src: hugeResult,
        alt: "Results grid showing the first 1,000 of 248,301 rows with an option to export everything",
        title: "Huge result",
        description:
          "Grid cap raised to 1,000 rows and stated on the grid, with a full-result export.",
      },
      {
        src: runningCancel,
        alt: "Query running with the Run button turned into Cancel and a live timer",
        title: "Running",
        description: "Run turns into Cancel, with a live timer.",
      },
    ],
  },
];

const shippedItems = [
  "Tabs with autosave and version history",
  "Schema tree with search, row counts and alias-aware autocomplete",
  "Run ⇄ Cancel with a timer, rows scanned and a slow-query banner",
  "Plain-language errors with a squiggle on the failing token",
  "A role check before any query runs",
  "Grid cap raised to 1,000 rows and stated on the grid, with a full-result export",
];

const deferredItems = [
  "Results → charts",
  "Scheduled email reports",
  "Query variables like {{start_date}}",
  "Comparing and restoring versions",
  "Column stats in result headers",
];

// EDIT: swap copy and imagery for your own version of this story.
export default function CaseStudySqlEditor() {
  const navigate = useNavigate();
  const scrollContainerRef = useRef(null);
  const [lightboxImage, setLightboxImage] = useState(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !lightboxImage) navigate("/");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navigate, lightboxImage]);

  // Only the overview enters; the rest of the page sits still while scrolling.
  const { fadeUp, mediaFadeUp, headingMask, headingRise } = useCaseStudyMotion(
    scrollContainerRef,
    {
      revealDuration: 0.3,
      revealMargin: "0px 0px -10% 0px",
      revealAmount: "some",
      skipRevealWhenReducedMotion: true,
    },
  );

  const openLightbox = (media) =>
    setLightboxImage({ src: media.src, alt: media.alt });

  const renderHeading = (text) => <h2 className={CS_HEADING_CLASS}>{text}</h2>;

  const renderSubheading = (text) => (
    <h3 className="text-[20px] leading-[1.2] font-bold text-cs-fg max-lg:text-[18px]">
      {text}
    </h3>
  );

  const renderCardTitle = (text) => (
    <h4 className="text-[18px] leading-[1.25] font-bold text-cs-fg">{text}</h4>
  );

  const renderStatGrid = (stats) => (
    <div className="grid grid-cols-1 gap-y-[34px] sm:grid-cols-[repeat(2,minmax(0,max-content))] sm:gap-x-[54px] sm:gap-y-[54px] xl:gap-x-[114px]">
      {stats.map((stat) => (
        <div key={stat.label} className="flex min-w-0 flex-col">
          <p className={CS_STAT_VALUE_CLASS}>{stat.value}</p>
          <p className={`${MUTED_TEXT_CLASS} relative flex items-center gap-[8px]`}>
            {stat.label}
            {stat.tooltip && (
              <InfoTooltip label={`What "${stat.label}" means`}>
                {stat.tooltip}
              </InfoTooltip>
            )}
          </p>
        </div>
      ))}
    </div>
  );

  const renderZoomableImage = (media, { lazy = true } = {}) => (
    <button
      type="button"
      onClick={() => openLightbox(media)}
      aria-label={`Open full preview: ${media.alt}`}
      className={`group ${CS_MEDIA_PANEL_CLASS}`}
    >
      <img
        src={media.src}
        alt={media.alt}
        loading={lazy ? "lazy" : undefined}
        className="block h-auto w-full transition-transform duration-300 ease-cs-out group-hover:scale-[1.02]"
      />
    </button>
  );

  const backArrow = (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-full"
    >
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={scrollContainerRef}
        role="dialog"
        aria-modal="true"
        aria-label="SQL Editor case study"
        className="pointer-events-auto fixed inset-0 z-[1000] overflow-y-auto overflow-x-clip bg-cs-bg font-lato text-cs-fg antialiased"
      >
        <header className="liquid-glass relative z-10 border-b border-border">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-[16px] px-[24px] py-[12px] lg:px-[84px]">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-[8px] rounded-full border border-border bg-surface pr-[16px] pl-[12px] text-[14px] font-medium text-ink transition-[transform,border-color] duration-150 ease-cs-out hover:-translate-x-[2px] hover:border-border-strong active:scale-[0.98]"
            >
              <span className="inline-flex size-4 shrink-0">{backArrow}</span>
              Back to Profile
            </button>
          </div>
        </header>

        <div className="mx-auto grid max-w-[1440px] px-[24px] pt-[56px] pb-[120px] lg:grid-cols-[198px_minmax(0,1fr)] lg:px-[84px] lg:pt-[72px] lg:pb-[160px]">
          <aside className="hidden lg:block">
            <div className="sticky top-[72px] flex flex-col gap-[34px]">
              <button
                type="button"
                onClick={() => navigate("/")}
                className="group flex cursor-pointer items-center gap-[8px] text-[14px] text-cs-fg/60 transition-colors duration-[240ms] ease-cs-out hover:text-cs-fg"
              >
                <span className="inline-flex size-[18px] shrink-0 transition-transform duration-[160ms] ease-cs-out group-hover:-translate-x-0.5">
                  {backArrow}
                </span>
                Back
              </button>
              <CaseStudySectionNav
                sections={SECTIONS}
                scrollContainerRef={scrollContainerRef}
                highlightMostVisible
              />
            </div>
          </aside>

          <main className="flex min-w-0 flex-col gap-[144px] max-lg:gap-[94px]">
            {/* OVERVIEW */}
            <section
              id="overview"
              className="flex scroll-mt-[120px] flex-col gap-[64px] max-lg:gap-[34px]"
            >
              <div className="flex flex-col gap-[34px] max-lg:gap-[24px]">
                <div className="flex flex-col gap-[8px] max-lg:gap-[4px]">
                  <h1 className="text-[46px] leading-[1.2] font-bold text-cs-fg max-lg:text-[28px] max-lg:leading-normal">
                    <motion.span className="block overflow-hidden" {...headingMask}>
                      <motion.span className="block" {...headingRise}>
                        SQL Editor
                      </motion.span>
                    </motion.span>
                  </h1>
                  <motion.p
                    className="text-[24px] leading-[1.2] text-cs-fg/60 max-lg:text-[16px]"
                    {...fadeUp}
                  >
                    Turning our team&rsquo;s SQL console into a tool engineers
                    across the org could use
                  </motion.p>
                </div>

                <motion.p className={CS_BODY_CLASS} {...fadeUp}>
                  A redesign of the internal SQL console our team built for
                  itself, so engineers on any team with data access could find
                  the right table, run a query safely and{" "}
                  <span className={CS_HIGHLIGHT_CLASS}>
                    trust what came back, without asking us to run it.
                  </span>
                </motion.p>

                <motion.dl
                  className="flex flex-wrap items-start gap-x-[54px] gap-y-[18px]"
                  {...fadeUp}
                >
                  {projectMeta.map((meta) => (
                    <div key={meta.label} className="flex flex-col gap-[4px]">
                      <dt className="text-[14px] leading-[18px] text-cs-fg/60">
                        {meta.label}
                      </dt>
                      <dd className="m-0 text-[16px] leading-[22px] text-cs-fg">
                        {meta.value}
                      </dd>
                    </div>
                  ))}
                </motion.dl>

                <motion.p className={CS_BODY_CLASS} {...fadeUp}>
                  <span className="font-bold">My role.</span> {myRoleSummary}
                </motion.p>
              </div>

              <motion.div
                className="w-full max-w-[724px] overflow-hidden rounded-[14px] bg-cs-panel max-lg:rounded-[6px]"
                {...mediaFadeUp}
              >
                <img
                  src={finalEditor}
                  alt="The redesigned SQL editor with a schema tree, query tabs, a data source picker next to Run, and a results grid"
                  className="block h-auto w-full"
                />
              </motion.div>
            </section>

            {/* AT A GLANCE: CHALLENGE + SCOPE */}
            <div className="flex flex-col gap-y-[64px] max-lg:gap-y-[44px]">
              <section
                id="challenge"
                className="flex scroll-mt-[48px] flex-col gap-y-[64px] max-lg:gap-y-[44px]"
              >
                {glanceSteps.map((step, index) => (
                  <div
                    key={step.label}
                    className="flex flex-col gap-y-[64px] max-lg:gap-y-[44px]"
                  >
                    {index > 0 && (
                      <div aria-hidden="true" className="h-px w-full bg-cs-divider" />
                    )}
                    <div className={CS_SUMMARY_ROW_CLASS}>
                      {renderHeading(step.label)}
                      <div className={CS_SUMMARY_VALUE_CLASS}>
                        <p className={CS_BODY_CLASS}>
                          <span className={CS_HIGHLIGHT_CLASS}>
                            {step.headline}
                          </span>{" "}
                          {step.detail}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </section>

              <div aria-hidden="true" className="h-px w-full bg-cs-divider" />

              <section
                id="scope"
                className={`${CS_SUMMARY_ROW_CLASS} scroll-mt-[48px] max-lg:gap-y-[24px]`}
              >
                {renderHeading("Scope")}
                <div className={CS_SUMMARY_VALUE_CLASS}>
                  {renderStatGrid(scopeStats)}
                </div>
              </section>
            </div>

            {/* PROBLEM */}
            <section id="problem" className={CS_SECTION_CLASS}>
              <div className={CS_SECTION_HEAD_CLASS}>
                {renderHeading(
                  "The console worked for our team, and almost no one else",
                )}
                <p className={CS_BODY_CLASS}>
                  We built the SQL console for ourselves, around our own
                  knowledge of the schema, the table names and the
                  console&rsquo;s quirks. Engineers on other teams
                  couldn&rsquo;t find their way around it, so they avoided it
                  or asked us to run queries for them.
                </p>
              </div>

              <blockquote className="m-0 max-w-[724px] border-l-[3px] border-accent pl-[24px] text-[24px] leading-[1.3] text-cs-fg max-lg:text-[18px]">
                Even for our team, the worst failure wasn&rsquo;t a missing
                feature: a frozen run with no cancel made people refresh, and
                the refresh wiped their query.
              </blockquote>
            </section>

            {/* RESEARCH */}
            <section id="research" className={CS_SECTION_CLASS}>
              <div className={CS_SECTION_HEAD_CLASS}>
                {renderHeading(
                  "What transfers from established SQL tools to an engineer who doesn't know our schema?",
                )}
                <p className={CS_BODY_CLASS}>
                  Each tool solved one of our problems well, but each assumed an
                  expert. The research kept the mechanics that make desktop SQL
                  tools fast and dropped the density that makes them
                  intimidating.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-[24px] md:grid-cols-2">
                {establishedToolTakeaways.map((tool) => (
                  <div key={tool.name} className={CARD_CLASS}>
                    <div className={CARD_MEDIA_CLASS}>
                      {renderZoomableImage(tool.screenshot)}
                    </div>
                    <h3 className="text-[20px] leading-[1.2] font-bold text-cs-fg">
                      {tool.name}
                    </h3>
                    <dl className="m-0 flex flex-col gap-[12px]">
                      <div className="flex flex-col gap-[4px]">
                        <dt className="text-[14px] leading-[18px] text-cs-fg/60">
                          We took
                        </dt>
                        <dd className="m-0 text-[16px] leading-[26px] text-cs-fg max-lg:text-[14px] max-lg:leading-[22px]">
                          {tool.took}
                        </dd>
                      </div>
                      <div className="flex flex-col gap-[4px]">
                        <dt className="text-[14px] leading-[18px] text-cs-fg/60">
                          We left
                        </dt>
                        <dd className="m-0 text-[16px] leading-[26px] text-cs-fg max-lg:text-[14px] max-lg:leading-[22px]">
                          {tool.left}
                        </dd>
                      </div>
                    </dl>
                  </div>
                ))}
              </div>
            </section>

            {/* PROCESS: insights to principles */}
            <section id="process" className={CS_SECTION_CLASS}>
              <div className={CS_SECTION_HEAD_CLASS}>
                {renderHeading("Process")}
                <p className={CS_BODY_CLASS}>
                  Requests to our team, journey breakpoints and notes on
                  established SQL tools clustered into six insights. Each one
                  became a design response, and together they set the
                  principles used to settle trade-offs in review.
                </p>
              </div>

              <ol className="m-0 grid list-none grid-cols-1 gap-x-[32px] gap-y-[44px] px-[6px] pt-[12px] pb-0 md:grid-cols-2 lg:grid-cols-3 max-lg:gap-y-[36px]">
                {insights.map((insight, index) => (
                  <li
                    key={insight.headline}
                    className={`relative flex min-h-[290px] flex-col gap-[14px] rounded-[3px] px-[28px] pt-[34px] pb-[28px] shadow-[0_1px_1px_rgb(0_0_0/0.05),0_14px_22px_-14px_rgb(0_0_0/0.35)] max-lg:min-h-0 max-lg:px-[24px] max-lg:pt-[30px] max-lg:pb-[24px] ${stickyNoteTones[index % stickyNoteTones.length]}`}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -top-[11px] left-1/2 h-[22px] w-[84px] -translate-x-1/2 bg-cs-panel/70 shadow-[0_1px_2px_rgb(0_0_0/0.06)]"
                    />
                    <span className="text-[13px] leading-none font-bold tracking-[0.08em] text-cs-fg/60 tabular-nums">
                      #{String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 className="text-[20px] leading-[1.25] font-bold text-cs-fg max-lg:text-[18px]">
                      {insight.headline}
                    </h3>
                    <p className="m-0 mt-auto border-t border-dashed border-cs-fg/20 pt-[14px] text-[16px] leading-[25px] text-cs-fg/75 max-lg:text-[14px] max-lg:leading-[22px]">
                      {insight.response}
                    </p>
                  </li>
                ))}
              </ol>

              <div className="flex flex-col gap-[16px]">
                {renderSubheading("Principles")}
                <ul className="m-0 flex list-none flex-wrap gap-[10px] p-0">
                  {principles.map((principle) => (
                    <li
                      key={principle}
                      className="rounded-full border border-cs-divider px-[16px] py-[8px] text-[15px] leading-[20px] text-cs-fg"
                    >
                      {principle}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col gap-[24px]">
                <div className="flex flex-col gap-[14px]">
                  {renderSubheading("Design evolution")}
                  <ol
                    aria-label="Design progression"
                    className="m-0 flex list-none flex-wrap items-center gap-[8px] p-0"
                  >
                    {designVersions.map((version, index) => (
                      <li
                        key={version.step}
                        className="flex items-center gap-[8px]"
                      >
                        {index > 0 && (
                          <span
                            aria-hidden="true"
                            className="text-[14px] text-cs-fg/60"
                          >
                            →
                          </span>
                        )}
                        <span
                          className={cn(
                            CS_PILL_CLASS,
                            index === designVersions.length - 1 &&
                              "bg-cs-fg text-cs-frame",
                          )}
                        >
                          {version.step}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>

                <ol className="m-0 grid list-none grid-cols-1 items-start gap-[24px] p-0 md:grid-cols-2">
                  {designVersions.map((version) => (
                    <li key={version.step} className={CARD_CLASS}>
                      <div className={CARD_MEDIA_CLASS}>
                        {renderZoomableImage(version.media)}
                      </div>
                      {renderCardTitle(`${version.step} · ${version.name}`)}
                      <p className={CARD_TEXT_CLASS}>{version.description}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            {/* SOLUTION: edge cases */}
            <section id="solution" className={CS_SECTION_CLASS}>
              <div className={CS_SECTION_HEAD_CLASS}>
                {renderHeading("The solution")}
                <p className={CS_BODY_CLASS}>
                  The happy path was the easy part. Most of the design work went
                  into the moments the old console handled worst, so every
                  failure got a visible state and a next step.
                </p>
              </div>

              <div className="flex flex-col gap-[16px]">
                {renderSubheading("Run states")}
                <ol
                  aria-label="Run states, in order"
                  className="m-0 flex list-none flex-wrap items-center gap-[10px] p-0"
                >
                  {runStates.map((runState, index) => (
                    <li key={runState} className="flex items-center gap-[10px]">
                      {index > 0 && (
                        <span
                          aria-hidden="true"
                          className="text-[15px] text-cs-fg/60"
                        >
                          →
                        </span>
                      )}
                      <span className="rounded-full border border-cs-divider px-[16px] py-[8px] text-[15px] leading-[20px] whitespace-nowrap text-cs-fg">
                        {runState}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              {edgeCaseGroups.map((group) => (
                <div key={group.title} className="flex flex-col gap-[24px]">
                  {renderSubheading(group.title)}
                  <div className="grid grid-cols-1 items-start gap-[24px] sm:grid-cols-2">
                    {group.items.map((item) => (
                      <div key={item.title} className={CARD_CLASS}>
                        <div className={CARD_MEDIA_CLASS}>
                          {renderZoomableImage(item)}
                        </div>
                        {renderCardTitle(item.title)}
                        <p className={CARD_TEXT_CLASS}>{item.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </section>

            {/* OUTCOME */}
            <section id="outcome" className={CS_SECTION_CLASS}>
              <div className={CS_SECTION_HEAD_CLASS}>
                {renderHeading("Shipped the foundations first")}
                <p className={CS_BODY_CLASS}>
                  Charts, scheduled reports and query variables were pushed out
                  of the first release: none of them mattered until engineers
                  trusted that a query wouldn&rsquo;t disappear. So the first
                  release focused on the basics: never lose work, then make
                  finding, running and reading results reliable. Everything else
                  waited until those held.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-[24px] md:grid-cols-2">
                <div className="flex flex-col gap-[16px] rounded-[14px] bg-cs-frame p-[28px] max-lg:rounded-[6px] max-lg:p-[24px]">
                  {renderSubheading("What shipped")}
                  <ul className="m-0 flex list-disc flex-col gap-[8px] pl-[20px] text-[16px] leading-[26px] text-cs-fg max-lg:text-[14px] max-lg:leading-[22px]">
                    {shippedItems.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-col gap-[16px] rounded-[14px] bg-cs-panel p-[28px] max-lg:rounded-[6px] max-lg:p-[24px]">
                  {renderSubheading("Deliberately left for later")}
                  <ul className="m-0 flex list-disc flex-col gap-[8px] pl-[20px] text-[16px] leading-[26px] text-cs-fg/60 max-lg:text-[14px] max-lg:leading-[22px]">
                    {deferredItems.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* IMPACT */}
            <section id="impact" className={CS_SECTION_CLASS}>
              <div className={CS_SECTION_HEAD_CLASS}>
                {renderHeading("From our team’s utility to a shared tool")}
              </div>

              <div className="flex flex-col gap-[28px] rounded-[14px] bg-cs-frame p-[28px] max-lg:rounded-[6px] max-lg:p-[24px]">
                <div className="flex max-w-[724px] flex-col gap-[10px]">
                  <p className={cn(CS_HEADING_CLASS, "m-0")}>
                    Data questions answered in minutes, not a day
                  </p>
                  <p className={MUTED_TEXT_CLASS}>
                    Engineers on other teams stopped waiting on us. Four teams
                    adopted the editor without being told to.
                  </p>
                </div>

                <ul className="m-0 grid list-none grid-cols-1 gap-[16px] p-0 sm:grid-cols-2">
                  {impactStats.map((stat) => (
                    <li
                      key={stat.value}
                      className="flex min-w-0 flex-col gap-[10px] rounded-[10px] bg-cs-bg p-[24px] max-lg:p-[20px]"
                    >
                      <p
                        className={cn(
                          CS_STAT_VALUE_CLASS,
                          "m-0 lg:max-xl:text-[36px]",
                        )}
                      >
                        {stat.value}
                      </p>
                      <p className={MUTED_TEXT_CLASS}>{stat.label}</p>
                      {stat.showsTeamDots && (
                        <div
                          role="img"
                          aria-label={`${TEAMS_BEFORE} team before the redesign, ${TEAMS_AFTER} teams after`}
                          className="mt-auto flex flex-wrap items-end gap-x-[16px] gap-y-[8px] pt-[6px]"
                        >
                          <div className="flex flex-col items-start gap-[8px]">
                            <span className="text-[13px] leading-none text-cs-fg/60">
                              Before
                            </span>
                            <span className="flex gap-[6px]">
                              <span className="size-[14px] rounded-full bg-cs-fg" />
                            </span>
                          </div>
                          <span
                            aria-hidden="true"
                            className="text-[18px] leading-[14px] text-cs-fg/60"
                          >
                            →
                          </span>
                          <div className="flex flex-col items-start gap-[8px]">
                            <span className="text-[13px] leading-none text-cs-fg/60">
                              After
                            </span>
                            <span className="flex gap-[6px]">
                              {Array.from({ length: TEAMS_AFTER }, (_, index) => (
                                <span
                                  key={index}
                                  className={`size-[14px] rounded-full ${index === 0 ? "bg-cs-fg" : "bg-accent"}`}
                                />
                              ))}
                            </span>
                          </div>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>

                <div className="flex max-w-[724px] flex-col gap-[10px] border-t border-cs-divider pt-[24px]">
                  {renderSubheading("Beyond the editor")}
                  <p className={CS_BODY_CLASS}>
                    I set the principles the team used to settle trade-offs in
                    review, pushed to cut the first release down to the basics,
                    and turned the run-state and error patterns into components
                    that 2 other internal tools now use.
                  </p>
                </div>

                <details className="group border-t border-cs-divider pt-[12px]">
                  <summary className="flex min-h-[44px] w-fit cursor-pointer list-none items-center gap-[8px] text-[14px] leading-[22px] font-bold text-cs-fg [&::-webkit-details-marker]:hidden">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="size-[14px] transition-transform duration-200 ease-cs-out group-open:rotate-90"
                    >
                      <polyline points="9 6 15 12 9 18" />
                    </svg>
                    How we estimated
                  </summary>
                  <ul className="mt-[4px] mb-0 flex max-w-[724px] list-disc flex-col gap-[6px] pl-[40px] text-[14px] leading-[22px] text-cs-fg/60">
                    {estimateNotes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </details>
              </div>
            </section>

            {/* WHAT'S NEXT */}
            <section id="next" className={CS_SECTION_CLASS}>
              <div className={CS_SECTION_HEAD_CLASS}>
                {renderHeading("What I’d do next")}
                <ul className="m-0 flex max-w-[724px] list-disc flex-col gap-[8px] pl-[20px] text-[16px] leading-[26px] text-cs-fg max-lg:text-[14px] max-lg:leading-[22px]">
                  {nextSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ul>
              </div>
              <p className="m-0 text-[14px] leading-[22px] text-cs-fg/60">
                Tool screenshots in Research are from each vendor&rsquo;s public
                product pages and documentation.
              </p>
            </section>
          </main>
        </div>
      </div>

      {lightboxImage && (
        <ImageLightbox
          src={lightboxImage.src}
          alt={lightboxImage.alt}
          onClose={() => setLightboxImage(null)}
        />
      )}
    </MotionConfig>
  );
}

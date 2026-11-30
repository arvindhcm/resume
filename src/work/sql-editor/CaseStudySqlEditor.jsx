import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MotionConfig, motion } from "framer-motion";

import ImageLightbox from "../../components/ImageLightbox";
import CaseStudySectionNav from "../../components/CaseStudySectionNav";
import InfoTooltip from "../../components/InfoTooltip";
import { useCaseStudyMotion } from "../../lib/useCaseStudyMotion";
import {
  CS_BODY_CLASS,
  CS_CAPTION_CLASS,
  CS_HEADING_CLASS,
  CS_HIGHLIGHT_CLASS,
  CS_MEDIA_PANEL_CLASS,
  CS_MUTED_BODY_CLASS,
  CS_SECTION_CLASS,
  CS_SECTION_HEAD_CLASS,
  CS_STAT_VALUE_CLASS,
  CS_SUMMARY_ROW_CLASS,
  CS_SUMMARY_VALUE_CLASS,
} from "../../lib/caseStudyStyles";

import finalEditor from "./assets/finalEditor.webp";
import legacyConsole from "./assets/legacyConsole.webp";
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
];

// EDIT: role and team wording for this project
const projectMeta = [
  { label: "Role", value: "Product Designer" },
  { label: "Platform", value: "Zoho · in-product SQL editor" },
  { label: "Team", value: "1 designer · 3 devs · 1 PM" },
  { label: "Year", value: "2020" },
];

const glanceSteps = [
  {
    label: "Challenge",
    headline: "People with data questions couldn't answer them alone.",
    detail:
      "A flat list of 200+ tables, a plain textarea, runs that froze until a 60-second timeout, Java stack traces and a silent 500-row cap sent everyone back to engineering.",
  },
  {
    label: "Approach",
    headline: "Map the failure paths, not just the happy path.",
    detail:
      "Support tickets, a study of four competitor tools and end-to-end journeys for analysts, admins and support engineers kept surfacing the same breakpoints: finding, running, reading and trusting the result.",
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
      "Analyst, admin and support engineer, each traced from first step to last. For an analyst: open a saved query, change the date range, run it, export a CSV and share it with a lead. Mapping the whole flow exposed problems between steps, like a query vanishing after a trip to the Tickets page.",
  },
  { value: "4", label: "competitor tools studied" },
  { value: "8", label: "failure and recovery states designed" },
  { value: "5", label: "run states specified" },
];

const customerQuotes = [
  "I went to Tickets to check something and my query was gone.",
  "Page just hangs. I refreshed and lost everything.",
  "What does Position: 87 mean??",
  "CSV only had 500 rows. We sent wrong numbers to the client.",
  "Which database am I even on right now?",
];

const competitorTakeaways = [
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
    headline: "Errors were written for engineers, not for whoever has to fix them.",
    response:
      "One plain-language line first, a squiggle on the failing token, go to line. Raw output stays one click away.",
  },
  {
    headline: "Silent limits turn into wrong decisions.",
    response:
      "State the 1,000-row grid cap, export the full result as a job, explain why a query returned nothing.",
  },
  {
    headline: "Context and permissions stayed invisible until it was too late.",
    response:
      "Data source and role next to Run. A role check before the run: block read-only users, warn admins.",
  },
];

const stickyNoteStyles = [
  { tone: "bg-[var(--sticky-yellow)]", tilt: "rotate-[-1.6deg]" },
  { tone: "bg-[var(--sticky-pink)]", tilt: "rotate-[1.2deg]" },
  { tone: "bg-[var(--sticky-blue)]", tilt: "rotate-[-0.8deg]" },
  { tone: "bg-[var(--sticky-green)]", tilt: "rotate-[1.4deg]" },
  { tone: "bg-[var(--sticky-orange)]", tilt: "rotate-[-1.2deg]" },
  { tone: "bg-[var(--sticky-violet)]", tilt: "rotate-[0.9deg]" },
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
        caption: "SQL error: a squiggle on the token and a one-click jump to the line.",
      },
      {
        src: readOnlyBlocked,
        alt: "Dialog stopping a DELETE statement before it runs on a read-only connection",
        caption: "Read-only role: the DELETE is stopped before it runs, and nothing changes.",
      },
      {
        src: slowQuery,
        alt: "Banner explaining a query is taking longer than usual, with options to keep waiting, cancel or view the plan",
        caption: "Slow query: a banner with the likely cause, after 20 seconds.",
      },
      {
        src: zeroRows,
        alt: "Empty result state explaining why no rows matched and suggesting valid filter values",
        caption: "0 rows: say why, and show the values that do exist.",
      },
    ],
  },
  {
    title: "Recovery and safety",
    items: [
      {
        src: connectionLost,
        alt: "Banner showing the connection was lost while edits are kept on the device",
        caption: "Connection lost: edits are kept locally while it reconnects.",
      },
      {
        src: unsavedTab,
        alt: "Dialog asking whether to save changes before closing a tab",
        caption: "Closing a tab with unsaved changes asks first.",
      },
      {
        src: hugeResult,
        alt: "Results grid showing the first 1,000 of 248,301 rows with an option to export everything",
        caption: "Huge result: the grid states its cap and the export includes every row.",
      },
      {
        src: runningCancel,
        alt: "Query running with the Run button turned into Cancel and a live timer",
        caption: "Running: Run turns into Cancel, with a live timer.",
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
  "A stated grid cap with a full-result export",
];

const deferredItems = [
  "Results → charts",
  "Scheduled email reports",
  "Query variables like {{client}}",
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

  const { fadeUp, mediaFadeUp, headingMask, headingRise, dividerGrow } =
    useCaseStudyMotion(scrollContainerRef);

  const openLightbox = (media) =>
    setLightboxImage({ src: media.src, alt: media.alt });

  const renderHeading = (text, Tag = "h2") => (
    <Tag className={CS_HEADING_CLASS}>
      <motion.span className="block overflow-hidden" {...headingMask}>
        <motion.span className="block" {...headingRise}>
          {text}
        </motion.span>
      </motion.span>
    </Tag>
  );

  const renderSubheading = (text) => (
    <h3 className="text-[20px] leading-[1.2] font-bold text-cs-fg max-lg:text-[18px]">
      {text}
    </h3>
  );

  const renderStatGrid = (stats) => (
    <div className="grid grid-cols-1 gap-y-[34px] sm:grid-cols-[max-content_max-content] sm:gap-x-[114px] sm:gap-y-[54px] max-lg:sm:gap-x-[54px]">
      {stats.map((stat) => (
        <motion.div key={stat.label} className="flex flex-col" {...fadeUp}>
          <p className={CS_STAT_VALUE_CLASS}>{stat.value}</p>
          <p className={`${CS_MUTED_BODY_CLASS} relative flex items-center gap-[8px]`}>
            {stat.label}
            {stat.tooltip && (
              <InfoTooltip label={`What "${stat.label}" means`}>
                {stat.tooltip}
              </InfoTooltip>
            )}
          </p>
        </motion.div>
      ))}
    </div>
  );

  const renderZoomableImage = (media, { lazy = true } = {}) => (
    <button
      type="button"
      onClick={() => openLightbox(media)}
      aria-label={`Open full preview: ${media.alt}`}
      className={`${CS_MEDIA_PANEL_CLASS} transition-opacity duration-150 hover:opacity-90`}
    >
      <img
        src={media.src}
        alt={media.alt}
        loading={lazy ? "lazy" : undefined}
        className="block h-auto w-full"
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
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-[16px] px-[24px] py-[16px] lg:px-[84px]">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="inline-flex cursor-pointer items-center gap-[8px] rounded-full border border-border bg-surface py-[9px] pr-[16px] pl-[12px] text-[14px] font-medium text-ink transition-[transform,border-color] duration-150 ease-[ease] hover:-translate-x-[2px] hover:border-border-strong"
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
                className="group flex cursor-pointer items-center gap-[8px] text-[14px] text-cs-fg-muted transition-colors duration-[240ms] ease-cs-out hover:text-cs-fg"
              >
                <span className="inline-flex size-[18px] shrink-0 transition-transform duration-[160ms] ease-cs-out group-hover:-translate-x-0.5">
                  {backArrow}
                </span>
                Back
              </button>
              <CaseStudySectionNav
                sections={SECTIONS}
                scrollContainerRef={scrollContainerRef}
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
                    className="text-[24px] leading-[1.2] text-cs-fg-muted max-lg:text-[16px]"
                    {...fadeUp}
                  >
                    Turning a fragile SQL console into an editor analysts could
                    trust
                  </motion.p>
                </div>

                <motion.p className={CS_BODY_CLASS} {...fadeUp}>
                  A redesign of Zoho&rsquo;s in-product SQL console, so analysts,
                  admins and support engineers could find the right table, run a
                  query safely and{" "}
                  <span className={CS_HIGHLIGHT_CLASS}>
                    trust what came back, without pulling in engineering.
                  </span>
                </motion.p>

                <motion.dl
                  className="flex flex-wrap items-start gap-x-[54px] gap-y-[18px]"
                  {...fadeUp}
                >
                  {projectMeta.map((meta) => (
                    <div key={meta.label} className="flex flex-col gap-[4px]">
                      <dt className="text-[14px] leading-[18px] text-cs-fg-muted">
                        {meta.label}
                      </dt>
                      <dd className="m-0 text-[16px] leading-[22px] text-cs-fg">
                        {meta.value}
                      </dd>
                    </div>
                  ))}
                </motion.dl>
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
                      <motion.div
                        aria-hidden="true"
                        className="h-px w-full origin-left bg-cs-divider"
                        {...dividerGrow}
                      />
                    )}
                    <div className={CS_SUMMARY_ROW_CLASS}>
                      {renderHeading(step.label)}
                      <div className={CS_SUMMARY_VALUE_CLASS}>
                        <motion.p className={CS_BODY_CLASS} {...fadeUp}>
                          <span className={CS_HIGHLIGHT_CLASS}>
                            {step.headline}
                          </span>{" "}
                          {step.detail}
                        </motion.p>
                      </div>
                    </div>
                  </div>
                ))}
              </section>

              <motion.div
                aria-hidden="true"
                className="h-px w-full origin-left bg-cs-divider"
                {...dividerGrow}
              />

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
                  "The console worked for engineers, and almost no one else",
                )}
                <motion.div className="flex flex-col gap-[16px]" {...fadeUp}>
                  <p className={CS_BODY_CLASS}>
                    The SQL console was the only way to answer a data question
                    inside the product. Analysts needed it for weekly SLA
                    reports, admins for auditing access, and support engineers
                    for tickets like &ldquo;the client says this number is
                    wrong.&rdquo; Most of them couldn&rsquo;t get far without
                    asking engineering for a table name.
                  </p>
                  <p className={CS_BODY_CLASS}>
                    Support tickets told the rest of the story. The most
                    damaging failure wasn&rsquo;t a missing feature:{" "}
                    <span className={CS_HIGHLIGHT_CLASS}>
                      a frozen run with no cancel made people refresh, and the
                      refresh wiped their query.
                    </span>
                  </p>
                </motion.div>
              </div>

              <motion.figure className="m-0" {...mediaFadeUp}>
                <div className="max-w-[724px]">
                  {renderZoomableImage({
                    src: legacyConsole,
                    alt: "The legacy SQL console showing a raw Java exception above the query editor",
                  })}
                </div>
                <figcaption className={CS_CAPTION_CLASS}>
                  The legacy console. Errors arrived as raw Java exceptions,
                  down to &ldquo;Position: 87&rdquo;.
                </figcaption>
              </motion.figure>

              <div className="flex flex-col gap-[18px]">
                <motion.ul
                  className="m-0 grid list-none grid-cols-1 gap-[16px] p-0 sm:grid-cols-2 lg:grid-cols-3"
                  {...fadeUp}
                >
                  {customerQuotes.map((quote) => (
                    <li
                      key={quote}
                      className="rounded-[14px] bg-cs-panel p-[24px] text-[18px] leading-[1.4] text-cs-fg max-lg:rounded-[6px] max-lg:p-[20px] max-lg:text-[16px]"
                    >
                      &ldquo;{quote}&rdquo;
                    </li>
                  ))}
                </motion.ul>
                <p className={CS_CAPTION_CLASS}>
                  Paraphrased from desk tickets and support calls.
                </p>
              </div>
            </section>

            {/* RESEARCH */}
            <section id="research" className={CS_SECTION_CLASS}>
              <div className={CS_SECTION_HEAD_CLASS}>
                {renderHeading(
                  "Four mature tools, one question: what transfers to someone who isn't a SQL expert?",
                )}
                <motion.p className={CS_BODY_CLASS} {...fadeUp}>
                  Each tool solved one of our problems well, but each assumed an
                  expert. The research kept the mechanics that make desktop SQL
                  tools fast and dropped the density that makes them
                  intimidating.
                </motion.p>
              </div>

              <div>
                <div className="grid grid-cols-1 gap-[24px] md:grid-cols-2">
                  {competitorTakeaways.map((tool) => (
                    <motion.div
                      key={tool.name}
                      className="flex flex-col gap-[16px] rounded-[14px] bg-cs-panel p-[28px] max-lg:rounded-[6px] max-lg:p-[24px]"
                      {...fadeUp}
                    >
                      <div className="overflow-hidden rounded-[8px] border border-black/5">
                        {renderZoomableImage(tool.screenshot)}
                      </div>
                      <h3 className="text-[20px] leading-[1.2] font-bold text-cs-fg">
                        {tool.name}
                      </h3>
                      <dl className="m-0 flex flex-col gap-[12px]">
                        <div className="flex flex-col gap-[4px]">
                          <dt className="text-[14px] leading-[18px] text-cs-fg-muted">
                            We took
                          </dt>
                          <dd className="m-0 text-[16px] leading-[26px] text-cs-fg max-lg:text-[14px] max-lg:leading-[22px]">
                            {tool.took}
                          </dd>
                        </div>
                        <div className="flex flex-col gap-[4px]">
                          <dt className="text-[14px] leading-[18px] text-cs-fg-muted">
                            We left
                          </dt>
                          <dd className="m-0 text-[16px] leading-[26px] text-cs-fg max-lg:text-[14px] max-lg:leading-[22px]">
                            {tool.left}
                          </dd>
                        </div>
                      </dl>
                    </motion.div>
                  ))}
                </div>
                <p className={CS_CAPTION_CLASS}>
                  Screenshots from each vendor's public product pages and
                  documentation.
                </p>
              </div>
            </section>

            {/* PROCESS — insights to principles */}
            <section id="process" className={CS_SECTION_CLASS}>
              <div className={CS_SECTION_HEAD_CLASS}>
                {renderHeading("Process")}
                <motion.p className={CS_BODY_CLASS} {...fadeUp}>
                  Ticket quotes, journey breakpoints and competitor notes
                  clustered into six insights. Each one became a design
                  response, and together they set the principles used to settle
                  trade-offs in review.
                </motion.p>
              </div>

              <ol className="m-0 grid list-none grid-cols-1 gap-x-[32px] gap-y-[44px] px-[6px] pt-[12px] pb-0 md:grid-cols-2 lg:grid-cols-3 max-lg:gap-y-[36px]">
                {insights.map((insight, index) => {
                  const noteStyle =
                    stickyNoteStyles[index % stickyNoteStyles.length];
                  return (
                    <motion.li
                      key={insight.headline}
                      className={`relative flex min-h-[290px] flex-col gap-[14px] rounded-[3px] px-[28px] pt-[34px] pb-[28px] shadow-[0_1px_1px_rgb(0_0_0/0.05),0_14px_22px_-14px_rgb(0_0_0/0.35)] transition-[rotate,translate,box-shadow] duration-300 ease-cs-out hover:-translate-y-[4px] hover:rotate-0 hover:shadow-[0_1px_1px_rgb(0_0_0/0.05),0_22px_30px_-16px_rgb(0_0_0/0.4)] max-lg:min-h-0 max-lg:px-[24px] max-lg:pt-[30px] max-lg:pb-[24px] ${noteStyle.tone} ${noteStyle.tilt}`}
                      {...fadeUp}
                    >
                      <span
                        aria-hidden="true"
                        className="absolute -top-[11px] left-1/2 h-[22px] w-[84px] -translate-x-1/2 rotate-[-3deg] bg-cs-panel/70 shadow-[0_1px_2px_rgb(0_0_0/0.06)]"
                      />
                      <span className="text-[13px] leading-none font-bold tracking-[0.08em] text-cs-fg/50 tabular-nums">
                        #{String(index + 1).padStart(2, "0")}
                      </span>
                      <h3 className="text-[20px] leading-[1.25] font-bold text-cs-fg max-lg:text-[18px]">
                        {insight.headline}
                      </h3>
                      <p className="m-0 mt-auto border-t border-dashed border-cs-fg/20 pt-[14px] text-[16px] leading-[25px] text-cs-fg/75 max-lg:text-[14px] max-lg:leading-[22px]">
                        {insight.response}
                      </p>
                    </motion.li>
                  );
                })}
              </ol>

              <motion.div className="flex flex-col gap-[16px]" {...fadeUp}>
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
              </motion.div>
            </section>

            {/* SOLUTION — edge cases */}
            <section id="solution" className={CS_SECTION_CLASS}>
              <div className={CS_SECTION_HEAD_CLASS}>
                {renderHeading("The solution")}
                <motion.p className={CS_BODY_CLASS} {...fadeUp}>
                  The happy path was the easy part. Most of the design work went
                  into the moments the old console handled worst, so every
                  failure got a visible state and a next step.
                </motion.p>
              </div>

              {edgeCaseGroups.map((group) => (
                <div key={group.title} className="flex flex-col gap-[24px]">
                  <motion.div {...fadeUp}>
                    {renderSubheading(group.title)}
                  </motion.div>
                  <div className="grid grid-cols-1 items-start gap-x-[24px] gap-y-[44px] sm:grid-cols-2 max-lg:gap-y-[34px]">
                    {group.items.map((item) => (
                      <motion.figure
                        key={item.caption}
                        className="m-0"
                        {...mediaFadeUp}
                      >
                        {renderZoomableImage(item)}
                        <figcaption className={CS_CAPTION_CLASS}>
                          {item.caption}
                        </figcaption>
                      </motion.figure>
                    ))}
                  </div>
                </div>
              ))}
            </section>

            {/* OUTCOME */}
            <section id="outcome" className={CS_SECTION_CLASS}>
              <div className={CS_SECTION_HEAD_CLASS}>
                {renderHeading("Shipped the foundations first")}
                <motion.p className={CS_BODY_CLASS} {...fadeUp}>
                  After a realignment with PM, the first release focused on the
                  basics: never lose work first, then make finding, running and
                  reading results reliable. Everything else waited until those
                  held.
                </motion.p>
              </div>

              <div className="grid grid-cols-1 gap-[24px] md:grid-cols-2">
                <motion.div
                  className="flex flex-col gap-[16px] rounded-[14px] bg-cs-frame p-[28px] max-lg:rounded-[6px] max-lg:p-[24px]"
                  {...fadeUp}
                >
                  {renderSubheading("What shipped")}
                  <ul className="m-0 flex list-disc flex-col gap-[8px] pl-[20px] text-[16px] leading-[26px] text-cs-fg max-lg:text-[14px] max-lg:leading-[22px]">
                    {shippedItems.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </motion.div>
                <motion.div
                  className="flex flex-col gap-[16px] rounded-[14px] bg-cs-panel p-[28px] max-lg:rounded-[6px] max-lg:p-[24px]"
                  {...fadeUp}
                >
                  {renderSubheading("Deliberately left for later")}
                  <ul className="m-0 flex list-disc flex-col gap-[8px] pl-[20px] text-[16px] leading-[26px] text-cs-fg-muted max-lg:text-[14px] max-lg:leading-[22px]">
                    {deferredItems.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </motion.div>
              </div>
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

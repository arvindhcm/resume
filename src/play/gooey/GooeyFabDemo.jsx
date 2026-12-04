import { useEffect, useRef, useState } from "react";
import "./gooey-fab/gooey-fab.js";
import desertBackground from "./assets/desertBlur.jpg";

const SPEED_OPTIONS = [
  { value: "1", label: "1×" },
  { value: "0.5", label: "½×" },
  { value: "0.25", label: "¼×" },
];
const TAB_LABELS = { calendar: "Calendar", people: "People" };
const TOAST_DURATION_MS = 1400;
// Mirror gooey-fab.js's open/close durations at 1× so holds start once the
// goo has settled at any speed.
const FAB_OPEN_DURATION_MS = 1000;
const FAB_CLOSE_DURATION_MS = 850;
const AUTOPLAY_START_DELAY_MS = 900;
const AUTOPLAY_OPEN_HOLD_MS = 1600;
const AUTOPLAY_CLOSED_HOLD_MS = 1400;
const AUTOPLAY_IDLE_BEFORE_RESUME_MS = 4000;
const AUTOPLAY_PAUSED_RECHECK_MS = 500;

export default function GooeyFabDemo({ isActive = true }) {
  const containerRef = useRef(null);
  const fabRef = useRef(null);
  const [speed, setSpeed] = useState("1");
  const [toast, setToast] = useState({ text: "", isVisible: false });

  useEffect(() => {
    const fab = fabRef.current;
    if (!fab) return;
    let hideTimer = 0;
    const showToast = (text) => {
      setToast({ text, isVisible: true });
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(
        () => setToast((current) => ({ ...current, isVisible: false })),
        TOAST_DURATION_MS,
      );
    };
    const handleAction = (event) => showToast(event.detail.label);
    const handleTab = (event) =>
      showToast(TAB_LABELS[event.detail.id] ?? event.detail.id);

    fab.addEventListener("gooey-action", handleAction);
    fab.addEventListener("gooey-tab", handleTab);
    return () => {
      fab.removeEventListener("gooey-action", handleAction);
      fab.removeEventListener("gooey-tab", handleTab);
      window.clearTimeout(hideTimer);
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const fab = fabRef.current;
    if (!container || !fab) return;
    if (!isActive) {
      if (fab.isOpen) fab.close();
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const speedFactor = parseFloat(speed) || 1;
    let autoplayTimer = 0;
    let isMouseOver = false;
    let lastInteractionAt = -Infinity;

    const isUserEngaged = () =>
      isMouseOver ||
      performance.now() - lastInteractionAt < AUTOPLAY_IDLE_BEFORE_RESUME_MS;

    const playNextStep = () => {
      if (document.hidden || isUserEngaged()) {
        autoplayTimer = window.setTimeout(playNextStep, AUTOPLAY_PAUSED_RECHECK_MS);
        return;
      }
      if (fab.isOpen) {
        fab.close();
        autoplayTimer = window.setTimeout(
          playNextStep,
          FAB_CLOSE_DURATION_MS / speedFactor + AUTOPLAY_CLOSED_HOLD_MS,
        );
      } else {
        fab.open();
        autoplayTimer = window.setTimeout(
          playNextStep,
          FAB_OPEN_DURATION_MS / speedFactor + AUTOPLAY_OPEN_HOLD_MS,
        );
      }
    };

    // Touch fires pointerenter/leave around every tap, so only a mouse
    // hovering counts as ongoing engagement; taps and keys pause for a while.
    const handlePointerEnter = (event) => {
      if (event.pointerType === "mouse") isMouseOver = true;
    };
    const handlePointerLeave = () => {
      isMouseOver = false;
    };
    const markInteraction = () => {
      lastInteractionAt = performance.now();
    };

    container.addEventListener("pointerenter", handlePointerEnter);
    container.addEventListener("pointerleave", handlePointerLeave);
    container.addEventListener("pointerdown", markInteraction);
    container.addEventListener("keydown", markInteraction);
    container.addEventListener("focusin", markInteraction);
    autoplayTimer = window.setTimeout(playNextStep, AUTOPLAY_START_DELAY_MS);

    return () => {
      window.clearTimeout(autoplayTimer);
      container.removeEventListener("pointerenter", handlePointerEnter);
      container.removeEventListener("pointerleave", handlePointerLeave);
      container.removeEventListener("pointerdown", markInteraction);
      container.removeEventListener("keydown", markInteraction);
      container.removeEventListener("focusin", markInteraction);
    };
  }, [speed, isActive]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-auto absolute inset-0 overflow-hidden bg-surface-alt"
    >
      <img
        src={desertBackground}
        alt=""
        draggable="false"
        className="absolute inset-0 size-full object-cover object-[center_58%]"
      />

      <div
        role="group"
        aria-label="Animation speed"
        className="absolute top-3 right-3 flex rounded-[10px] bg-ink/10 p-0.5 backdrop-blur-md max-[560px]:top-2 max-[560px]:right-2"
      >
        {SPEED_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={speed === option.value}
            onClick={() => setSpeed(option.value)}
            className="min-w-10 cursor-pointer rounded-lg border-0 bg-transparent px-2.5 py-1 text-[13px] font-medium text-ink transition-[background-color,box-shadow] duration-200 aria-pressed:bg-surface aria-pressed:font-semibold aria-pressed:shadow-[0_3px_8px_rgba(0,0,0,0.12),0_0_0_0.5px_rgba(0,0,0,0.04)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a84ff] max-[560px]:min-w-8 max-[560px]:px-1.5 max-[560px]:py-0.5 max-[560px]:text-[11px]"
          >
            {option.label}
          </button>
        ))}
      </div>

      <p
        aria-live="polite"
        className={`pointer-events-none absolute top-[17%] left-1/2 m-0 -translate-x-1/2 rounded-full border border-surface/20 bg-surface/70 px-5 py-2.5 text-[15px] font-semibold whitespace-nowrap text-ink shadow-[0_8px_24px_rgba(0,0,0,0.18)] backdrop-blur-lg backdrop-saturate-180 transition-[opacity,translate] duration-250 max-[560px]:top-2 max-[560px]:left-2 max-[560px]:translate-x-0 max-[560px]:px-3.5 max-[560px]:py-1.5 max-[560px]:text-xs ${
          toast.isVisible ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
        }`}
      >
        {toast.text}
      </p>

      <div className="absolute bottom-[3%] left-1/2 w-[min(92%,440px)] -translate-x-1/2 max-[560px]:w-[82%]">
        <gooey-fab
          ref={fabRef}
          speed={speed}
          class="[--gooey-tab-active:var(--gooey-tab-inactive)]"
        />
      </div>
    </div>
  );
}

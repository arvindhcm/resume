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

export default function GooeyFabDemo() {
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

  return (
    <div className="pointer-events-auto absolute inset-0 overflow-hidden bg-surface-alt">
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
        <gooey-fab ref={fabRef} speed={speed} />
      </div>
    </div>
  );
}

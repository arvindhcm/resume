import { useId } from "react";

export default function InfoTooltip({ label, children }) {
  const tooltipId = useId();

  const onKeyDown = (event) => {
    if (event.key !== "Escape") return;
    // Esc on the case study page navigates home; dismiss the tooltip instead.
    event.stopPropagation();
    event.currentTarget.blur();
  };

  // Not `relative` on purpose: the tooltip anchors to the nearest positioned
  // ancestor (e.g. the label it explains) so it can't run off narrow screens.
  return (
    <span className="group inline-flex align-middle">
      <button
        type="button"
        aria-label={label}
        aria-describedby={tooltipId}
        onKeyDown={onKeyDown}
        className="inline-flex size-[18px] cursor-help items-center justify-center rounded-full border border-cs-fg-muted text-[11px] leading-none font-bold text-cs-fg-muted transition-colors duration-150 hover:border-cs-fg hover:text-cs-fg focus-visible:border-cs-fg focus-visible:text-cs-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cs-fg"
      >
        i
      </button>
      <span
        id={tooltipId}
        role="tooltip"
        className="pointer-events-none invisible absolute bottom-[calc(100%+10px)] left-0 z-20 w-[280px] max-w-[calc(100vw-48px)] translate-y-[4px] rounded-[10px] bg-cs-fg px-[14px] py-[12px] text-left text-[14px] leading-[20px] font-normal text-cs-frame opacity-0 shadow-lg transition-[opacity,translate,visibility] duration-150 ease-cs-out group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100"
      >
        {children}
      </span>
    </span>
  );
}

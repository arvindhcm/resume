import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

const pauseIcon = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-[14px]">
    <rect x="6" y="5" width="4" height="14" rx="1" />
    <rect x="14" y="5" width="4" height="14" rx="1" />
  </svg>
);

const playIcon = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-[14px]">
    <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
  </svg>
);

export default function LoopingVideo({ src, label, onOpen, className = "", videoClassName = "" }) {
  const videoRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const [isPlaying, setIsPlaying] = useState(!prefersReducedMotion);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isPlaying) {
      video.play().catch(() => setIsPlaying(false));
    } else {
      video.pause();
    }
  }, [isPlaying]);

  return (
    <div className={`group relative overflow-hidden ${className}`}>
      <video
        ref={videoRef}
        src={src}
        loop
        muted
        playsInline
        preload="metadata"
        aria-label={label}
        className={`block w-full transition-transform duration-300 ease-cs-out group-hover:scale-[1.02] ${videoClassName}`}
      />
      {onOpen && (
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Open full preview of ${label}`}
          className="absolute inset-0 cursor-zoom-in"
        />
      )}
      <button
        type="button"
        onClick={() => setIsPlaying((playing) => !playing)}
        aria-label={isPlaying ? `Pause ${label}` : `Play ${label}`}
        aria-pressed={!isPlaying}
        className="absolute right-[12px] bottom-[12px] inline-flex size-[44px] cursor-pointer items-center justify-center rounded-full bg-cs-frame/90 text-cs-fg shadow-[0_0_10px_rgba(0,0,0,0.08)] transition-transform duration-150 ease-cs-out hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cs-fg active:translate-y-0 active:scale-95"
      >
        {isPlaying ? pauseIcon : playIcon}
      </button>
    </div>
  );
}

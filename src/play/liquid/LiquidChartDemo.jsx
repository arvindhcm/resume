import { useEffect, useId, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  CHART_TITLE,
  DATASETS,
  DEFAULT_DATASET_ID,
  VALUE_MAX,
  VALUE_SUFFIX,
} from "./liquidChartData.js";

const LEVEL_STIFFNESS = 55;
const LEVEL_DAMPING = 11.5;
const SLOSH_FREQUENCY = 9;
const SLOSH_DAMPING_RATIO = 0.16;
const SLOSH_DRIVE = 1.4;
const MAX_TILT_SHARE = 0.22;
const TURBULENCE_GAIN = 0.7;
const TURBULENCE_RISE_RATE = 7;
const TURBULENCE_FALL_RATE = 1.5;
const IDLE_AMPLITUDE_SHARE = 0.06;
const TURBULENT_AMPLITUDE_SHARE = 0.08;
const WAVE_SPEED = 2.6;
const BAR_STAGGER_MS = 70;
const MAX_FRAME_SECONDS = 1 / 30;
const SAMPLE_SPACING_PX = 4;
const FULL_TURN = Math.PI * 2;

// Full class strings so Tailwind can see them; bar N uses palette N.
const LIQUID_PALETTES = [
  {
    surface: "[stop-color:var(--liquid-cherry-surface)]",
    mid: "[stop-color:var(--liquid-cherry-mid)]",
    deep: "[stop-color:var(--liquid-cherry-deep)]",
    back: "fill-[var(--liquid-cherry-back)]",
  },
  {
    surface: "[stop-color:var(--liquid-aqua-surface)]",
    mid: "[stop-color:var(--liquid-aqua-mid)]",
    deep: "[stop-color:var(--liquid-aqua-deep)]",
    back: "fill-[var(--liquid-aqua-back)]",
  },
  {
    surface: "[stop-color:var(--liquid-lime-surface)]",
    mid: "[stop-color:var(--liquid-lime-mid)]",
    deep: "[stop-color:var(--liquid-lime-deep)]",
    back: "fill-[var(--liquid-lime-back)]",
  },
  {
    surface: "[stop-color:var(--liquid-amber-surface)]",
    mid: "[stop-color:var(--liquid-amber-mid)]",
    deep: "[stop-color:var(--liquid-amber-deep)]",
    back: "fill-[var(--liquid-amber-back)]",
  },
];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const toLevel = (value) => clamp(value / VALUE_MAX, 0, 1);
const formatValue = (level) => `${Math.round(level * VALUE_MAX)}${VALUE_SUFFIX}`;

function getBarGeometry(width, height) {
  const strokeWidth = clamp(width / 55, 1.25, 2);
  const half = strokeWidth / 2;
  const outer = {
    x: half,
    y: half,
    width: width - strokeWidth,
    height: height - strokeWidth,
    radius: Math.min(width * 0.13, 24),
  };
  const inset = clamp(width * 0.055, 3, 10);
  const inner = {
    x: outer.x + inset,
    y: outer.y + inset,
    width: outer.width - inset * 2,
    height: outer.height - inset * 2,
    radius: Math.max(2, outer.radius - inset * 0.7),
  };
  return { strokeWidth, inset, outer, inner };
}

function createBarState(index) {
  return {
    level: 0,
    velocity: 0,
    target: 0,
    pendingTarget: null,
    releaseAt: 0,
    tilt: 0,
    tiltVelocity: 0,
    turbulence: 0,
    phase: index * 1.7,
    // Alternating slosh direction keeps neighbouring bars from moving in lockstep.
    sloshDirection: index % 2 === 0 ? 1 : -1,
    seed: index * 2.3,
    shownValue: "",
  };
}

function stepBar(bar, seconds) {
  const acceleration =
    LEVEL_STIFFNESS * (bar.target - bar.level) - LEVEL_DAMPING * bar.velocity;
  bar.velocity += acceleration * seconds;
  bar.level += bar.velocity * seconds;

  // The tilt is a damped spring kicked by the level's acceleration, so the
  // surface keeps rocking after the level stops and then settles.
  const tiltAcceleration =
    -SLOSH_FREQUENCY * SLOSH_FREQUENCY * bar.tilt -
    2 * SLOSH_DAMPING_RATIO * SLOSH_FREQUENCY * bar.tiltVelocity -
    SLOSH_DRIVE * bar.sloshDirection * acceleration;
  bar.tiltVelocity += tiltAcceleration * seconds;
  bar.tilt += bar.tiltVelocity * seconds;

  const agitation = Math.min(1, Math.abs(bar.velocity) * TURBULENCE_GAIN);
  const rate =
    agitation > bar.turbulence ? TURBULENCE_RISE_RATE : TURBULENCE_FALL_RATE;
  bar.turbulence += (agitation - bar.turbulence) * Math.min(1, rate * seconds);
  bar.phase += seconds * WAVE_SPEED * (1 + bar.turbulence * 1.5);
}

function drawBar(bar, geometry, elements) {
  if (!elements?.front) return;
  const { inner } = geometry;
  const innerBottom = inner.y + inner.height;
  const idleAmplitude = inner.width * IDLE_AMPLITUDE_SHARE;
  const amplitude =
    idleAmplitude + inner.width * TURBULENT_AMPLITUDE_SHARE * bar.turbulence;
  const tiltPx = inner.width * MAX_TILT_SHARE * Math.tanh(bar.tilt);
  const fillableHeight = inner.height - idleAmplitude;
  const surfaceY = innerBottom - clamp(bar.level, 0, 1) * fillableHeight;
  const sampleCount = Math.max(8, Math.ceil(inner.width / SAMPLE_SPACING_PX));

  let frontPath = "";
  let backPath = "";
  for (let index = 0; index <= sampleCount; index += 1) {
    const progress = index / sampleCount;
    const x = (inner.x + progress * inner.width).toFixed(1);
    const centered = progress * 2 - 1;
    const angle = progress * FULL_TURN * 0.9 + bar.phase + bar.seed;
    const frontY =
      surfaceY +
      tiltPx * centered +
      amplitude * Math.sin(angle) +
      amplitude *
        0.35 *
        Math.sin(progress * FULL_TURN * 2.2 - bar.phase * 1.6 + bar.seed * 2);
    const backY =
      surfaceY -
      amplitude * 0.15 +
      tiltPx * 0.85 * centered +
      amplitude * 0.9 * Math.sin(angle + Math.PI) +
      amplitude *
        0.3 *
        Math.sin(progress * FULL_TURN * 1.7 + bar.phase * 1.3 + bar.seed);
    const command = index === 0 ? "M" : "L";
    frontPath += `${command}${x} ${frontY.toFixed(1)}`;
    backPath += `${command}${x} ${backY.toFixed(1)}`;
  }
  const closing = `L${inner.x + inner.width} ${innerBottom + 2}L${inner.x} ${innerBottom + 2}Z`;
  elements.front.setAttribute("d", frontPath + closing);
  elements.back.setAttribute("d", backPath + closing);

  const highlightBottom = innerBottom - inner.height * 0.18;
  const highlightTop = Math.max(
    highlightBottom - inner.height * 0.2,
    surfaceY + Math.abs(tiltPx) + amplitude * 1.4 + 6,
  );
  const highlightHeight = highlightBottom - highlightTop;
  elements.highlight.setAttribute("y", highlightTop.toFixed(1));
  elements.highlight.setAttribute("height", Math.max(0, highlightHeight).toFixed(1));
  elements.highlight.setAttribute("opacity", highlightHeight > 10 ? "1" : "0");

  const shownValue = formatValue(clamp(bar.level, 0, 1));
  if (shownValue !== bar.shownValue && elements.value) {
    elements.value.textContent = shownValue;
    bar.shownValue = shownValue;
  }
}

export default function LiquidChartDemo() {
  const idPrefix = useId().replace(/:/g, "");
  const containerRef = useRef(null);
  const measureRef = useRef(null);
  const barStatesRef = useRef(DATASETS[0].bars.map((_, index) => createBarState(index)));
  const barElementsRef = useRef([]);
  const geometryRef = useRef(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [datasetId, setDatasetId] = useState(DEFAULT_DATASET_ID);
  const [barSize, setBarSize] = useState({ width: 0, height: 0 });

  const dataset = DATASETS.find((option) => option.id === datasetId) ?? DATASETS[0];
  const geometry =
    barSize.width > 0 ? getBarGeometry(barSize.width, barSize.height) : null;
  geometryRef.current = geometry;

  const drawAllBars = () => {
    if (!geometryRef.current) return;
    barStatesRef.current.forEach((bar, index) =>
      drawBar(bar, geometryRef.current, barElementsRef.current[index]),
    );
  };

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setBarSize({ width: Math.round(width), height: Math.round(height) });
    });
    observer.observe(measureRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const now = performance.now();
    barStatesRef.current.forEach((bar, index) => {
      const target = toLevel(dataset.bars[index]?.value ?? 0);
      if (prefersReducedMotion) {
        Object.assign(bar, {
          level: target,
          target,
          velocity: 0,
          pendingTarget: null,
          tilt: 0,
          tiltVelocity: 0,
          turbulence: 0,
        });
      } else {
        bar.pendingTarget = target;
        bar.releaseAt = now + index * BAR_STAGGER_MS;
      }
    });
    if (prefersReducedMotion) drawAllBars();
  }, [dataset, prefersReducedMotion]);

  useEffect(() => {
    if (!geometry) return;
    if (prefersReducedMotion) {
      drawAllBars();
      return;
    }

    let frameId = 0;
    let previousTime = 0;
    const tick = (time) => {
      const seconds = previousTime
        ? Math.min(MAX_FRAME_SECONDS, (time - previousTime) / 1000)
        : 0;
      previousTime = time;
      barStatesRef.current.forEach((bar) => {
        if (bar.pendingTarget !== null && time >= bar.releaseAt) {
          bar.target = bar.pendingTarget;
          bar.pendingTarget = null;
        }
        stepBar(bar, seconds);
      });
      drawAllBars();
      frameId = requestAnimationFrame(tick);
    };
    const start = () => {
      if (frameId) return;
      previousTime = 0;
      frameId = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frameId);
      frameId = 0;
    };

    const visibilityObserver = new IntersectionObserver(([entry]) =>
      entry.isIntersecting ? start() : stop(),
    );
    visibilityObserver.observe(containerRef.current);
    drawAllBars();

    return () => {
      visibilityObserver.disconnect();
      stop();
    };
  }, [geometry?.outer.width, geometry?.outer.height, prefersReducedMotion]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-auto absolute inset-0 flex flex-col overflow-hidden bg-[var(--liquid-night)] px-10 pt-7 pb-6 max-[560px]:px-3 max-[560px]:pt-2.5 max-[560px]:pb-2"
    >
      <div className="flex items-center justify-between gap-3">
        <label
          htmlFor={`${idPrefix}-dataset`}
          className="text-[13px] font-medium tracking-wide text-surface/60 max-[560px]:text-[10px]"
        >
          {CHART_TITLE}
        </label>
        <div className="relative">
          <select
            id={`${idPrefix}-dataset`}
            value={datasetId}
            onChange={(event) => setDatasetId(event.target.value)}
            className="cursor-pointer appearance-none rounded-full border-0 bg-surface/10 py-2 pr-9 pl-4 text-sm font-medium text-surface ring-1 ring-surface/20 transition-colors hover:bg-surface/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface max-[560px]:py-1 max-[560px]:pr-6 max-[560px]:pl-2.5 max-[560px]:text-[11px] [&>option]:bg-[var(--liquid-night)] [&>option]:text-surface"
          >
            {DATASETS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
          <svg
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-3.5 size-3 -translate-y-1/2 text-surface/70 max-[560px]:right-2 max-[560px]:size-2.5"
          >
            <path d="M3 4.5 6 7.5 9 4.5" />
          </svg>
        </div>
      </div>

      <ul aria-live="polite" className="sr-only">
        {dataset.bars.map((bar) => (
          <li key={bar.label}>
            {bar.label}: {bar.value}
            {VALUE_SUFFIX}
          </li>
        ))}
      </ul>

      <div
        aria-hidden="true"
        className="mt-6 grid min-h-0 flex-1 grid-cols-4 gap-6 max-[560px]:mt-2 max-[560px]:gap-2"
      >
        {dataset.bars.map((barData, index) => {
          const gradientId = `${idPrefix}-liquid-${index}`;
          const clipId = `${idPrefix}-tube-${index}`;
          const palette = LIQUID_PALETTES[index % LIQUID_PALETTES.length];
          return (
            <div key={index} className="flex min-h-0 flex-col items-center">
              <span
                ref={(element) => {
                  barElementsRef.current[index] = {
                    ...barElementsRef.current[index],
                    value: element,
                  };
                }}
                className="text-[22px] leading-none font-semibold text-surface tabular-nums max-[560px]:text-[11px]"
              >
                {barStatesRef.current[index]?.shownValue || formatValue(0)}
              </span>
              <div
                ref={index === 0 ? measureRef : undefined}
                className="mt-3 min-h-0 w-[58%] max-w-[104px] flex-1 max-[560px]:mt-1.5"
              >
                {geometry && (
                  <svg
                    width="100%"
                    height="100%"
                    viewBox={`0 0 ${barSize.width} ${barSize.height}`}
                    className="block"
                  >
                    <defs>
                      <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" className={palette.surface} />
                        <stop offset="0.45" className={palette.mid} />
                        <stop offset="1" className={palette.deep} />
                      </linearGradient>
                      <clipPath id={clipId}>
                        <rect
                          x={geometry.inner.x}
                          y={geometry.inner.y}
                          width={geometry.inner.width}
                          height={geometry.inner.height}
                          rx={geometry.inner.radius}
                        />
                      </clipPath>
                    </defs>
                    <line
                      x1={geometry.outer.x + geometry.outer.width - geometry.inset * 1.1}
                      x2={geometry.outer.x + geometry.outer.width - geometry.inset * 1.1}
                      y1={geometry.outer.y + geometry.outer.height * 0.08}
                      y2={geometry.outer.y + geometry.outer.height * 0.17}
                      strokeWidth={geometry.strokeWidth}
                      strokeLinecap="round"
                      className="stroke-surface/60"
                    />
                    <g clipPath={`url(#${clipId})`}>
                      <path
                        ref={(element) => {
                          barElementsRef.current[index] = {
                            ...barElementsRef.current[index],
                            back: element,
                          };
                        }}
                        className={palette.back}
                      />
                      <path
                        ref={(element) => {
                          barElementsRef.current[index] = {
                            ...barElementsRef.current[index],
                            front: element,
                          };
                        }}
                        fill={`url(#${gradientId})`}
                      />
                      <rect
                        ref={(element) => {
                          barElementsRef.current[index] = {
                            ...barElementsRef.current[index],
                            highlight: element,
                          };
                        }}
                        x={geometry.inner.x + geometry.inner.width * 0.08}
                        width={Math.max(3, geometry.inner.width * 0.09)}
                        rx={Math.max(1.5, geometry.inner.width * 0.045)}
                        opacity="0"
                        className="fill-surface/20"
                      />
                    </g>
                    <rect
                      x={geometry.outer.x}
                      y={geometry.outer.y}
                      width={geometry.outer.width}
                      height={geometry.outer.height}
                      rx={geometry.outer.radius}
                      fill="none"
                      strokeWidth={geometry.strokeWidth}
                      className="stroke-surface/85"
                    />
                  </svg>
                )}
              </div>
              <span className="mt-3 text-[13px] text-surface/60 max-[560px]:mt-1 max-[560px]:text-[10px]">
                {barData.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

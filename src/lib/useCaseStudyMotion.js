import { useReducedMotion } from "framer-motion";

const EASE_OUT = [0.22, 1, 0.36, 1];

export function useCaseStudyMotion(
  scrollContainerRef,
  {
    revealDuration = 0.68,
    dividerDuration = 0.9,
    revealMargin,
    revealAmount = 0.15,
    skipRevealWhenReducedMotion = false,
  } = {},
) {
  const prefersReducedMotion = useReducedMotion();

  // MotionConfig's reducedMotion="user" only drops transforms; opacity fades
  // still run, so opted-in pages skip the reveal entirely instead.
  if (skipRevealWhenReducedMotion && prefersReducedMotion) {
    return {
      fadeUp: {},
      mediaFadeUp: {},
      headingMask: {},
      headingRise: {},
      dividerGrow: {},
    };
  }

  const viewport = {
    root: scrollContainerRef,
    once: true,
    amount: revealAmount,
    ...(revealMargin && { margin: revealMargin }),
  };
  const fadeUp = {
    initial: { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport,
    transition: { duration: revealDuration, ease: EASE_OUT },
  };

  return {
    fadeUp,
    mediaFadeUp: { ...fadeUp, initial: { opacity: 0, y: 48 } },
    // The trigger lives on the clipping wrapper: the translated text itself
    // sits outside its overflow-hidden mask, so it never registers as in view.
    headingMask: { initial: "hidden", whileInView: "visible", viewport },
    headingRise: {
      variants: { hidden: { y: "110%" }, visible: { y: 0 } },
      transition: { duration: revealDuration, ease: EASE_OUT },
    },
    dividerGrow: {
      initial: { scaleX: 0 },
      whileInView: { scaleX: 1 },
      viewport,
      transition: { duration: dividerDuration, ease: EASE_OUT },
    },
  };
}

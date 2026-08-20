import { Variants } from "framer-motion";

// Custom cinematic easing curves
export const EASE_CINEMATIC = [0.16, 1, 0.3, 1] as const; // easeOutExpo: fast start, slow end, very elegant
export const EASE_WEIGHTY = [0.25, 1, 0.5, 1] as const;   // easeOutQuad: slow and heavy

// Custom transitions
export const transitionHero = {
  duration: 1.2,
  ease: EASE_CINEMATIC,
};

export const transitionPanel = {
  duration: 0.8,
  ease: EASE_CINEMATIC,
};

export const transitionMicro = {
  duration: 0.3,
  ease: EASE_CINEMATIC,
};

// Animation Variants
export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.8, ease: EASE_CINEMATIC },
  },
};

export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 1.0, ease: EASE_CINEMATIC },
  },
};

export const fadeInDown: Variants = {
  hidden: { opacity: 0, y: -30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 1.0, ease: EASE_CINEMATIC },
  },
};

export const staggerContainer = (staggerChildren = 0.1, delayChildren = 0): Variants => ({
  hidden: {},
  visible: {
    transition: {
      staggerChildren,
      delayChildren,
    },
  },
});

export const splitText: Variants = {
  hidden: { opacity: 0, y: "100%" },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: EASE_CINEMATIC },
  },
};

export const scaleUp: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.8, ease: EASE_CINEMATIC },
  },
};

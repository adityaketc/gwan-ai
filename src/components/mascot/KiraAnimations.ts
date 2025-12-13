import type { Variants } from 'framer-motion';

// Spring configurations
export const springConfig = {
  type: 'spring' as const,
  stiffness: 400,
  damping: 30,
};

export const gentleBounce = {
  type: 'spring' as const,
  stiffness: 300,
  damping: 20,
};

// Kira's idle breathing animation - gentle owl breathing
export const idleBreathing: Variants = {
  animate: {
    scale: [1, 1.02, 1],
    y: [0, -2, 0],
    transition: {
      duration: 3.5,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

// Entrance animation - owl swooping in
export const kiraEntrance: Variants = {
  initial: {
    opacity: 0,
    scale: 0.7,
    y: -30,
    rotate: -5,
  },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    rotate: 0,
    transition: {
      duration: 0.6,
      ease: [0.34, 1.56, 0.64, 1], // Custom bounce easing
    },
  },
  exit: {
    opacity: 0,
    scale: 0.8,
    y: -20,
    transition: {
      duration: 0.3,
    },
  },
};

// Excited bounce - owl hopping with joy
export const excitedBounce: Variants = {
  animate: {
    y: [0, -20, 0, -12, 0, -6, 0],
    scale: [1, 1.05, 1, 1.03, 1, 1.01, 1],
    transition: {
      duration: 1.2,
      repeat: Infinity,
      repeatDelay: 0.5,
      ease: 'easeOut',
    },
  },
};

// Wing flutter for excited state
export const wingFlutter: Variants = {
  animate: {
    rotate: [-5, 5, -5],
    transition: {
      duration: 0.15,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

// Head tilt for playful/curious states - owls are known for head tilts!
export const headTilt: Variants = {
  animate: {
    rotate: [0, -12, 0, 12, 0],
    transition: {
      duration: 3,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

// Thinking animation - owl looking around thoughtfully
export const thinkingFloat: Variants = {
  animate: {
    y: [0, -4, 0],
    rotate: [0, 3, 0, -3, 0],
    transition: {
      duration: 4,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

// Sleeping gentle sway - peaceful sleeping owl
export const sleepingSway: Variants = {
  animate: {
    rotate: [0, 1.5, 0, -1.5, 0],
    scale: [1, 1.01, 1, 1.01, 1],
    y: [0, 1, 0],
    transition: {
      duration: 5,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

// Concerned animation - worried owl shifting
export const concernedShift: Variants = {
  animate: {
    x: [-2, 2, -2],
    rotate: [-2, 2, -2],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

// Determined forward lean - focused owl
export const determinedStance: Variants = {
  animate: {
    x: [0, 4, 0],
    scale: [1, 1.02, 1],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

// Proud gentle nod - satisfied owl
export const proudNod: Variants = {
  animate: {
    y: [0, -5, 0],
    scale: [1, 1.03, 1],
    transition: {
      duration: 2.5,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

// Blink animation for owl
export const owlBlink: Variants = {
  animate: {
    scaleY: [1, 0.1, 1],
    transition: {
      duration: 0.15,
      repeat: Infinity,
      repeatDelay: 3,
      ease: 'easeInOut',
    },
  },
};

// Head bob - owls bob their heads when curious
export const headBob: Variants = {
  animate: {
    y: [0, -8, 0, -4, 0],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      repeatDelay: 2,
      ease: 'easeOut',
    },
  },
};

// State-based animation mapping
export const stateAnimations: Record<string, Variants> = {
  excited: excitedBounce,
  proud: proudNod,
  concerned: concernedShift,
  determined: determinedStance,
  playful: headTilt,
  sleeping: sleepingSway,
  thinking: thinkingFloat,
};

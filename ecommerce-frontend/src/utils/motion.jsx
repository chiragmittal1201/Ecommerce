import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/* =========================================================================
   MOTION TOKENS & PRESETS
   ========================================================================= */

// Standard transition durations (seconds)
export const DURATION = {
  fast: 0.15,
  normal: 0.4,
  slow: 0.6,
};

// Standard easing arrays (cubic-bezier)
export const EASE = {
  out: [0.21, 0.47, 0.32, 0.98], // Decelerates smoothly
  inOut: [0.65, 0, 0.35, 1],     // Standard smooth
  spring: [0.175, 0.885, 0.32, 1.275], // Gentle bounce
};

/* =========================================================================
   VARIANTS
   ========================================================================= */

/**
 * Creates variants considering user's reduced motion preference.
 * If reduced motion is preferred, transforms are neutralized to simple opacity fades.
 */
export const getFadeUpVariants = (shouldReduceMotion) => ({
  hidden: {
    opacity: 0,
    y: shouldReduceMotion ? 0 : 20
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION.normal,
      ease: EASE.out,
    }
  },
});

export const getFadeInVariants = () => ({
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: DURATION.normal,
      ease: EASE.out,
    }
  },
});

export const getScaleInVariants = (shouldReduceMotion) => ({
  hidden: {
    opacity: 0,
    scale: shouldReduceMotion ? 1 : 0.95
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: DURATION.slow,
      ease: EASE.out,
    }
  },
});

export const staggerContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

export const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

export const fadeUpItem = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION.normal,
      ease: EASE.out,
    }
  },
};

export const scaleHover = {
  initial: { scale: 1 },
  hover: { 
    scale: 1.03, 
    transition: { duration: DURATION.normal, ease: EASE.out } 
  }
};

/* =========================================================================
   REUSABLE MOTION COMPONENTS
   ========================================================================= */

/**
 * A generic wrapper that fades and gently slides elements upward 
 * when they enter the viewport.
 */
export const FadeUp = ({ children, className = '', once = true, amount = 0.2 }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount }}
      variants={getFadeUpVariants(shouldReduceMotion)}
    >
      {children}
    </motion.div>
  );
};

/**
 * A standard generic opacity transition wrapper.
 */
export const FadeIn = ({ children, className = '', once = true, amount = 0.2 }) => {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount }}
      variants={getFadeInVariants()}
    >
      {children}
    </motion.div>
  );
};

/**
 * A subtle expanding reveal (ideal for imagery or cards).
 */
export const ScaleIn = ({ children, className = '', once = true, amount = 0.2 }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount }}
      variants={getScaleInVariants(shouldReduceMotion)}
    >
      {children}
    </motion.div>
  );
};

/**
 * A parent wrapper that orchestrates its Framer Motion children 
 * to animate sequentially.
 */
export const StaggerContainer = ({ children, className = '', once = true, amount = 0.2 }) => {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount }}
      variants={staggerContainerVariants}
    >
      {children}
    </motion.div>
  );
};

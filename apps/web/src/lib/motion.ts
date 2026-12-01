import type { Variants } from 'framer-motion';

/**
 * Shared motion variants for the evidence room.
 *
 * framer-motion-variants state machine: every animated surface has the
 * same three states (hidden, visible, exit), so enter and exit always
 * mirror each other. motion-design Corporate archetype: one signature
 * easing for 80 percent of animations, three durations (quick 140ms for
 * press feedback, standard 220ms for panels and toasts, slow 240ms for
 * route changes). Transform and opacity only, never layout properties.
 * Reduced motion: these variants are NOT used when the reader prefers
 * reduced motion. PageTransition, ToastViewport and the finding panels in
 * contract-view check useReducedMotion and render plain elements instead.
 * That is the accessible-animation Tier 1 rule for movement, and it also
 * avoids a real failure mode: a held-still animation timeline (for
 * example a test harness with a fixed clock) can freeze a framer-motion
 * exit, and AnimatePresence mode="wait" then never mounts the next panel.
 * The plain render keeps panel swaps instant and deterministic there.
 * MotionConfig reducedMotion="user" in App.tsx stays as the safety net
 * for any other motion component.
 */
export const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export const drawerVariants: Variants = {
  hidden: { opacity: 0, x: 10 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.22, ease: EASE_OUT } },
  exit: { opacity: 0, x: 10, transition: { duration: 0.16, ease: EASE_OUT } },
};

export const routeVariants: Variants = {
  hidden: { opacity: 0, y: 4 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.24, ease: EASE_OUT } },
};

export const toastVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.2, ease: EASE_OUT } },
  exit: { opacity: 0, y: 8, transition: { duration: 0.16, ease: EASE_OUT } },
};

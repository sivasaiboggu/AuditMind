import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { routeVariants } from '../lib/motion';

export function PageTransition({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  const routeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = routeRef.current;
    if (!target) return;
    // Keep the first paint visible and move keyboard focus off the old route.
    if (document.activeElement === document.body) target.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, []);

  if (reduceMotion) return <div ref={routeRef} tabIndex={-1}>{children}</div>;
  return <motion.div ref={routeRef} tabIndex={-1} variants={routeVariants} initial="hidden" animate="visible">{children}</motion.div>;
}

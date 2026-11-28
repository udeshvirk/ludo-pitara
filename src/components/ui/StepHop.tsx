import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

// A walking coin is re-mounted in each new cell (its layoutId parent tweens
// the cell-to-cell glide), so this mount animation gives one hop per step.
// The hop lasts exactly one step and only moves the inner element, so the
// outer 90 ms linear walk tween (and its corner cells) is untouched.
const STEP_S = 0.09;

export default function StepHop({ active, children }: { active: boolean; children: ReactNode }) {
  const reduced = useReducedMotion();
  const hop = active && !reduced;
  return (
    <motion.div
      style={{ width: '100%', height: '100%' }}
      initial={hop ? { y: '0%', scale: 1 } : false}
      animate={hop ? { y: ['0%', '-34%', '0%'], scale: [1, 1.08, 1] } : { y: '0%', scale: 1 }}
      transition={{ duration: STEP_S, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}

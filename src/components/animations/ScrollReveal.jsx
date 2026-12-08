import { motion } from 'framer-motion';
import { prefersReducedMotion } from '../../utils/celebration';

/**
 * ScrollReveal - Lightweight scroll-triggered entrance using transform & opacity only.
 */
export function ScrollReveal({
  children,
  className = '',
  delay = 0,
  y = 24,
  duration = 0.7,
}) {
  if (prefersReducedMotion()) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

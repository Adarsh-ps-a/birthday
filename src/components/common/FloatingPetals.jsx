import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { prefersReducedMotion } from '../../utils/celebration';

/**
 * FloatingPetals - Subtle, unobtrusive atmospheric particles for romantic sections.
 */
export function FloatingPetals({ count = 12, dark = false }) {
  const reduced = prefersReducedMotion();

  const particles = useMemo(() => {
    return Array.from({ length: count }).map((_, i) => ({
      id: i,
      left: `${(i * 8.3 + 5) % 94}%`,
      size: 6 + (i % 4) * 3,
      duration: 14 + (i % 5) * 3.5,
      delay: (i % 6) * 1.4,
      drift: (i % 2 === 0 ? 1 : -1) * (16 + (i % 3) * 10),
    }));
  }, [count]);

  if (reduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {particles.map((p) => (
        <motion.span
          key={p.id}
          initial={{ y: '105vh', x: 0, opacity: 0, rotate: 0 }}
          animate={{
            y: '-12vh',
            x: [0, p.drift, -p.drift * 0.5, 0],
            opacity: [0, 0.55, 0.45, 0],
            rotate: [0, 90, 180],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
          style={{ left: p.left, width: p.size, height: p.size * 1.35 }}
          className={`absolute rounded-full blur-[0.5px] ${
            dark
              ? 'bg-gradient-to-br from-champagne/35 to-rose-dusty/25'
              : 'bg-gradient-to-br from-rose-dusty/35 to-champagne/30'
          }`}
        />
      ))}
    </div>
  );
}

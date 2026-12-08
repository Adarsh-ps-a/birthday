import confetti from 'canvas-confetti';

const PALETTE = ['#C9A96E', '#C48B8E', '#F2DCDC', '#FAF6F0', '#DFC694'];

let activeTimers = [];

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function clearCelebrations() {
  activeTimers.forEach((id) => clearTimeout(id));
  activeTimers = [];
}

function getHeartShape() {
  try {
    if (typeof confetti.shapeFromPath === 'function') {
      return confetti.shapeFromPath({
        path: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
      });
    }
  } catch {
    // Fallback to standard shapes if path API unavailable
  }
  return 'circle';
}

/**
 * Triggers curated celebration effects while respecting mobile performance
 * and prefers-reduced-motion accessibility settings.
 * @param {'subtle' | 'small' | 'birthday' | 'grand' | 'fireworks'} type
 */
export function celebrate(type = 'small') {
  if (typeof window === 'undefined' || prefersReducedMotion()) {
    return;
  }

  clearCelebrations();

  const isMobile = window.innerWidth < 640;
  const scale = isMobile ? 0.65 : 1;
  const heart = getHeartShape();

  switch (type) {
    case 'subtle': {
      confetti({
        particleCount: Math.round(18 * scale),
        spread: 45,
        startVelocity: 22,
        scalar: 0.75,
        ticks: 130,
        origin: { y: 0.7 },
        colors: PALETTE,
        disableForReducedMotion: true,
      });
      break;
    }

    case 'small': {
      confetti({
        particleCount: Math.round(34 * scale),
        spread: 62,
        startVelocity: 30,
        scalar: 0.9,
        ticks: 160,
        origin: { y: 0.65 },
        colors: PALETTE,
        shapes: [heart, 'circle'],
        disableForReducedMotion: true,
      });
      break;
    }

    case 'birthday': {
      confetti({
        particleCount: Math.round(65 * scale),
        angle: 60,
        spread: 58,
        origin: { x: 0.08, y: 0.72 },
        colors: PALETTE,
        shapes: [heart, 'circle', 'square'],
        disableForReducedMotion: true,
      });
      confetti({
        particleCount: Math.round(65 * scale),
        angle: 120,
        spread: 58,
        origin: { x: 0.92, y: 0.72 },
        colors: PALETTE,
        shapes: [heart, 'circle', 'square'],
        disableForReducedMotion: true,
      });
      break;
    }

    case 'grand': {
      confetti({
        particleCount: Math.round(90 * scale),
        spread: 100,
        startVelocity: 42,
        origin: { x: 0.5, y: 0.58 },
        colors: PALETTE,
        shapes: [heart, 'circle'],
        disableForReducedMotion: true,
      });

      const t1 = setTimeout(() => {
        confetti({
          particleCount: Math.round(50 * scale),
          angle: 55,
          spread: 70,
          origin: { x: 0.05, y: 0.75 },
          colors: PALETTE,
          disableForReducedMotion: true,
        });
        confetti({
          particleCount: Math.round(50 * scale),
          angle: 125,
          spread: 70,
          origin: { x: 0.95, y: 0.75 },
          colors: PALETTE,
          disableForReducedMotion: true,
        });
      }, 380);
      activeTimers.push(t1);
      break;
    }

    case 'fireworks': {
      const bursts = [
        { delay: 0, x: 0.25, y: 0.45 },
        { delay: 320, x: 0.75, y: 0.4 },
        { delay: 680, x: 0.5, y: 0.32 },
        { delay: 1050, x: 0.35, y: 0.52 },
      ];
      bursts.forEach((burst) => {
        const timer = setTimeout(() => {
          confetti({
            particleCount: Math.round(45 * scale),
            spread: 360,
            startVelocity: 28,
            ticks: 140,
            scalar: 0.85,
            origin: { x: burst.x, y: burst.y },
            colors: PALETTE,
            shapes: [heart, 'circle'],
            disableForReducedMotion: true,
          });
        }, burst.delay);
        activeTimers.push(timer);
      });
      break;
    }

    default:
      break;
  }
}

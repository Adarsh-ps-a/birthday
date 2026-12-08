import { useEffect, useState } from 'react';

/**
 * ScrollProgress - Minimal champagne & dusty-rose reading progress indicator.
 */
export function ScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let ticking = false;
    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      setProgress(pct);
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-50 h-[2.5px] w-full bg-transparent"
    >
      <div
        className="h-full bg-gradient-to-r from-rose-dusty via-champagne to-burgundy transition-[width] duration-75"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

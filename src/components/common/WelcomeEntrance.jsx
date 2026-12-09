import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Music2, PartyPopper } from 'lucide-react';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import { useMusicPlayer } from '../../hooks/useMusicPlayer';
import { FloatingPetals } from './FloatingPetals';
import { celebrate, prefersReducedMotion } from '../../utils/celebration';

/**
 * Romantic Tap-to-Open birthday entrance screen.
 * Guarantees Manam-mozhiyil-pesum.mp3 begins playing reliably on the user's
 * very first tap across iOS Safari, Android Chrome, and desktop browsers.
 */
export function WelcomeEntrance({ isOpen, onEnter }) {
  const { settings } = useSiteSettings();
  const { startPlayback } = useMusicPlayer();
  const reduced = prefersReducedMotion();

  const displayName =
    settings?.wife_name && settings.wife_name !== '[Her Name]'
      ? settings.wife_name
      : 'My Love';

  const handleEnter = () => {
    startPlayback();
    celebrate('birthday');
    setTimeout(() => celebrate('fireworks'), 350);
    onEnter?.();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Open birthday surprise"
          initial={{ opacity: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          onClick={handleEnter}
          className="fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-charcoal via-burgundy-deep/95 to-charcoal px-6 text-center text-ivory"
        >
          <FloatingPetals count={14} dark />

          <motion.div
            initial={reduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex max-w-xl flex-col items-center"
          >
            {/* Wax-Seal Inspired Heart Emblem */}
            <div className="flex h-20 w-20 items-center justify-center rounded-full border border-champagne/60 bg-burgundy/80 shadow-cinema ring-4 ring-champagne/15">
              <Heart className="h-8 w-8 animate-pulse-gentle fill-champagne-light/85 text-champagne-light" />
            </div>

            <p className="mt-8 text-xs font-medium uppercase tracking-[0.34em] text-champagne-light">
              A Special Birthday Surprise
            </p>

            <h2 className="mt-4 font-serif text-5xl font-semibold leading-[1.08] text-ivory sm:text-6xl md:text-7xl">
              Happy Birthday,{' '}
              <span className="mt-1 block italic text-champagne-light">{displayName}</span>
            </h2>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-ivory/80 sm:text-base">
              Turn your sound up and tap anywhere to open your birthday celebration.
            </p>

            <button
              type="button"
              data-music-control="true"
              onClick={(e) => {
                e.stopPropagation();
                handleEnter();
              }}
              className="mt-9 inline-flex items-center gap-2.5 rounded-full border border-champagne/70 bg-champagne px-8 py-4 text-sm font-medium tracking-wide text-charcoal shadow-cinema transition-all duration-300 hover:bg-champagne-light focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne-light"
            >
              <PartyPopper className="h-4 w-4" />
              <span>Open Your Birthday Surprise</span>
            </button>

            <div className="mt-6 inline-flex items-center gap-2 text-xs text-champagne-light/80">
              <Music2 className="h-3.5 w-3.5" />
              <span>Includes soundtrack · Manam Mozhiyil Pesum</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Lock,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useBirthdayUnlock } from '../hooks/useBirthdayUnlock';
import { useMusicPlayer } from '../hooks/useMusicPlayer';
import { useSiteSettings } from '../hooks/useSiteSettings';
import { FloatingPetals } from '../components/common/FloatingPetals';
import { celebrate } from '../utils/celebration';
import { ErrorState, LoadingState } from '../components/common/LoadingState';

const SLIDE_DURATION_MS = 7000;

export default function Reveal() {
  const [searchParams] = useSearchParams();
  const wantsAdminPreview = searchParams.get('preview') === 'true';

  const { settings } = useSiteSettings();
  const {
    loading,
    error,
    unlocked,
    isAdminPreview,
    payload,
    refreshUnlock,
  } = useBirthdayUnlock({
    preview: wantsAdminPreview,
    includePayload: true,
  });

  const {
    isPlaying: isMusicPlaying,
    isMuted,
    toggleMute,
    startRevealSoundtrack,
  } = useMusicPlayer();

  // Stage: 'intro' | 'slideshow' | 'finale'
  const [stage, setStage] = useState('intro');
  const [slideIdx, setSlideIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef(null);

  const photos = payload?.photos || [];
  const activePhoto = photos[slideIdx] || null;
  const finalHighlightPhoto =
    photos.find((p) => p.id === payload?.finalPhotoId) ||
    photos[photos.length - 1] ||
    null;

  // Slideshow timer
  useEffect(() => {
    if (stage !== 'slideshow' || isPaused || photos.length === 0) {
      return undefined;
    }

    const timer = setTimeout(() => {
      if (slideIdx < photos.length - 1) {
        const nextIdx = slideIdx + 1;
        setSlideIdx(nextIdx);
        if (nextIdx === Math.floor(photos.length / 2)) {
          celebrate('subtle');
        }
      } else {
        setStage('finale');
        celebrate('grand');
        setTimeout(() => celebrate('fireworks'), 700);
      }
    }, SLIDE_DURATION_MS);

    return () => clearTimeout(timer);
  }, [isPaused, photos.length, slideIdx, stage]);

  // Listen for fullscreen changes
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen denial
    }
  };

  const handleBeginReveal = (withMusic) => {
    if (withMusic) {
      startRevealSoundtrack();
    }
    if (photos.length > 0) {
      setSlideIdx(0);
      setIsPaused(false);
      setStage('slideshow');
      celebrate('birthday');
    } else {
      setStage('finale');
      celebrate('grand');
    }
  };

  const handleReplay = () => {
    celebrate('small');
    setSlideIdx(0);
    setIsPaused(false);
    setStage(photos.length > 0 ? 'slideshow' : 'finale');
  };

  // Protected Guard View when locked
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-charcoal text-ivory">
        <LoadingState message="Verifying unlock status with the server…" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-charcoal px-6 text-ivory">
        <ErrorState message={error} onRetry={refreshUnlock} />
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-charcoal px-6 text-center text-ivory">
        <FloatingPetals count={8} dark />
        <div className="relative z-10 max-w-md rounded-3xl glass-cinema p-8 sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-champagne/40 bg-champagne/10 text-champagne-light">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-5 font-serif text-3xl text-champagne-light">
            This Moment Is Still Sealed
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ivory/75">
            Your final birthday reveal cannot be opened before the scheduled time. Head back to the countdown to see how close we are.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/birthday"
              className="btn-romantic bg-champagne text-charcoal hover:bg-champagne-light"
            >
              View Birthday Countdown
            </Link>
            <Link
              to="/"
              className="btn-champagne border-ivory/25 bg-transparent text-ivory hover:bg-ivory/10"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-charcoal text-ivory"
    >
      <FloatingPetals count={10} dark />

      {/* Top Cinema Bar */}
      <header className="relative z-30 flex items-center justify-between px-4 py-4 sm:px-8">
        <Link
          to="/birthday"
          className="inline-flex items-center gap-2 rounded-full border border-ivory/15 bg-charcoal/60 px-4 py-2 text-xs text-ivory/80 backdrop-blur-md transition hover:text-ivory"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Exit Cinema</span>
        </Link>

        <div className="flex items-center gap-2">
          {isAdminPreview && (
            <span className="hidden rounded-full border border-champagne/40 bg-champagne/15 px-3 py-1 text-[11px] uppercase tracking-widest text-champagne-light sm:inline-block">
              Preview Mode
            </span>
          )}
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? 'Unmute music' : 'Mute music'}
            className="rounded-full border border-ivory/15 bg-charcoal/60 p-2 text-ivory/80 backdrop-blur-md transition hover:text-ivory"
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            className="rounded-full border border-ivory/15 bg-charcoal/60 p-2 text-ivory/80 backdrop-blur-md transition hover:text-ivory"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </button>
        </div>
      </header>

      {/* Main Cinema Stage */}
      <div className="relative z-20 flex flex-1 items-center justify-center px-4 py-6 sm:px-8">
        <AnimatePresence mode="wait">
          {stage === 'intro' && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.9 }}
              className="mx-auto max-w-2xl text-center"
            >
              <p className="text-xs uppercase tracking-[0.35em] text-champagne-light">
                Birthday Surprise Reveal
              </p>
              <h1 className="mt-5 font-serif text-5xl leading-tight text-ivory sm:text-7xl">
                {payload?.finalRevealTitle ||
                  `Happy Birthday, ${settings?.wife_name || '[Her Name]'}`}
              </h1>
              <p className="mx-auto mt-5 max-w-lg text-base leading-relaxed text-ivory/80">
                Every frame here celebrates you and how deeply you are loved. Sit back and enjoy your birthday surprise.
              </p>

              <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <button
                  type="button"
                  onClick={() => handleBeginReveal(!isMusicPlaying)}
                  className="btn-romantic bg-champagne px-8 py-4 text-charcoal hover:bg-champagne-light"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Begin Reveal With Music</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleBeginReveal(false)}
                  className="btn-champagne border-ivory/25 bg-transparent text-ivory hover:bg-ivory/10"
                >
                  Continue Silently
                </button>
              </div>
            </motion.div>
          )}

          {stage === 'slideshow' && activePhoto && (
            <motion.div
              key={activePhoto.id || slideIdx}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.1 }}
              className="flex w-full max-w-5xl flex-col items-center"
            >
              <div className="relative aspect-[4/3] w-full max-h-[68vh] overflow-hidden rounded-3xl border border-ivory/10 bg-charcoal-soft shadow-cinema">
                <img
                  key={`img-${activePhoto.id}-${slideIdx}`}
                  src={activePhoto.url}
                  alt={activePhoto.caption || `Reveal photograph ${slideIdx + 1}`}
                  className={`h-full w-full object-cover ${
                    slideIdx % 2 === 0 ? 'animate-ken-burns-in' : 'animate-ken-burns-pan'
                  } ${isPaused ? 'animate-paused' : ''}`}
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-charcoal/85 via-charcoal/30 to-transparent" />

                {(activePhoto.caption || activePhoto.photo_date) && (
                  <div className="absolute inset-x-0 bottom-0 p-6 text-center sm:p-8">
                    {activePhoto.photo_date && (
                      <p className="text-[11px] uppercase tracking-[0.28em] text-champagne-light">
                        {activePhoto.photo_date}
                      </p>
                    )}
                    {activePhoto.caption && (
                      <p className="mt-1.5 font-serif text-xl text-ivory sm:text-2xl">
                        {activePhoto.caption}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Slideshow Controls */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setSlideIdx((prev) => (prev > 0 ? prev - 1 : photos.length - 1))
                  }
                  aria-label="Previous photograph"
                  className="rounded-full border border-ivory/20 p-2.5 text-ivory/80 hover:bg-ivory/10 hover:text-ivory"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsPaused((p) => !p)}
                  aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
                  className="inline-flex items-center gap-2 rounded-full border border-champagne/45 bg-champagne/15 px-5 py-2 text-xs font-medium uppercase tracking-widest text-champagne-light hover:bg-champagne/25"
                >
                  {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                  <span>{isPaused ? 'Resume' : 'Pause'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (slideIdx < photos.length - 1) {
                      setSlideIdx((prev) => prev + 1);
                    } else {
                      setStage('finale');
                      celebrate('grand');
                    }
                  }}
                  aria-label="Next photograph"
                  className="rounded-full border border-ivory/20 p-2.5 text-ivory/80 hover:bg-ivory/10 hover:text-ivory"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={handleReplay}
                  aria-label="Replay slideshow"
                  className="rounded-full border border-ivory/20 p-2.5 text-ivory/80 hover:bg-ivory/10 hover:text-ivory"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-3 text-xs tracking-widest text-ivory/50">
                {slideIdx + 1} / {photos.length}
              </p>
            </motion.div>
          )}

          {stage === 'finale' && (
            <motion.div
              key="finale"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1 }}
              className="mx-auto w-full max-w-5xl py-4"
            >
              <div className="grid items-center gap-10 lg:grid-cols-12">
                {/* Collage / Highlight Photo */}
                <div className="lg:col-span-6">
                  {photos.length > 1 ? (
                    <div className="grid grid-cols-2 gap-3">
                      {photos.slice(0, 4).map((p, i) => (
                        <div
                          key={p.id || i}
                          className={`overflow-hidden rounded-2xl border p-1.5 shadow-cinema ${
                            finalHighlightPhoto?.id === p.id
                              ? 'border-champagne/70 bg-champagne/10'
                              : 'border-ivory/15 bg-charcoal-soft'
                          }`}
                        >
                          <img
                            src={p.url}
                            alt={p.caption || 'Keepsake collage'}
                            className="aspect-[4/5] w-full rounded-xl object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  ) : finalHighlightPhoto ? (
                    <div className="overflow-hidden rounded-3xl border border-champagne/40 bg-charcoal-soft p-2 shadow-cinema">
                      <img
                        src={finalHighlightPhoto.url}
                        alt={finalHighlightPhoto.caption || 'Final birthday keepsake'}
                        className="aspect-[4/5] w-full rounded-2xl object-cover"
                      />
                    </div>
                  ) : null}
                </div>

                {/* Final Letter */}
                <div className="rounded-3xl glass-cinema p-7 sm:p-10 lg:col-span-6">
                  <p className="text-xs uppercase tracking-[0.3em] text-champagne-light">
                    For You, Always
                  </p>
                  <h2 className="mt-3 font-serif text-3xl text-ivory sm:text-4xl">
                    {payload?.finalRevealTitle || 'Happy Birthday, My Love'}
                  </h2>
                  <p className="mt-5 whitespace-pre-line text-base leading-relaxed text-ivory/85">
                    {payload?.finalMessage}
                  </p>
                  <p className="mt-7 font-serif text-xl italic text-champagne-light">
                    — {payload?.finalClosingSignature || 'Forever yours'}
                  </p>

                  <div className="mt-8 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={handleReplay}
                      className="btn-romantic bg-champagne text-charcoal hover:bg-champagne-light"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Replay Slideshow
                    </button>
                    <Link
                      to="/memories"
                      className="btn-champagne border-ivory/25 bg-transparent text-ivory hover:bg-ivory/10"
                    >
                      Revisit Our Memories
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

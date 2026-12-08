import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Lock, RefreshCw, Sparkles, Unlock } from 'lucide-react';
import { useBirthdayUnlock } from '../hooks/useBirthdayUnlock';
import { useSiteSettings } from '../hooks/useSiteSettings';
import { celebrate } from '../utils/celebration';
import { formatDateTimeInZone } from '../utils/dateUtils';
import { TextReveal } from '../components/animations/TextReveal';
import { ErrorState, LoadingState } from '../components/common/LoadingState';

export default function Birthday() {
  const { settings } = useSiteSettings();
  const {
    loading,
    error,
    unlocked,
    isAdminPreview,
    timezone,
    targetIso,
    countdown,
    refreshUnlock,
  } = useBirthdayUnlock({ preview: false, includePayload: false });

  const celebratedRef = useRef(false);

  useEffect(() => {
    if (unlocked && !celebratedRef.current) {
      celebratedRef.current = true;
      celebrate('birthday');
    }
  }, [unlocked]);

  const timeUnits = [
    { label: 'Days', value: countdown.days },
    { label: 'Hours', value: countdown.hours },
    { label: 'Minutes', value: countdown.minutes },
    { label: 'Seconds', value: countdown.seconds },
  ];

  return (
    <div className="py-16 sm:py-24">
      <div className="editorial-container max-w-3xl">
        <header className="text-center">
          <p className="text-xs font-medium uppercase tracking-[0.28em] text-rose-deep">
            Anticipation
          </p>
          <h1 className="mt-3 font-serif text-4xl text-burgundy sm:text-5xl">
            <TextReveal text="The Birthday Reveal" mode="words" as="span" />
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-ink-muted">
            Something unforgettable is waiting behind the clock—guarded until the exact moment your birthday begins.
          </p>
        </header>

        {loading ? (
          <LoadingState message="Checking the midnight clock…" />
        ) : error ? (
          <ErrorState message={error} onRetry={refreshUnlock} />
        ) : unlocked ? (
          <section className="mt-12 rounded-[2rem] border border-champagne/55 bg-gradient-to-br from-charcoal via-charcoal-soft to-burgundy-deep p-8 text-center text-ivory shadow-cinema sm:p-12">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-champagne/50 bg-champagne/15 text-champagne-light">
              <Unlock className="h-7 w-7" />
            </div>

            {isAdminPreview && (
              <span className="mt-4 inline-block rounded-full bg-champagne/20 px-3.5 py-1 text-xs uppercase tracking-[0.2em] text-champagne-light">
                Admin Preview Mode Active
              </span>
            )}

            <h2 className="mt-5 font-serif text-3xl text-champagne-light sm:text-4xl">
              Your Surprise Is Ready
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-ivory/80 sm:text-base">
              Happy Birthday, {settings?.wife_name || '[Her Name]'}. Turn the volume up if you wish, take a breath, and step inside your private cinema reveal.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link to="/reveal" className="btn-romantic bg-champagne text-charcoal hover:bg-champagne-light">
                <Sparkles className="h-4 w-4" />
                <span>Your Surprise Is Ready</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </section>
        ) : (
          <section className="mt-12 space-y-8">
            {/* Live Countdown Cards */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {timeUnits.map((unit) => (
                <div
                  key={unit.label}
                  className="rounded-3xl border border-champagne/30 bg-white/85 p-6 text-center shadow-soft"
                >
                  <p className="font-serif text-4xl font-semibold text-burgundy sm:text-5xl">
                    {String(unit.value).padStart(2, '0')}
                  </p>
                  <p className="mt-2 text-xs uppercase tracking-[0.22em] text-ink-subtle">
                    {unit.label}
                  </p>
                </div>
              ))}
            </div>

            {/* Locked Keepsake Card */}
            <div className="rounded-[2rem] border border-champagne/35 bg-gradient-to-b from-cream to-blush-soft/50 p-8 text-center shadow-editorial sm:p-12">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-champagne/40 bg-white text-burgundy shadow-sm">
                <Lock className="h-6 w-6" />
              </div>

              <h2 className="mt-5 font-serif text-2xl text-burgundy sm:text-3xl">
                Sealed Until Midnight
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-ink-muted sm:text-base">
                The final photographic slideshow and personal letter are locked until your birthday arrives. While we wait, explore our memories, browse the gallery, or shake your phone for surprises.
              </p>

              {targetIso && (
                <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-1.5 text-xs text-ink-muted">
                  <Clock className="h-3.5 w-3.5 text-champagne-dark" />
                  <span>
                    Unlocks {formatDateTimeInZone(targetIso, timezone)} ({timezone})
                  </span>
                </p>
              )}

              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={refreshUnlock}
                  className="btn-champagne"
                >
                  <RefreshCw className="h-4 w-4" />
                  Recheck Countdown
                </button>
                <Link to="/memories" className="btn-romantic">
                  Explore Our Memories
                </Link>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

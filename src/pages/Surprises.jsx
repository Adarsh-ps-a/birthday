import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Gift,
  Heart,
  Image as ImageIcon,
  MessageCircleHeart,
  Smartphone,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { getStoryStore, STORE_UPDATED_EVENT } from '../services/localStore';
import { useShakeDetection } from '../hooks/useShakeDetection';
import { celebrate } from '../utils/celebration';
import { TextReveal } from '../components/animations/TextReveal';
import { ChapterNextCard } from '../components/common/ChapterNextCard';
import { EmptyState } from '../components/common/LoadingState';

const TYPE_META = {
  message: { label: 'Love Note', icon: MessageCircleHeart },
  compliment: { label: 'Compliment', icon: Sparkles },
  memory: { label: 'Memory Spark', icon: Heart },
  photo: { label: 'Snapshot', icon: ImageIcon },
  wish: { label: 'Birthday Note', icon: Gift },
  audio: { label: 'Voice Note', icon: Volume2 },
};

const SENSITIVITY_OPTIONS = [
  { label: 'Gentle', threshold: 13 },
  { label: 'Balanced', threshold: 18 },
  { label: 'Firm', threshold: 25 },
];

export default function Surprises() {
  const [surprises, setSurprises] = useState([]);
  const [activeSurprise, setActiveSurprise] = useState(null);
  const [revealedCount, setRevealedCount] = useState(0);
  const [discoveredIds, setDiscoveredIds] = useState([]);
  const [threshold, setThreshold] = useState(18);
  const seenIdsRef = useRef(new Set());

  const loadSurprises = useCallback(() => {
    const list = (getStoryStore().surprises || []).filter((s) => s.is_active !== false);
    setSurprises(list);
  }, []);

  useEffect(() => {
    loadSurprises();
    window.addEventListener(STORE_UPDATED_EVENT, loadSurprises);
    return () => window.removeEventListener(STORE_UPDATED_EVENT, loadSurprises);
  }, [loadSurprises]);

  const revealRandomSurprise = useCallback(() => {
    if (!surprises.length) return;

    let pool = surprises.filter((s) => !seenIdsRef.current.has(s.id));
    if (pool.length === 0) {
      seenIdsRef.current.clear();
      pool = surprises.filter((s) => s.id !== activeSurprise?.id);
      if (pool.length === 0) pool = surprises;
    }

    const chosen = pool[Math.floor(Math.random() * pool.length)];
    seenIdsRef.current.add(chosen.id);
    setDiscoveredIds((prev) => (prev.includes(chosen.id) ? prev : [...prev, chosen.id]));
    setActiveSurprise(chosen);
    setRevealedCount((c) => c + 1);
    celebrate('small');
  }, [activeSurprise?.id, surprises]);

  const {
    isSupported,
    requiresPermission,
    permissionStatus,
    requestPermission,
  } = useShakeDetection({
    threshold,
    cooldownMs: 2000,
    enabled: surprises.length > 0,
    onShake: revealRandomSurprise,
  });

  const activeMeta = activeSurprise
    ? TYPE_META[activeSurprise.surprise_type] || TYPE_META.message
    : null;
  const ActiveIcon = activeMeta?.icon || Sparkles;

  const discoveredCount = surprises.filter((s) => discoveredIds.includes(s.id)).length;
  const allDiscovered = surprises.length > 0 && discoveredCount === surprises.length;
  const progressPct = surprises.length > 0 ? Math.round((discoveredCount / surprises.length) * 100) : 0;

  return (
    <div className="py-16 sm:py-24">
      <div className="editorial-container max-w-3xl">
        <header className="text-center">
          <p className="text-xs font-medium uppercase tracking-[0.28em] text-rose-deep">
            Interactive Keepsakes
          </p>
          <h1 className="mt-3 font-serif text-4xl text-burgundy sm:text-5xl">
            <TextReveal text="Hidden Surprises" mode="words" as="span" />
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-ink-muted">
            Give your phone a gentle shake—or tap the button below—to uncover a random love note, compliment, or memory.
          </p>
        </header>

        {surprises.length === 0 ? (
          <EmptyState
            title="No surprises added yet"
            description="Add notes, photos, or audio surprises inside src/data/storyConfig.json."
          />
        ) : (
          <div className="mt-12 space-y-8">
            <div className="rounded-3xl border border-champagne/30 bg-white/80 p-6 text-center shadow-soft sm:p-8">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blush-soft text-burgundy">
                <Smartphone className="h-6 w-6" />
              </div>

              <h2 className="mt-4 font-serif text-2xl text-burgundy">
                Shake to Reveal
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
                {!isSupported
                  ? 'Motion sensors are not available on this browser or desktop device—use the button below anytime.'
                  : permissionStatus === 'prompt' && requiresPermission
                    ? 'On iPhone/iPad, tap below to grant motion sensor permission for shake detection.'
                    : permissionStatus === 'denied'
                      ? 'Motion permission was declined. You can still reveal surprises with the button below.'
                      : 'Motion listening is active. Shake your phone gently whenever you want a new surprise.'}
              </p>

              {/* Surprise Discovery Progress Tracker */}
              <div className="mx-auto mt-5 max-w-xs">
                <div className="flex items-center justify-between text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1.5 font-medium text-burgundy">
                    {allDiscovered && <CheckCircle2 className="h-3.5 w-3.5 text-champagne-dark" />}
                    {discoveredCount} of {surprises.length} uncovered
                  </span>
                  <span>{progressPct}%</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-cream">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-rose-dusty via-champagne to-burgundy transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                {allDiscovered && (
                  <p className="mt-2 text-[11px] text-rose-deep">
                    All surprises uncovered—tap anytime to revisit a favorite.
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                {requiresPermission && permissionStatus === 'prompt' && (
                  <button
                    type="button"
                    onClick={requestPermission}
                    className="btn-champagne"
                  >
                    <Smartphone className="h-4 w-4" />
                    Enable Shake Detection
                  </button>
                )}

                <button
                  type="button"
                  onClick={revealRandomSurprise}
                  className="btn-romantic"
                >
                  <Sparkles className="h-4 w-4" />
                  Reveal a Surprise
                </button>
              </div>

              {isSupported && permissionStatus === 'granted' && (
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2 border-t border-champagne/15 pt-5 text-xs text-ink-muted">
                  <span className="mr-1 uppercase tracking-wider text-ink-subtle">
                    Shake Sensitivity:
                  </span>
                  {SENSITIVITY_OPTIONS.map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setThreshold(opt.threshold)}
                      className={`rounded-full px-3 py-1 transition ${
                        threshold === opt.threshold
                          ? 'bg-burgundy text-ivory'
                          : 'bg-cream text-ink-muted hover:text-burgundy'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <AnimatePresence mode="wait">
              {activeSurprise ? (
                <motion.article
                  key={`${activeSurprise.id}-${revealedCount}`}
                  initial={{ opacity: 0, y: 18, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-3xl border border-champagne/45 bg-gradient-to-br from-white via-ivory to-blush-soft/45 p-7 shadow-editorial sm:p-10"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="inline-flex items-center gap-2 rounded-full bg-blush/70 px-3.5 py-1 text-xs font-medium uppercase tracking-[0.18em] text-burgundy">
                      <ActiveIcon className="h-3.5 w-3.5" />
                      {activeMeta?.label}
                    </span>
                    <span className="text-xs text-ink-subtle">
                      Surprise #{revealedCount}
                    </span>
                  </div>

                  <h3 className="mt-5 font-serif text-2xl text-burgundy sm:text-3xl">
                    {activeSurprise.title}
                  </h3>
                  <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-ink">
                    {activeSurprise.content}
                  </p>

                  {activeSurprise.media_url && activeSurprise.surprise_type === 'audio' ? (
                    <div className="mt-6 rounded-2xl border border-champagne/25 bg-white/80 p-4">
                      <p className="mb-2 text-xs font-medium uppercase tracking-widest text-rose-deep">
                        Audio Message
                      </p>
                      <audio controls src={activeSurprise.media_url} className="w-full" />
                    </div>
                  ) : activeSurprise.media_url ? (
                    <div className="mt-6 overflow-hidden rounded-2xl bg-cream shadow-soft">
                      <img
                        src={activeSurprise.media_url}
                        alt={activeSurprise.title}
                        className="max-h-96 w-full object-cover"
                      />
                    </div>
                  ) : null}
                </motion.article>
              ) : (
                <div className="rounded-3xl border border-dashed border-champagne/40 bg-cream/40 p-10 text-center">
                  <Heart className="mx-auto h-7 w-7 text-rose-dusty" />
                  <p className="mt-3 font-serif text-lg italic text-ink-muted">
                    {surprises.length} surprises waiting to be uncovered.
                  </p>
                </div>
              )}
            </AnimatePresence>
          </div>
        )}

        <ChapterNextCard
          eyebrow="Next Chapter"
          title="The Midnight Countdown"
          description="Head over to see when your final birthday surprise unlocks."
          primaryTo="/birthday"
          primaryLabel="View Birthday Countdown"
          secondaryTo="/music"
          secondaryLabel="Open Music Player"
        />
      </div>
    </div>
  );
}

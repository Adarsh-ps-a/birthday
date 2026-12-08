import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { getStoryStore, STORE_UPDATED_EVENT } from '../services/localStore';
import { useSiteSettings } from '../hooks/useSiteSettings';
import { AnimatedTimeline } from '../components/animations/AnimatedTimeline';
import { TextReveal } from '../components/animations/TextReveal';
import { ScrollReveal } from '../components/animations/ScrollReveal';
import { Lightbox } from '../components/common/Lightbox';
import { EmptyState } from '../components/common/LoadingState';
import { formatEditorialDate } from '../utils/dateUtils';

export default function Memories() {
  const { settings } = useSiteSettings();
  const [memories, setMemories] = useState([]);
  const [lightboxIdx, setLightboxIdx] = useState(-1);

  const loadMemories = useCallback(() => {
    const list = (getStoryStore().memories || [])
      .filter((m) => m.is_active !== false)
      .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
    setMemories(list);
  }, []);

  useEffect(() => {
    loadMemories();
    window.addEventListener(STORE_UPDATED_EVENT, loadMemories);
    return () => window.removeEventListener(STORE_UPDATED_EVENT, loadMemories);
  }, [loadMemories]);

  const lightboxItems = useMemo(
    () =>
      memories
        .filter((m) => Boolean(m.image_url))
        .map((m) => ({
          id: m.id,
          image_url: m.image_url,
          title: m.title,
          description: m.description,
          dateLabel: m.memory_date
            ? formatEditorialDate(m.memory_date, settings?.timezone)
            : undefined,
        })),
    [memories, settings?.timezone]
  );

  const handleSelectPhoto = (memory) => {
    const idx = lightboxItems.findIndex((item) => item.id === memory.id);
    if (idx >= 0) setLightboxIdx(idx);
  };

  return (
    <div className="py-16 sm:py-24">
      <div className="editorial-container">
        <header className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.28em] text-rose-deep">
            Personal Story Timeline
          </p>
          <h1 className="mt-3 font-serif text-4xl text-burgundy sm:text-5xl">
            <TextReveal text="Our Memories" mode="words" as="span" />
          </h1>
          <TextReveal
            text={
              settings?.story_intro_text ||
              'Every chapter, photograph, and quiet milestone that brought us here.'
            }
            mode="blur"
            delay={0.2}
            className="mt-4 text-base leading-relaxed text-ink-muted"
          />
        </header>

        <div className="mt-14">
          {memories.length === 0 ? (
            <EmptyState
              title="No memories published yet"
              description="Add relationship milestones and photographs in src/data/storyConfig.json."
            />
          ) : (
            <AnimatedTimeline
              memories={memories}
              timezone={settings?.timezone}
              onSelectPhoto={handleSelectPhoto}
            />
          )}
        </div>

        <ScrollReveal className="mt-20 rounded-3xl border border-champagne/30 bg-cream/70 p-8 text-center shadow-soft sm:p-12">
          <Sparkles className="mx-auto h-6 w-6 text-champagne-dark" />
          <h2 className="mt-3 font-serif text-2xl text-burgundy sm:text-3xl">
            Ready for a Little Surprise?
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-ink-muted">
            Next up: shake your phone (or tap the button) to uncover hidden notes, compliments, and keepsakes.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/surprises" className="btn-romantic">
              <span>Discover Hidden Surprises</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/gallery" className="btn-champagne">
              Browse Full Gallery
            </Link>
          </div>
        </ScrollReveal>
      </div>

      <Lightbox
        items={lightboxItems}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(-1)}
        onChangeIndex={setLightboxIdx}
      />
    </div>
  );
}

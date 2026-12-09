import { useCallback, useEffect, useMemo, useState } from 'react';
import { getStoryStore, STORE_UPDATED_EVENT } from '../services/localStore';
import { useSiteSettings } from '../hooks/useSiteSettings';
import { AnimatedTimeline } from '../components/animations/AnimatedTimeline';
import { BirthdayHeader } from '../components/common/BirthdayHeader';
import { ChapterNextCard } from '../components/common/ChapterNextCard';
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
        <BirthdayHeader
          sectionLabel="Birthday Memories"
          title="Our Favorite Moments Together"
          description={
            settings?.story_intro_text ||
            'Every photograph, birthday wish, and quiet milestone worth celebrating today.'
          }
          confettiOnMount="birthday"
        />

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

        <ChapterNextCard
          eyebrow="Keep Celebrating"
          title="Explore Your Birthday Photo Gallery"
          description="Browse every favorite frame before uncovering hidden birthday surprises."
          primaryTo="/gallery"
          primaryLabel="Open Photo Gallery"
          secondaryTo="/surprises"
          secondaryLabel="Birthday Surprises"
        />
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

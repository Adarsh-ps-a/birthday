import { useCallback, useEffect, useState } from 'react';
import { Expand } from 'lucide-react';
import { getStoryStore, STORE_UPDATED_EVENT } from '../services/localStore';
import { TextReveal } from '../components/animations/TextReveal';
import { ImageMaskReveal } from '../components/animations/ImageMaskReveal';
import { ChapterNextCard } from '../components/common/ChapterNextCard';
import { Lightbox } from '../components/common/Lightbox';
import { EmptyState } from '../components/common/LoadingState';

export default function Gallery() {
  const [photos, setPhotos] = useState([]);
  const [activeIndex, setActiveIndex] = useState(-1);

  const loadGallery = useCallback(() => {
    const list = (getStoryStore().galleryPhotos || [])
      .filter((p) => p.is_active !== false)
      .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
    setPhotos(list);
  }, []);

  useEffect(() => {
    loadGallery();
    window.addEventListener(STORE_UPDATED_EVENT, loadGallery);
    return () => window.removeEventListener(STORE_UPDATED_EVENT, loadGallery);
  }, [loadGallery]);

  return (
    <div className="py-16 sm:py-24">
      <div className="editorial-container">
        <header className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.28em] text-rose-deep">
            Editorial Collection
          </p>
          <h1 className="mt-3 font-serif text-4xl text-burgundy sm:text-5xl">
            <TextReveal text="Photo Gallery" mode="words" as="span" />
          </h1>
          <p className="mt-4 text-base text-ink-muted">
            Tap any frame to open the full-screen viewer. Swipe or use arrow keys to move through the collection.
          </p>
        </header>

        <div className="mt-14">
          {photos.length === 0 ? (
            <EmptyState
              title="No gallery photographs yet"
              description="Add photos in src/data/storyConfig.json."
            />
          ) : (
            <div className="columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
              {photos.map((photo, idx) => (
                <figure
                  key={photo.id || idx}
                  className="group break-inside-avoid overflow-hidden rounded-3xl border border-champagne/20 bg-white p-3 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-editorial"
                >
                  <button
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className="relative block w-full overflow-hidden rounded-2xl bg-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
                    aria-label={`Open ${photo.title || photo.caption || 'gallery photo'}`}
                  >
                    <ImageMaskReveal
                      src={photo.image_url}
                      alt={photo.title || photo.caption || 'Gallery photograph'}
                      direction={idx % 2 === 0 ? 'up' : 'left'}
                      imgClassName="group-hover:scale-105"
                    />
                    <span className="pointer-events-none absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-charcoal/65 text-ivory opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                      <Expand className="h-4 w-4" />
                    </span>
                  </button>

                  {(photo.title || photo.caption) && (
                    <figcaption className="px-2 pb-1 pt-3">
                      {photo.title ? (
                        <p className="font-serif text-base text-burgundy">
                          {photo.title}
                        </p>
                      ) : null}
                      {photo.caption ? (
                        <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                          {photo.caption}
                        </p>
                      ) : null}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          )}
        </div>

        <ChapterNextCard
          eyebrow="Next Chapter"
          title="Uncover Hidden Surprises"
          description="Give your phone a gentle shake—or tap to reveal—for love notes and favorite moments."
          primaryTo="/surprises"
          primaryLabel="Go to Hidden Surprises"
          secondaryTo="/birthday"
          secondaryLabel="View Countdown"
        />
      </div>

      <Lightbox
        items={photos}
        activeIndex={activeIndex}
        onClose={() => setActiveIndex(-1)}
        onChangeIndex={setActiveIndex}
      />
    </div>
  );
}

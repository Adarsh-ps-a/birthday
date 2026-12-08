import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * StickyStorySection - Keeps a curated photograph fixed on desktop while
 * personal narrative chapters transition smoothly on scroll.
 */
export function StickyStorySection({ chapters = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const stepRefs = useRef([]);

  useEffect(() => {
    if (!chapters.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-index'));
            if (!Number.isNaN(idx)) {
              setActiveIndex(idx);
            }
          }
        });
      },
      { rootMargin: '-40% 0px -40% 0px', threshold: 0.1 }
    );

    stepRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [chapters]);

  if (!chapters.length) return null;

  const activeChapter = chapters[activeIndex] || chapters[0];

  return (
    <section className="py-16 md:py-24">
      <div className="editorial-container">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Sticky Photograph Column (Desktop) */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-cream shadow-editorial">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeChapter.image_url || activeIndex}
                    src={activeChapter.image_url || '/placeholders/assets/memory-1.jpg'}
                    alt={activeChapter.title}
                    initial={{ opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full w-full object-cover"
                  />
                </AnimatePresence>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/80 via-charcoal/30 to-transparent p-6 text-ivory">
                  <p className="text-xs uppercase tracking-[0.2em] text-champagne-light">
                    {activeChapter.eyebrow || `Moment 0${activeIndex + 1}`}
                  </p>
                  <p className="mt-1 font-serif text-xl">{activeChapter.title}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Scrolling Narrative Column */}
          <div className="space-y-8 lg:col-span-7 lg:space-y-24 lg:py-8">
            {chapters.map((chapter, idx) => {
              const isActive = idx === activeIndex;
              return (
                <div
                  key={chapter.id || idx}
                  data-index={idx}
                  ref={(el) => {
                    stepRefs.current[idx] = el;
                  }}
                  className={`rounded-3xl border p-7 transition-all duration-500 sm:p-9 ${
                    isActive
                      ? 'border-champagne/50 bg-white/85 shadow-soft'
                      : 'border-champagne/15 bg-white/40 opacity-75'
                  }`}
                >
                  <span className="text-xs font-medium uppercase tracking-[0.22em] text-rose-deep">
                    {chapter.eyebrow || `Chapter 0${idx + 1}`}
                  </span>
                  <h3 className="mt-2 font-serif text-2xl text-burgundy sm:text-3xl">
                    {chapter.title}
                  </h3>
                  <p className="mt-4 text-base leading-relaxed text-ink-muted">
                    {chapter.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

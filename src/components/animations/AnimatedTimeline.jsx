import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Calendar, MapPin, Heart } from 'lucide-react';
import { ImageMaskReveal } from './ImageMaskReveal';
import { formatEditorialDate } from '../../utils/dateUtils';
import { prefersReducedMotion } from '../../utils/celebration';

gsap.registerPlugin(ScrollTrigger);

/**
 * AnimatedTimeline - Vertical relationship timeline with progressive line fill,
 * alternating desktop cards, and clean single-column mobile layout.
 */
export function AnimatedTimeline({ memories = [], timezone = 'Asia/Kolkata', onSelectPhoto }) {
  const containerRef = useRef(null);
  const progressLineRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion() || !containerRef.current || !progressLineRef.current) {
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        progressLineRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          transformOrigin: 'top center',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 65%',
            end: 'bottom 80%',
            scrub: 0.4,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [memories.length]);

  return (
    <div ref={containerRef} className="relative py-8">
      {/* Vertical Guide Line */}
      <div
        aria-hidden="true"
        className="absolute bottom-8 left-4 top-8 w-px bg-champagne/25 md:left-1/2 md:-translate-x-1/2"
      />
      <div
        ref={progressLineRef}
        aria-hidden="true"
        className="absolute bottom-8 left-4 top-8 w-[2px] bg-gradient-to-b from-rose-dusty via-champagne to-burgundy md:left-1/2 md:-translate-x-1/2"
      />

      <div className="space-y-16 md:space-y-24">
        {memories.map((memory, idx) => {
          const isEven = idx % 2 === 0;
          return (
            <article
              key={memory.id || idx}
              className="relative grid grid-cols-1 items-center gap-8 pl-11 md:grid-cols-2 md:gap-14 md:pl-0"
            >
              {/* Timeline Node */}
              <div
                aria-hidden="true"
                className="absolute left-[9px] top-6 z-10 flex h-4 w-4 items-center justify-center rounded-full border-2 border-ivory bg-burgundy shadow-sm md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2"
              />

              {/* Photo Card */}
              <div className={isEven ? 'md:pr-6' : 'md:order-2 md:pl-6'}>
                <div className="group rounded-2xl bg-white p-3.5 pb-5 shadow-polaroid transition-transform duration-500 hover:-translate-y-1">
                  {memory.image_url ? (
                    <button
                      type="button"
                      onClick={() => onSelectPhoto?.(memory)}
                      className="block w-full overflow-hidden rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
                      aria-label={`View full photograph: ${memory.title}`}
                    >
                      <ImageMaskReveal
                        src={memory.image_url}
                        alt={memory.title}
                        direction={isEven ? 'left' : 'right'}
                        className="aspect-[4/5] w-full rounded-xl bg-cream"
                        imgClassName="group-hover:scale-105"
                      />
                    </button>
                  ) : null}

                  <div className="mt-4 flex items-center justify-between px-1 text-xs text-ink-subtle">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-champagne-dark" />
                      {memory.memory_date
                        ? formatEditorialDate(memory.memory_date, timezone)
                        : 'Timeless'}
                    </span>
                    {memory.location ? (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-rose-dusty" />
                        {memory.location}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              {/* Editorial Story Text */}
              <div className={isEven ? 'md:pl-6' : 'md:order-1 md:pr-6 md:text-right'}>
                <span className="inline-block text-xs font-medium uppercase tracking-[0.22em] text-champagne-dark">
                  Memory {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-2 font-serif text-2xl text-burgundy sm:text-3xl">
                  {memory.title}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-ink-muted">
                  {memory.description}
                </p>
                {memory.personal_note ? (
                  <blockquote
                    className={`mt-5 rounded-2xl border border-champagne/25 bg-cream/70 p-4 text-sm italic text-ink ${
                      !isEven ? 'md:ml-auto md:max-w-md' : 'md:max-w-md'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 text-rose-deep not-italic text-xs uppercase tracking-widest mb-1">
                      <Heart className="h-3 w-3 fill-rose-dusty text-rose-dusty" />
                      Personal Note
                    </span>
                    <p>“{memory.personal_note}”</p>
                  </blockquote>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

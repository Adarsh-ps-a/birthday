import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../../utils/celebration';

gsap.registerPlugin(ScrollTrigger);

const INITIAL_OFFSETS = [
  { x: -36, y: -24, rotate: -7, scale: 0.92 },
  { x: 32, y: -18, rotate: 6, scale: 0.94 },
  { x: -24, y: 28, rotate: 5, scale: 0.92 },
  { x: 38, y: 24, rotate: -6, scale: 0.94 },
];

/**
 * PhotoCollageAnimation - Photographs start scattered & slightly tilted,
 * then glide cleanly into an aligned editorial collage as the user scrolls.
 */
export function PhotoCollageAnimation({ photos = [], title, subtitle }) {
  const containerRef = useRef(null);
  const cardsRef = useRef([]);

  useEffect(() => {
    if (prefersReducedMotion() || !containerRef.current) return undefined;

    const ctx = gsap.context(() => {
      cardsRef.current.forEach((card, idx) => {
        if (!card) return;
        const offset = INITIAL_OFFSETS[idx % INITIAL_OFFSETS.length];
        gsap.fromTo(
          card,
          {
            x: offset.x,
            y: offset.y,
            rotation: offset.rotate,
            scale: offset.scale,
            opacity: 0.72,
          },
          {
            x: 0,
            y: 0,
            rotation: 0,
            scale: 1,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: containerRef.current,
              start: 'top 80%',
              end: 'center 55%',
              scrub: 0.7,
            },
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, [photos.length]);

  const displayPhotos = photos.slice(0, 4);
  if (!displayPhotos.length) return null;

  return (
    <section ref={containerRef} className="py-16 sm:py-24">
      <div className="editorial-container">
        {(title || subtitle) && (
          <div className="mx-auto mb-12 max-w-2xl text-center">
            {subtitle && (
              <p className="text-xs font-medium uppercase tracking-[0.25em] text-rose-deep">
                {subtitle}
              </p>
            )}
            {title && (
              <h2 className="mt-2 font-serif text-3xl text-burgundy sm:text-4xl">
                {title}
              </h2>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {displayPhotos.map((photo, idx) => (
            <div
              key={photo.id || idx}
              ref={(el) => {
                cardsRef.current[idx] = el;
              }}
              className="overflow-hidden rounded-2xl bg-white p-2.5 shadow-polaroid will-change-transform"
            >
              <div className="aspect-[4/5] overflow-hidden rounded-xl bg-cream">
                <img
                  src={photo.url || photo.image_url}
                  alt={photo.caption || photo.title || 'Collage keepsake'}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              {photo.caption ? (
                <p className="mt-2.5 truncate px-1 text-center font-serif text-xs italic text-ink-muted">
                  {photo.caption}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

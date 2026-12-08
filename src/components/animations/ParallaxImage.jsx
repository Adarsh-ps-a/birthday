import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../../utils/celebration';

gsap.registerPlugin(ScrollTrigger);

/**
 * ParallaxImage - Applies subtle GPU-accelerated parallax depth on scroll.
 */
export function ParallaxImage({
  src,
  alt = '',
  speed = 28,
  className = '',
  imgClassName = '',
}) {
  const containerRef = useRef(null);
  const imgRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion() || !containerRef.current || !imgRef.current) {
      return undefined;
    }

    const isMobile = window.innerWidth < 768;
    const distance = isMobile ? speed * 0.45 : speed;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        imgRef.current,
        { y: -distance, scale: 1.08 },
        {
          y: distance,
          scale: 1.08,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [speed]);

  return (
    <div ref={containerRef} className={`overflow-hidden ${className}`}>
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading="lazy"
        className={`h-full w-full object-cover will-change-transform ${imgClassName}`}
      />
    </div>
  );
}

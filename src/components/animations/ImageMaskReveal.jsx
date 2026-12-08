import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../../utils/celebration';

gsap.registerPlugin(ScrollTrigger);

/**
 * ImageMaskReveal - Smooth clip-path & gentle scale reveal as photo enters viewport.
 */
export function ImageMaskReveal({
  src,
  alt = '',
  direction = 'up',
  className = '',
  imgClassName = '',
  onClick,
}) {
  const wrapperRef = useRef(null);
  const imgRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion() || !wrapperRef.current || !imgRef.current) {
      return undefined;
    }

    const initialClip =
      direction === 'left'
        ? 'inset(0 100% 0 0)'
        : direction === 'right'
          ? 'inset(0 0 0 100%)'
          : 'inset(14% 0 0 0)';

    const ctx = gsap.context(() => {
      gsap.fromTo(
        wrapperRef.current,
        { clipPath: initialClip, opacity: 0.6 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          duration: 1.05,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: wrapperRef.current,
            start: 'top 86%',
            once: true,
          },
        }
      );

      gsap.fromTo(
        imgRef.current,
        { scale: 1.09 },
        {
          scale: 1,
          duration: 1.25,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: wrapperRef.current,
            start: 'top 86%',
            once: true,
          },
        }
      );
    }, wrapperRef);

    return () => ctx.revert();
  }, [direction]);

  return (
    <div
      ref={wrapperRef}
      onClick={onClick}
      className={`overflow-hidden will-change-transform ${className}`}
    >
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading="lazy"
        className={`h-full w-full object-cover transition-transform duration-700 ${imgClassName}`}
      />
    </div>
  );
}

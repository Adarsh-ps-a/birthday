import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

/**
 * Accessible full-screen photo lightbox supporting keyboard arrows,
 * Escape close, and mobile horizontal swipe gestures.
 */
export function Lightbox({
  items = [],
  activeIndex = -1,
  onClose,
  onChangeIndex,
}) {
  const touchStartX = useRef(null);
  const isOpen = activeIndex >= 0 && activeIndex < items.length;
  const activeItem = isOpen ? items[activeIndex] : null;

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
      if (e.key === 'ArrowRight' && items.length > 1) {
        onChangeIndex?.((activeIndex + 1) % items.length);
      }
      if (e.key === 'ArrowLeft' && items.length > 1) {
        onChangeIndex?.((activeIndex - 1 + items.length) % items.length);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeIndex, isOpen, items.length, onChangeIndex, onClose]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || items.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = endX - touchStartX.current;
    if (Math.abs(diff) > 48) {
      if (diff < 0) {
        onChangeIndex?.((activeIndex + 1) % items.length);
      } else {
        onChangeIndex?.((activeIndex - 1 + items.length) % items.length);
      }
    }
    touchStartX.current = null;
  };

  return (
    <AnimatePresence>
      {isOpen && activeItem ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title || activeItem.caption || 'Photo viewer'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/95 p-4 backdrop-blur-md sm:p-8"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo viewer"
            className="absolute right-4 top-4 z-20 rounded-full border border-ivory/20 bg-charcoal/70 p-2.5 text-ivory transition hover:bg-charcoal sm:right-6 sm:top-6"
          >
            <X className="h-5 w-5" />
          </button>

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeIndex?.((activeIndex - 1 + items.length) % items.length);
                }}
                aria-label="Previous photograph"
                className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full border border-ivory/20 bg-charcoal/70 p-2.5 text-ivory transition hover:bg-charcoal sm:left-6 sm:p-3"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeIndex?.((activeIndex + 1) % items.length);
                }}
                aria-label="Next photograph"
                className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full border border-ivory/20 bg-charcoal/70 p-2.5 text-ivory transition hover:bg-charcoal sm:right-6 sm:p-3"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <motion.div
            key={activeItem.id || activeIndex}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.3 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88vh] max-w-4xl flex-col items-center"
          >
            <img
              src={activeItem.image_url || activeItem.url}
              alt={activeItem.title || activeItem.caption || 'Memory photograph'}
              className="max-h-[72vh] w-auto rounded-2xl object-contain shadow-cinema"
            />
            {(activeItem.title || activeItem.caption || activeItem.dateLabel) && (
              <div className="mt-4 max-w-xl text-center text-ivory">
                {activeItem.title ? (
                  <h3 className="font-serif text-xl text-champagne-light">
                    {activeItem.title}
                  </h3>
                ) : null}
                {activeItem.caption || activeItem.description ? (
                  <p className="mt-1 text-sm text-ivory/80">
                    {activeItem.caption || activeItem.description}
                  </p>
                ) : null}
                {activeItem.dateLabel ? (
                  <p className="mt-1 text-xs uppercase tracking-[0.2em] text-ivory/55">
                    {activeItem.dateLabel}
                  </p>
                ) : null}
              </div>
            )}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

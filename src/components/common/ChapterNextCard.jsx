import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { ScrollReveal } from '../animations/ScrollReveal';

/**
 * Reusable end-of-page editorial invitation guiding the visitor
 * smoothly to the next chapter in the story.
 */
export function ChapterNextCard({
  eyebrow = 'Next Chapter',
  title,
  description,
  primaryTo,
  primaryLabel,
  secondaryTo,
  secondaryLabel,
}) {
  return (
    <ScrollReveal className="mt-16 rounded-3xl border border-champagne/30 bg-cream/70 p-8 text-center shadow-soft sm:mt-20 sm:p-12">
      <Sparkles className="mx-auto h-5 w-5 text-champagne-dark" />
      <p className="mt-3 text-xs font-medium uppercase tracking-[0.25em] text-rose-deep">
        {eyebrow}
      </p>
      <h2 className="mt-2 font-serif text-2xl text-burgundy sm:text-3xl">
        {title}
      </h2>
      {description ? (
        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-ink-muted">
          {description}
        </p>
      ) : null}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to={primaryTo} className="btn-romantic">
          <span>{primaryLabel}</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
        {secondaryTo && secondaryLabel ? (
          <Link to={secondaryTo} className="btn-champagne">
            {secondaryLabel}
          </Link>
        ) : null}
      </div>
    </ScrollReveal>
  );
}

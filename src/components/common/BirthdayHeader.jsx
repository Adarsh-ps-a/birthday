import { useEffect } from 'react';
import { PartyPopper, Sparkles } from 'lucide-react';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import { TextReveal } from '../animations/TextReveal';
import { celebrate } from '../../utils/celebration';

/**
 * Celebratory page header displaying a large "Happy Birthday, {Name}"
 * headline and triggering birthday confetti on arrival + on tap.
 */
export function BirthdayHeader({
  sectionLabel,
  title,
  description,
  confettiOnMount = 'birthday',
}) {
  const { settings } = useSiteSettings();
  const displayName =
    settings?.wife_name && settings.wife_name !== '[Her Name]'
      ? settings.wife_name
      : 'My Love';

  useEffect(() => {
    if (confettiOnMount) {
      const timer = setTimeout(() => {
        celebrate(confettiOnMount);
      }, 180);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [confettiOnMount]);

  return (
    <header className="mx-auto max-w-3xl text-center">
      <div className="inline-flex items-center gap-2 rounded-full border border-champagne/45 bg-cream/85 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.26em] text-rose-deep shadow-sm">
        <Sparkles className="h-3.5 w-3.5 text-champagne-dark" />
        <span>{sectionLabel}</span>
      </div>

      <p className="mt-5 font-serif text-4xl font-semibold leading-tight text-burgundy sm:text-5xl md:text-6xl">
        Happy Birthday, <span className="italic text-rose-deep">{displayName}</span>
      </p>

      <h1 className="mt-3 font-serif text-2xl font-medium text-ink sm:text-3xl">
        <TextReveal text={title} mode="words" as="span" />
      </h1>

      {description ? (
        <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-ink-muted">
          {description}
        </p>
      ) : null}

      <div className="mt-6">
        <button
          type="button"
          onClick={() => celebrate('birthday')}
          className="inline-flex items-center gap-2 rounded-full border border-champagne/55 bg-white/85 px-4 py-2 text-xs font-medium tracking-wide text-burgundy shadow-sm transition hover:bg-cream"
        >
          <PartyPopper className="h-3.5 w-3.5 text-champagne-dark" />
          <span>Pop Birthday Confetti</span>
        </button>
      </div>
    </header>
  );
}

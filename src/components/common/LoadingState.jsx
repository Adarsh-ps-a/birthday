import { AlertCircle, Heart, Sparkles } from 'lucide-react';

export function LoadingState({ message = 'Gathering quiet moments…' }) {
  return (
    <div className="flex min-h-[42vh] flex-col items-center justify-center px-6 py-16 text-center">
      <div className="flex h-12 w-12 animate-pulse-gentle items-center justify-center rounded-full border border-champagne/40 bg-cream text-burgundy">
        <Heart className="h-5 w-5 fill-rose-dusty/40" />
      </div>
      <p className="mt-4 font-serif text-lg italic text-ink-muted">{message}</p>
    </div>
  );
}

export function EmptyState({
  title = 'Nothing here just yet',
  description = 'Items added from the Admin Dashboard will appear here.',
  action = null,
}) {
  return (
    <div className="mx-auto my-12 max-w-md rounded-3xl border border-champagne/25 bg-white/70 p-8 text-center shadow-soft">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blush-soft text-burgundy">
        <Sparkles className="h-5 w-5" />
      </div>
      <h3 className="mt-4 font-serif text-xl text-burgundy">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function ErrorState({
  title = 'Something paused unexpectedly',
  message = 'Please try refreshing in a moment.',
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="mx-auto my-12 max-w-md rounded-3xl border border-rose-dusty/40 bg-white/85 p-8 text-center shadow-soft"
    >
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blush text-burgundy">
        <AlertCircle className="h-5 w-5" />
      </div>
      <h3 className="mt-4 font-serif text-xl text-burgundy">{title}</h3>
      <p className="mt-2 text-sm text-ink-muted">{message}</p>
      {onRetry ? (
        <button type="button" onClick={onRetry} className="btn-champagne mt-5">
          Try Again
        </button>
      ) : null}
    </div>
  );
}

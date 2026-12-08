import { Link, useLocation } from 'react-router-dom';
import { Disc3, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useMusicPlayer } from '../../hooks/useMusicPlayer';

/**
 * Persistent floating mini-player visible across internal routes without
 * interrupting audio playback during navigation.
 */
export function MiniMusicPlayer() {
  const { pathname } = useLocation();
  const {
    currentTrack,
    isPlaying,
    autoplayBlocked,
    isMuted,
    progress,
    duration,
    togglePlay,
    toggleMute,
  } = useMusicPlayer();

  // Hide mini-player on admin or full-screen reveal cinema mode
  if (!currentTrack || pathname.startsWith('/admin') || pathname === '/reveal') {
    return null;
  }

  const pct = duration > 0 ? Math.min(100, (progress / duration) * 100) : 0;

  return (
    <aside
      aria-label="Music mini player"
      className="fixed bottom-4 right-4 z-40 flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-full glass-ivory px-3.5 py-2 shadow-editorial sm:bottom-6 sm:right-6"
    >
      <Link
        to="/music"
        className="flex min-w-0 items-center gap-2.5 pr-1 focus:outline-none"
        title="Open Music Experience"
      >
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-burgundy text-champagne-light ${
            isPlaying ? 'animate-spin' : ''
          }`}
          style={{ animationDuration: '9s' }}
        >
          <Disc3 className="h-4 w-4" />
        </div>
        <div className="min-w-0 max-w-[140px] sm:max-w-[180px]">
          <p className="truncate text-xs font-medium text-ink">
            {autoplayBlocked && !isPlaying ? 'Tap to play music' : currentTrack.title}
          </p>
          <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-champagne/25">
            <div
              className="h-full rounded-full bg-burgundy transition-[width] duration-200"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </Link>

      <button
        type="button"
        data-music-control="true"
        onClick={togglePlay}
        aria-label={isPlaying ? 'Pause music' : 'Play music'}
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-burgundy text-ivory transition hover:bg-burgundy-deep ${
          autoplayBlocked && !isPlaying ? 'animate-pulse' : ''
        }`}
      >
        {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="ml-0.5 h-3.5 w-3.5" />}
      </button>

      <button
        type="button"
        data-music-control="true"
        onClick={toggleMute}
        aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-muted transition hover:bg-cream hover:text-burgundy"
      >
        {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
      </button>
    </aside>
  );
}

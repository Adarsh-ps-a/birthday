import { Disc3, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { useMusicPlayer } from '../hooks/useMusicPlayer';
import { TextReveal } from '../components/animations/TextReveal';
import { ChapterNextCard } from '../components/common/ChapterNextCard';
import { prefersReducedMotion } from '../utils/celebration';

function formatSeconds(sec) {
  if (!sec || Number.isNaN(sec)) return '0:00';
  const mins = Math.floor(sec / 60);
  const secs = Math.floor(sec % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

const WAVE_BARS = [35, 65, 90, 50, 80, 45, 95, 60, 75, 40, 85, 55, 70, 45, 88, 60];

export default function Music() {
  const {
    tracks,
    currentTrack,
    isPlaying,
    isLoadingTrack,
    playbackError,
    volume,
    isMuted,
    progress,
    duration,
    togglePlay,
    playTrack,
    nextTrack,
    prevTrack,
    seekTo,
    setVolume,
    toggleMute,
  } = useMusicPlayer();

  const reduced = prefersReducedMotion();

  return (
    <div className="py-16 sm:py-24">
      <div className="editorial-container max-w-4xl">
        <header className="text-center">
          <p className="text-xs font-medium uppercase tracking-[0.28em] text-rose-deep">
            Personal Soundtrack
          </p>
          <h1 className="mt-3 font-serif text-4xl text-burgundy sm:text-5xl">
            <TextReveal text="Music for Every Chapter" mode="words" as="span" />
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-ink-muted">
            Your soundtrack stays with you gently across every page of the story.
          </p>
        </header>

        {playbackError && (
          <div
            role="alert"
            className="mt-8 rounded-2xl border border-rose-dusty/50 bg-blush-soft px-5 py-3.5 text-center text-sm text-burgundy"
          >
            {playbackError}
          </div>
        )}

        {/* Main Player Card */}
        <section className="mt-12 rounded-[2rem] border border-champagne/30 bg-gradient-to-br from-charcoal via-charcoal-soft to-burgundy-deep p-7 text-ivory shadow-cinema sm:p-10">
          <div className="grid items-center gap-8 md:grid-cols-12">
            {/* Artwork */}
            <div className="flex justify-center md:col-span-5">
              <div className="relative aspect-square w-52 overflow-hidden rounded-3xl border border-champagne/30 bg-charcoal-elevated shadow-editorial sm:w-64">
                <img
                  src={currentTrack?.artwork_url || '/placeholders/album-cover.svg'}
                  alt={currentTrack?.title || 'Album artwork'}
                  className={`h-full w-full object-cover transition-transform duration-700 ${
                    isPlaying && !reduced ? 'scale-105' : 'scale-100'
                  }`}
                />
                <div className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-charcoal/75 text-champagne-light backdrop-blur-sm">
                  <Disc3
                    className={`h-5 w-5 ${isPlaying && !reduced ? 'animate-spin' : ''}`}
                    style={{ animationDuration: '6s' }}
                  />
                </div>
              </div>
            </div>

            {/* Track Details & Controls */}
            <div className="md:col-span-7">
              <span className="inline-block rounded-full border border-champagne/35 px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-champagne-light">
                {currentTrack?.section === 'reveal' ? 'Reveal Soundtrack' : 'Main Soundtrack'}
              </span>

              <h2 className="mt-4 font-serif text-2xl text-ivory sm:text-3xl">
                {currentTrack?.title || 'Select a Track'}
              </h2>
              <p className="mt-1 text-sm text-ivory/70">
                {currentTrack?.artist || 'Personal Collection'}
              </p>

              {/* Waveform Visualizer */}
              <div
                aria-hidden="true"
                className="mt-6 flex h-10 items-end gap-1.5"
              >
                {WAVE_BARS.map((heightPct, i) => (
                  <span
                    key={i}
                    className={`w-1.5 rounded-full bg-gradient-to-t from-rose-dusty to-champagne-light transition-all duration-300 ${
                      isPlaying && !reduced ? 'animate-pulse' : ''
                    }`}
                    style={{
                      height: isPlaying ? `${heightPct}%` : '22%',
                      animationDelay: `${i * 75}ms`,
                      opacity: isPlaying ? 0.9 : 0.35,
                    }}
                  />
                ))}
              </div>

              {/* Seek Bar */}
              <div className="mt-5">
                <input
                  type="range"
                  min={0}
                  max={duration || 100}
                  step={0.5}
                  value={Math.min(progress, duration || 100)}
                  onChange={(e) => seekTo(Number(e.target.value))}
                  aria-label="Track progress"
                  className="h-1.5 w-full cursor-pointer accent-champagne"
                />
                <div className="mt-1.5 flex justify-between text-xs text-ivory/60">
                  <span>{formatSeconds(progress)}</span>
                  <span>{formatSeconds(duration)}</span>
                </div>
              </div>

              {/* Playback Buttons + Volume */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={prevTrack}
                    aria-label="Previous track"
                    className="rounded-full border border-ivory/15 p-2.5 text-ivory/80 transition hover:bg-ivory/10 hover:text-ivory"
                  >
                    <SkipBack className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    data-music-control="true"
                    onClick={togglePlay}
                    disabled={isLoadingTrack}
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-champagne text-charcoal shadow-soft transition hover:bg-champagne-light disabled:opacity-50"
                  >
                    {isPlaying ? (
                      <Pause className="h-5 w-5" />
                    ) : (
                      <Play className="ml-0.5 h-5 w-5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={nextTrack}
                    aria-label="Next track"
                    className="rounded-full border border-ivory/15 p-2.5 text-ivory/80 transition hover:bg-ivory/10 hover:text-ivory"
                  >
                    <SkipForward className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    data-music-control="true"
                    onClick={toggleMute}
                    aria-label={isMuted ? 'Unmute' : 'Mute'}
                    className="rounded-full p-2 text-ivory/80 hover:bg-ivory/10 hover:text-ivory"
                  >
                    {isMuted ? (
                      <VolumeX className="h-4 w-4" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={isMuted ? 0 : volume}
                    onChange={(e) => setVolume(Number(e.target.value))}
                    aria-label="Volume"
                    className="h-1.5 w-24 cursor-pointer accent-champagne"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Tracklist */}
        <section className="mt-10 rounded-3xl border border-champagne/25 bg-white/80 p-6 shadow-soft sm:p-8">
          <h3 className="font-serif text-xl text-burgundy">Playlist</h3>
          <div className="mt-4 divide-y divide-champagne/15">
            {tracks.map((track, idx) => {
              const active = currentTrack?.id === track.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  data-music-control="true"
                  onClick={() => playTrack(track)}
                  className={`flex w-full items-center justify-between gap-4 rounded-xl px-3 py-3.5 text-left transition ${
                    active ? 'bg-blush-soft/70' : 'hover:bg-cream/60'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream text-xs font-medium text-burgundy">
                      {active && isPlaying ? (
                        <Pause className="h-3.5 w-3.5" />
                      ) : (
                        idx + 1
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-ink">{track.title}</p>
                      <p className="truncate text-xs text-ink-muted">{track.artist}</p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full border border-champagne/30 px-2.5 py-0.5 text-[11px] uppercase tracking-wider text-ink-subtle">
                    {track.section}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <ChapterNextCard
          eyebrow="Anticipation"
          title="Check the Birthday Countdown"
          description="See how close we are to unlocking your private midnight photo reveal."
          primaryTo="/birthday"
          primaryLabel="Open Countdown"
          secondaryTo="/memories"
          secondaryLabel="Back to Memories"
        />
      </div>
    </div>
  );
}

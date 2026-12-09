import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Howl, Howler } from 'howler';
import { getStoryStore, STORE_UPDATED_EVENT } from '../services/localStore';

const MusicPlayerContext = createContext(null);

export function MusicPlayerProvider({ children }) {
  const [tracks, setTracks] = useState([]);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingTrack, setIsLoadingTrack] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [playbackError, setPlaybackError] = useState(null);
  const [volume, setVolumeState] = useState(0.75);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  const howlRef = useRef(null);
  const rafRef = useRef(null);
  const tracksRef = useRef([]);
  const currentTrackRef = useRef(null);
  const userPausedRef = useRef(false);
  const volumeRef = useRef(0.75);
  const isMutedRef = useRef(false);

  tracksRef.current = tracks;
  currentTrackRef.current = currentTrack;
  volumeRef.current = volume;
  isMutedRef.current = isMuted;

  const stopProgressLoop = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startProgressLoop = useCallback(() => {
    stopProgressLoop();
    const tick = () => {
      const sound = howlRef.current;
      if (sound && sound.playing()) {
        const seek = sound.seek();
        if (typeof seek === 'number' && !Number.isNaN(seek)) {
          setProgress(seek);
        }
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [stopProgressLoop]);

  const loadAndPlayTrack = useCallback(
    (track, autoStart = true) => {
      if (!track || !track.audio_url) return;

      setPlaybackError(null);
      setIsLoadingTrack(true);
      stopProgressLoop();

      if (howlRef.current) {
        howlRef.current.unload();
        howlRef.current = null;
      }

      setCurrentTrack(track);
      setProgress(0);
      setDuration(0);

      const singleTrack = tracksRef.current.length <= 1;

      const sound = new Howl({
        src: [track.audio_url],
        html5: true,
        autoplay: Boolean(autoStart && !userPausedRef.current),
        loop: singleTrack,
        volume: isMutedRef.current ? 0 : volumeRef.current,
        onload: () => {
          setIsLoadingTrack(false);
          setDuration(sound.duration() || 0);
        },
        onplay: () => {
          setIsPlaying(true);
          setAutoplayBlocked(false);
          setIsLoadingTrack(false);
          setPlaybackError(null);
          setDuration(sound.duration() || 0);
          startProgressLoop();
        },
        onpause: () => {
          setIsPlaying(false);
          stopProgressLoop();
        },
        onstop: () => {
          setIsPlaying(false);
          stopProgressLoop();
        },
        onend: () => {
          if (singleTrack) return;
          setIsPlaying(false);
          stopProgressLoop();
          const pool = tracksRef.current;
          const idx = pool.findIndex((t) => t.id === track.id);
          if (pool.length > 1 && idx >= 0) {
            const next = pool[(idx + 1) % pool.length];
            loadAndPlayTrack(next, true);
          }
        },
        onloaderror: () => {
          setIsLoadingTrack(false);
          setIsPlaying(false);
          setPlaybackError('Unable to load audio file. Check path in src/data/storyConfig.json.');
        },
        onplayerror: () => {
          setIsLoadingTrack(false);
          setIsPlaying(false);
          if (!userPausedRef.current) {
            setAutoplayBlocked(true);
          }
        },
      });

      howlRef.current = sound;
    },
    [startProgressLoop, stopProgressLoop]
  );

  const fetchTracks = useCallback(() => {
    const stored = (getStoryStore().musicTracks || [])
      .filter((t) => t.is_active !== false)
      .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));

    tracksRef.current = stored;
    setTracks(stored);

    const first = stored.find((t) => t.section === 'main') || stored[0] || null;
    setCurrentTrack((prev) => {
      if (prev && stored.some((t) => t.id === prev.id)) return prev;
      return first;
    });

    if (first && !userPausedRef.current && !howlRef.current) {
      loadAndPlayTrack(first, true);
    }
  }, [loadAndPlayTrack]);

  useEffect(() => {
    fetchTracks();
    window.addEventListener(STORE_UPDATED_EVENT, fetchTracks);

    // If browser blocks immediate unmuted autoplay on page load, start playback
    // on the first click/tap/keydown anywhere (skipping explicit music toggle buttons
    // so we never collide with togglePlay()).
    const gestureEvents = ['click', 'touchend', 'keydown'];
    const startOnGesture = (event) => {
      if (userPausedRef.current) return;
      if (event?.target?.closest?.('[data-music-control="true"]')) return;

      const sound = howlRef.current;
      if (sound && !sound.playing()) {
        sound.play();
      } else if (!sound && tracksRef.current[0]) {
        loadAndPlayTrack(tracksRef.current[0], true);
      }
    };

    gestureEvents.forEach((evt) =>
      window.addEventListener(evt, startOnGesture, { passive: true })
    );

    return () => {
      window.removeEventListener(STORE_UPDATED_EVENT, fetchTracks);
      gestureEvents.forEach((evt) => window.removeEventListener(evt, startOnGesture));
      stopProgressLoop();
      if (howlRef.current) {
        howlRef.current.unload();
        howlRef.current = null;
      }
    };
  }, [fetchTracks, loadAndPlayTrack, stopProgressLoop]);

  const startPlayback = useCallback(() => {
    setPlaybackError(null);
    userPausedRef.current = false;
    setAutoplayBlocked(false);
    const active = currentTrackRef.current || tracksRef.current[0];
    if (!active) return;

    if (!howlRef.current) {
      loadAndPlayTrack(active, true);
      return;
    }

    if (!howlRef.current.playing()) {
      howlRef.current.play();
    }
  }, [loadAndPlayTrack]);

  const togglePlay = useCallback(() => {
    setPlaybackError(null);
    const active = currentTrackRef.current || tracksRef.current[0];
    if (!active) return;

    if (!howlRef.current) {
      userPausedRef.current = false;
      loadAndPlayTrack(active, true);
      return;
    }

    if (howlRef.current.playing()) {
      userPausedRef.current = true;
      setAutoplayBlocked(false);
      howlRef.current.pause();
    } else {
      userPausedRef.current = false;
      setAutoplayBlocked(false);
      howlRef.current.play();
    }
  }, [loadAndPlayTrack]);

  const playTrack = useCallback(
    (track) => {
      if (!track) return;
      userPausedRef.current = false;
      if (currentTrackRef.current?.id === track.id && howlRef.current) {
        togglePlay();
        return;
      }
      loadAndPlayTrack(track, true);
    },
    [loadAndPlayTrack, togglePlay]
  );

  const nextTrack = useCallback(() => {
    const list = tracksRef.current;
    if (list.length === 0) return;
    const idx = list.findIndex((t) => t.id === currentTrackRef.current?.id);
    const next = list[(idx + 1 + list.length) % list.length];
    userPausedRef.current = false;
    loadAndPlayTrack(next, true);
  }, [loadAndPlayTrack]);

  const prevTrack = useCallback(() => {
    const list = tracksRef.current;
    if (list.length === 0) return;
    const idx = list.findIndex((t) => t.id === currentTrackRef.current?.id);
    const prev = list[(idx - 1 + list.length) % list.length];
    userPausedRef.current = false;
    loadAndPlayTrack(prev, true);
  }, [loadAndPlayTrack]);

  const seekTo = useCallback((seconds) => {
    if (!howlRef.current) return;
    howlRef.current.seek(seconds);
    setProgress(seconds);
  }, []);

  const setVolume = useCallback((nextVol) => {
    const clamped = Math.max(0, Math.min(1, nextVol));
    setVolumeState(clamped);
    if (clamped > 0 && isMutedRef.current) {
      setIsMuted(false);
      Howler.mute(false);
    }
    Howler.volume(clamped);
    if (howlRef.current) {
      howlRef.current.volume(clamped);
    }
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      Howler.mute(next);
      if (howlRef.current) {
        howlRef.current.volume(next ? 0 : volumeRef.current);
      }
      return next;
    });
  }, []);

  const startRevealSoundtrack = useCallback(() => {
    const active = currentTrackRef.current || tracksRef.current[0];
    if (!active) return;
    userPausedRef.current = false;
    if (howlRef.current && howlRef.current.playing()) {
      return;
    }
    const revealTrack =
      tracksRef.current.find((t) => t.section === 'reveal') || active;
    loadAndPlayTrack(revealTrack, true);
  }, [loadAndPlayTrack]);

  const mainTracks = tracks.filter((t) => t.section === 'main');
  const revealTracks = tracks.filter((t) => t.section === 'reveal');

  return (
    <MusicPlayerContext.Provider
      value={{
        tracks,
        mainTracks,
        revealTracks,
        currentTrack,
        isPlaying,
        isLoadingTrack,
        autoplayBlocked,
        playbackError,
        volume,
        isMuted,
        progress,
        duration,
        togglePlay,
        startPlayback,
        playTrack,
        nextTrack,
        prevTrack,
        seekTo,
        setVolume,
        toggleMute,
        startRevealSoundtrack,
        refreshTracks: fetchTracks,
      }}
    >
      {children}
    </MusicPlayerContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useMusicPlayer() {
  const ctx = useContext(MusicPlayerContext);
  if (!ctx) {
    throw new Error('useMusicPlayer must be used inside MusicPlayerProvider');
  }
  return ctx;
}

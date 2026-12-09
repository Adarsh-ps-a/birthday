import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { ArrowRight, Heart, Pause, Play } from 'lucide-react';
import { useSiteSettings } from '../hooks/useSiteSettings';
import { useMusicPlayer } from '../hooks/useMusicPlayer';
import { FloatingPetals } from '../components/common/FloatingPetals';
import { TextReveal } from '../components/animations/TextReveal';
import { StickyStorySection } from '../components/animations/StickyStorySection';
import { PhotoCollageAnimation } from '../components/animations/PhotoCollageAnimation';
import { ChapterNextCard } from '../components/common/ChapterNextCard';
import { celebrate, prefersReducedMotion } from '../utils/celebration';
import { getStoryStore, STORE_UPDATED_EVENT } from '../services/localStore';

gsap.registerPlugin(ScrollTrigger);

const STORY_CHAPTERS = [
  {
    id: 'ch-1',
    eyebrow: 'Chapter I · Curiosity',
    title: 'A Little World Built Just for You',
    body: 'Every page ahead holds something chosen with intention—quiet photographs, small surprises waiting behind a shake of your phone, and music curated just for you.',
    image_url: '/placeholders/assets/memory-1.jpg',
  },
  {
    id: 'ch-2',
    eyebrow: 'Chapter II · Memories',
    title: 'The Moments That Built Our Life',
    body: 'Not just the headline milestones, but the unhurried afternoons, shared laughter, and little rituals that make ordinary days feel extraordinary.',
    image_url: '/placeholders/assets/photo_2026-12-09%2002.41.49.jpeg',
  },
  {
    id: 'ch-3',
    eyebrow: 'Chapter III · Anticipation',
    title: 'One Final Keepsake at Midnight',
    body: 'When the countdown reaches your birthday, a private cinema reveal unlocks with photographs and a letter saved strictly for that moment.',
    image_url: '/placeholders/assets/photo_2026-12-09%2002.42.18.jpeg',
  },
];

export default function Home() {
  const navigate = useNavigate();
  const { settings } = useSiteSettings();
  const { isPlaying, togglePlay, currentTrack } = useMusicPlayer();
  const [collagePhotos, setCollagePhotos] = useState(() => {
    const store = getStoryStore();
    return store.galleryPhotos?.length ? store.galleryPhotos : store.memories;
  });

  const heroSectionRef = useRef(null);
  const heroInnerRef = useRef(null);
  const heroBackdropRef = useRef(null);
  const heroVideoRef = useRef(null);

  useEffect(() => {
    const vid = heroVideoRef.current;
    if (!vid) return;
    vid.muted = true;
    vid.defaultMuted = true;
    vid.volume = 0;
    if (!prefersReducedMotion()) {
      vid.play().catch(() => {
        // Ignore browser restriction if video autoplay waits for load
      });
    } else {
      vid.pause();
    }
  }, [settings?.hero_video_url]);

  useEffect(() => {
    const syncCollage = () => {
      const store = getStoryStore();
      const activeGallery = (store.galleryPhotos || []).filter((p) => p.is_active !== false);
      setCollagePhotos(activeGallery.length ? activeGallery : store.memories || []);
    };
    window.addEventListener(STORE_UPDATED_EVENT, syncCollage);
    return () => window.removeEventListener(STORE_UPDATED_EVENT, syncCollage);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion() || !heroSectionRef.current || !heroInnerRef.current) {
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.to(heroInnerRef.current, {
        opacity: 0.25,
        scale: 0.96,
        y: -28,
        ease: 'none',
        scrollTrigger: {
          trigger: heroSectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.5,
        },
      });

      if (heroBackdropRef.current) {
        gsap.to(heroBackdropRef.current, {
          scale: 1.12,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6,
          },
        });
      }
    }, heroSectionRef);

    return () => ctx.revert();
  }, []);

  const handleStartStory = () => {
    celebrate('subtle');
    navigate('/memories');
  };

  const displayName = settings?.wife_name || '[Her Name]';
  const heroVideoUrl = settings?.hero_video_url || '/placeholders/assets/IMG_6855.mp4';

  return (
    <div className="overflow-x-hidden">
      {/* Full-Screen Welcome Hero (extends behind transparent header) */}
      <section
        ref={heroSectionRef}
        className="relative flex min-h-screen items-center justify-center overflow-hidden bg-charcoal pb-20 pt-28"
      >
        <div
          ref={heroBackdropRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {/* Muted background video vividly visible & color-graded to dusty rose, champagne & burgundy */}
          {heroVideoUrl && (
            <video
              ref={heroVideoRef}
              src={heroVideoUrl}
              poster="/placeholders/assets/memory-1.jpg"
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              disablePictureInPicture
              className="h-full w-full object-cover object-[center_20%] opacity-95 brightness-[0.82] contrast-[1.06] saturate-[0.88] sepia-[0.14]"
            />
          )}

          {/* Warm Editorial Color Grading & Smooth Dissolve Into Ivory Page */}
          <div className="absolute inset-0 bg-gradient-to-tr from-burgundy-deep/35 via-rose-dusty/15 to-champagne/25" />
          <div className="absolute inset-0 bg-gradient-to-b from-charcoal/35 via-charcoal/20 to-ivory" />
        </div>

        <FloatingPetals count={12} dark />

        <div
          ref={heroInnerRef}
          className="editorial-container relative z-10 flex flex-col items-center text-center"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="mb-6 flex h-12 w-12 items-center justify-center rounded-full border border-champagne/55 bg-charcoal/45 backdrop-blur-md shadow-soft"
          >
            <Heart className="h-5 w-5 animate-pulse-gentle fill-rose-dusty/80 text-champagne-light" />
          </motion.div>

          <p className="text-xs font-medium uppercase tracking-[0.3em] text-champagne-light drop-shadow-[0_2px_10px_rgba(22,20,20,0.65)]">
            {settings?.hero_subtitle || 'Written in Moments, Kept for Always'}
          </p>

          <h1 className="mt-5 font-serif text-5xl font-medium leading-[1.08] text-ivory drop-shadow-[0_4px_24px_rgba(22,20,20,0.6)] sm:text-6xl md:text-7xl">
            <TextReveal text="Happy Birthday," mode="words" as="span" className="block" />
            <span className="mt-1 block italic text-champagne-light">
              <TextReveal text={displayName} mode="chars" as="span" delay={0.3} stagger={0.04} />
            </span>
          </h1>

          <div className="mt-7 max-w-2xl">
            <TextReveal
              text={settings?.hero_message || ''}
              mode="blur"
              delay={0.45}
              className="text-base leading-relaxed text-ivory/90 drop-shadow-[0_2px_14px_rgba(22,20,20,0.65)] sm:text-lg"
            />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.65 }}
            className="mt-10 flex flex-col items-center gap-4 sm:flex-row"
          >
            <button
              type="button"
              onClick={handleStartStory}
              className="btn-romantic group border border-champagne/40 px-8 py-4 text-base shadow-cinema"
            >
              <span>Start Our Story</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>

            <button
              type="button"
              data-music-control="true"
              onClick={togglePlay}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-champagne/60 bg-charcoal/45 px-6 py-4 text-sm font-medium tracking-wide text-ivory backdrop-blur-md shadow-soft transition-all duration-300 hover:border-champagne hover:bg-charcoal/65 focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
              aria-label={isPlaying ? 'Pause background soundtrack' : 'Play background soundtrack'}
            >
              {isPlaying ? (
                <>
                  <Pause className="h-4 w-4" />
                  <span>Pause Soundtrack</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  <span>{currentTrack ? 'Play Soundtrack' : 'Start Music'}</span>
                </>
              )}
            </button>
          </motion.div>

          <p className="mt-6 text-xs tracking-wide text-ivory/80 drop-shadow-[0_1px_8px_rgba(22,20,20,0.6)]">
            Scroll gently to preview the chapters · Soundtrack plays automatically (tap anywhere if your browser pauses audio)
          </p>
        </div>
      </section>

      <StickyStorySection chapters={STORY_CHAPTERS} />

      <div className="bg-cream/45 pb-16 sm:pb-24">
        <PhotoCollageAnimation
          subtitle="Keepsake Frames"
          title="Small Pieces of a Much Larger Story"
          photos={collagePhotos}
        />
        <div className="editorial-container">
          <ChapterNextCard
            eyebrow="Chapter I"
            title="Walk Through Our Memories"
            description="Follow our timeline of photographs, dates, and little personal notes."
            primaryTo="/memories"
            primaryLabel="Open Our Memories"
            secondaryTo="/birthday"
            secondaryLabel="See Birthday Countdown"
          />
        </div>
      </div>
    </div>
  );
}

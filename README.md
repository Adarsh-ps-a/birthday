# A Birthday Story — Private Interactive Birthday Surprise Website

A romantic, editorial, interactive birthday surprise web application built with **React, Vite, Tailwind CSS, Framer Motion, GSAP ScrollTrigger, Howler.js, and `canvas-confetti`**—driven completely by a single JSON config file ([`src/data/storyConfig.json`](src/data/storyConfig.json)) with **zero SQL and zero `localStorage`**.

---

## Features & Routes

- **`/` (Welcome)**: Full-screen romantic welcome with her name, animated editorial typography, subtle floating petals, sticky storytelling preview, scattered-to-aligned photo collage animation, and automatic soundtrack playback on site open.
- **`/memories` (Our Memories)**: Progressive-fill vertical relationship timeline with Polaroid-inspired cards, personal notes, mask-reveal photography, and full-screen lightbox.
- **`/surprises` (Hidden Surprises)**: `useShakeDetection` hook using `DeviceMotionEvent` (with iOS gesture-triggered permission, configurable sensitivity, cooldown, vibration feedback, and manual fallback button) + confetti burst.
- **`/music` (Music Experience)**: Howler.js player playing your track (`Manam-mozhiyil-pesum.mp3`), persistent floating mini-player across internal navigation, seek bar, volume/mute, and waveform visualization.
- **`/gallery` (Photo Gallery)**: Responsive masonry editorial grid with lazy loading and keyboard/touch-swipe full-screen lightbox.
- **`/birthday` (Birthday Countdown)**: Live countdown (`Asia/Kolkata` default timezone) that unlocks `/reveal` when `birthday_date` in `src/data/storyConfig.json` arrives.
- **`/reveal` (Final Cinematic Reveal)**: Dark cinema slideshow with Ken Burns motion, crossfades, pause/play/prev/next/replay/mute/fullscreen controls, photo collage finale, final birthday letter, and grand confetti.
- **`/admin` (Config Studio)**: Passcode-protected local preview editor (`VITE_ADMIN_PASSCODE`, default `birthday-admin`) where you can edit fields visually and click **Export `storyConfig.json`** to update `src/data/storyConfig.json`.

---

## 1. Local Development Setup

```bash
cd birthday-surprise
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser.

---

## 2. Customizing Data, Countdown, Photos & Music

Edit [`src/data/storyConfig.json`](src/data/storyConfig.json) directly:
- **Her Name & Messages**: `settings.wife_name`, `settings.hero_message`, `settings.final_message`
- **Countdown Date & Time**: `settings.birthday_date` (e.g. `"2026-12-25T00:00:00+05:30"`) and `settings.timezone`
- **Photos & MP3**: Place files in `public/placeholders/assets/` (or `public/media/`) and reference them in `storyConfig.json`

Or open **`/admin`**, make changes visually, and click **Export `storyConfig.json`** to download the updated JSON file and overwrite `src/data/storyConfig.json`.

To preview the Final Reveal before the countdown finishes, set `"reveal_preview_enabled": true` in `src/data/storyConfig.json` and open **`http://localhost:5173/reveal?preview=true`**.

---

## 3. Production Deployment

```bash
npm run build
```

Deploy the static `dist/` folder to **Vercel**, **Netlify**, **Cloudflare Pages**, or **GitHub Pages**.

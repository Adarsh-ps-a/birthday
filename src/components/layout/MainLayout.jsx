import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { ScrollProgress } from '../animations/ScrollProgress';
import { MiniMusicPlayer } from '../music/MiniMusicPlayer';
import { WelcomeEntrance } from '../common/WelcomeEntrance';
import { trackPageView } from '../../services/analytics';
import { prefersReducedMotion } from '../../utils/celebration';

export function MainLayout() {
  const { pathname } = useLocation();
  const isRevealPage = pathname === '/reveal';
  const isAdminPage = pathname.startsWith('/admin');
  const reduced = prefersReducedMotion();
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    trackPageView(pathname);
  }, [pathname]);

  return (
    <div
      className={`flex min-h-screen flex-col ${
        isRevealPage ? 'bg-charcoal text-ivory' : 'bg-ivory text-ink'
      }`}
    >
      <WelcomeEntrance
        isOpen={!hasEntered && !isAdminPage}
        onEnter={() => setHasEntered(true)}
      />

      <ScrollProgress />
      {!isRevealPage && <Navbar />}

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      {!isRevealPage && <Footer />}
      <MiniMusicPlayer />
    </div>
  );
}

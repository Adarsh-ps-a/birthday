import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SiteSettingsProvider } from './hooks/useSiteSettings';
import { MusicPlayerProvider } from './hooks/useMusicPlayer';
import { MainLayout } from './components/layout/MainLayout';
import { LoadingState } from './components/common/LoadingState';

const Home = lazy(() => import('./pages/Home'));
const Memories = lazy(() => import('./pages/Memories'));
const Surprises = lazy(() => import('./pages/Surprises'));
const Music = lazy(() => import('./pages/Music'));
const Birthday = lazy(() => import('./pages/Birthday'));
const Reveal = lazy(() => import('./pages/Reveal'));
const Gallery = lazy(() => import('./pages/Gallery'));
const Admin = lazy(() => import('./pages/Admin'));

export default function App() {
  return (
    <BrowserRouter>
      <SiteSettingsProvider>
        <MusicPlayerProvider>
          <Suspense fallback={<LoadingState message="Opening chapter…" />}>
            <Routes>
              <Route element={<MainLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/memories" element={<Memories />} />
                <Route path="/surprises" element={<Surprises />} />
                <Route path="/music" element={<Music />} />
                <Route path="/birthday" element={<Birthday />} />
                <Route path="/reveal" element={<Reveal />} />
                <Route path="/gallery" element={<Gallery />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </Suspense>
        </MusicPlayerProvider>
      </SiteSettingsProvider>
    </BrowserRouter>
  );
}

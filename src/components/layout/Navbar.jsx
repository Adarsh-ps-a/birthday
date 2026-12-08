import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Heart, Lock, Menu, Music2, Sparkles, X } from 'lucide-react';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import { useBirthdayUnlock } from '../../hooks/useBirthdayUnlock';

const NAV_ITEMS = [
  { to: '/', label: 'Welcome' },
  { to: '/memories', label: 'Memories' },
  { to: '/surprises', label: 'Surprises' },
  { to: '/music', label: 'Music' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/birthday', label: 'Countdown' },
];

export function Navbar({ dark = false }) {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { settings } = useSiteSettings();
  const { unlocked: revealUnlocked } = useBirthdayUnlock({
    preview: false,
    includePayload: false,
  });

  const isHome = pathname === '/';
  const overlayMode = isHome && !scrolled && !mobileOpen && !dark;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const brandName =
    settings?.wife_name && settings.wife_name !== '[Her Name]'
      ? `For ${settings.wife_name}`
      : 'Our Story';

  return (
    <header
      className={`${isHome ? 'fixed inset-x-0 top-0' : 'sticky top-0'} z-40 border-b transition-all duration-300 ${
        overlayMode
          ? 'border-transparent bg-gradient-to-b from-charcoal/55 via-charcoal/25 to-transparent text-ivory'
          : dark
            ? 'border-ivory/10 bg-charcoal/85 text-ivory backdrop-blur-md'
            : 'border-champagne/20 bg-ivory/90 text-ink backdrop-blur-md shadow-sm'
      }`}
    >
      <div className="editorial-container flex h-16 items-center justify-between sm:h-18">
        <Link
          to="/"
          className="flex items-center gap-2 font-serif text-lg tracking-wide transition hover:opacity-80 sm:text-xl"
        >
          <Heart
            className={`h-4 w-4 ${
              overlayMode
                ? 'fill-champagne-light/80 text-champagne-light'
                : 'fill-rose-dusty text-rose-dusty'
            }`}
          />
          <span className={overlayMode ? 'drop-shadow-[0_1px_8px_rgba(22,20,20,0.6)]' : ''}>
            {brandName}
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide transition-colors ${
                  isActive
                    ? overlayMode
                      ? 'bg-ivory/20 text-champagne-light backdrop-blur-sm'
                      : dark
                        ? 'bg-ivory/15 text-champagne-light'
                        : 'bg-burgundy text-ivory'
                    : overlayMode
                      ? 'text-ivory/90 hover:bg-ivory/10 hover:text-ivory drop-shadow-[0_1px_6px_rgba(22,20,20,0.55)]'
                      : dark
                        ? 'text-ivory/75 hover:text-ivory'
                        : 'text-ink-muted hover:bg-cream hover:text-burgundy'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <NavLink
            to="/reveal"
            className={({ isActive }) =>
              `ml-2 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium tracking-wide transition ${
                isActive
                  ? 'border-champagne bg-champagne text-charcoal'
                  : overlayMode
                    ? 'border-champagne/60 bg-charcoal/35 text-champagne-light backdrop-blur-sm hover:bg-charcoal/55'
                    : dark
                      ? 'border-champagne/50 text-champagne-light hover:bg-champagne/15'
                      : 'border-champagne/60 text-burgundy hover:bg-cream'
              }`
            }
          >
            <Lock className={revealUnlocked ? 'hidden' : 'h-3 w-3'} />
            <Sparkles className={revealUnlocked ? 'h-3 w-3 text-champagne-dark' : 'hidden'} />
            Reveal
          </NavLink>
        </nav>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            to="/music"
            aria-label="Music player"
            className={`rounded-full p-2 transition ${
              overlayMode
                ? 'text-ivory/90 hover:bg-ivory/15 hover:text-ivory'
                : 'text-ink-muted hover:bg-cream hover:text-burgundy'
            }`}
          >
            <Music2 className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`rounded-full p-2 transition ${
              overlayMode ? 'text-ivory hover:bg-ivory/15' : 'text-ink hover:bg-cream'
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className={`border-t px-5 py-4 lg:hidden ${
            dark ? 'border-ivory/10 bg-charcoal' : 'border-champagne/20 bg-ivory'
          }`}
        >
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-burgundy text-ivory'
                      : 'bg-cream/60 text-ink hover:bg-cream'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/reveal"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'border-burgundy bg-burgundy text-ivory'
                    : 'border-champagne/50 bg-white/70 text-burgundy'
                }`
              }
            >
              {revealUnlocked ? (
                <Sparkles className="h-3.5 w-3.5 text-champagne-dark" />
              ) : (
                <Lock className="h-3.5 w-3.5" />
              )}
              Final Reveal
            </NavLink>
          </div>
        </nav>
      )}
    </header>
  );
}

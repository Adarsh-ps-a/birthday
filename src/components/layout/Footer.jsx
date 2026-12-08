import { Link } from 'react-router-dom';
import { Heart, Shield } from 'lucide-react';
import { useSiteSettings } from '../../hooks/useSiteSettings';

export function Footer() {
  const { settings } = useSiteSettings();
  const displayName =
    settings?.wife_name && settings.wife_name !== '[Her Name]'
      ? settings.wife_name
      : 'My Love';

  return (
    <footer className="border-t border-champagne/20 bg-cream/60 py-10 text-ink-muted">
      <div className="editorial-container flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
        <div className="flex items-center gap-2 text-xs tracking-wide">
          <Heart className="h-3.5 w-3.5 fill-rose-dusty text-rose-dusty" />
          <span>For {displayName}, with love</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-5 text-xs">
          <Link to="/memories" className="hover:text-burgundy">
            Memories
          </Link>
          <Link to="/gallery" className="hover:text-burgundy">
            Gallery
          </Link>
          <Link to="/birthday" className="hover:text-burgundy">
            Countdown
          </Link>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1 text-ink-subtle hover:text-burgundy"
          >
            <Shield className="h-3 w-3" />
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}

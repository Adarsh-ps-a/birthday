import { useState } from 'react';
import {
  BarChart3,
  CalendarHeart,
  Download,
  Film,
  Gift,
  Image as ImageIcon,
  LogOut,
  Music2,
  RotateCcw,
  Settings,
} from 'lucide-react';
import {
  downloadStoryConfigFile,
  isAdminUnlocked,
  lockAdminSession,
  resetStoryStore,
} from '../services/localStore';
import { useSiteSettings } from '../hooks/useSiteSettings';
import { AdminLogin } from '../admin/components/AdminLogin';
import { AdminOverview } from '../admin/components/AdminOverview';
import { AdminSettings } from '../admin/components/AdminSettings';
import { AdminMemories } from '../admin/components/AdminMemories';
import { AdminSurprises } from '../admin/components/AdminSurprises';
import { AdminMusic } from '../admin/components/AdminMusic';
import { AdminGallery } from '../admin/components/AdminGallery';
import { AdminReveal } from '../admin/components/AdminReveal';

const TABS = [
  { id: 'overview', label: 'Overview & Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Birthday Settings', icon: Settings },
  { id: 'memories', label: 'Memories', icon: CalendarHeart },
  { id: 'surprises', label: 'Surprises', icon: Gift },
  { id: 'music', label: 'Music', icon: Music2 },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'reveal', label: 'Final Reveal', icon: Film },
];

export default function Admin() {
  const { refreshSettings } = useSiteSettings();
  const [isAuthorized, setIsAuthorized] = useState(() => isAdminUnlocked());
  const [activeTab, setActiveTab] = useState('overview');

  const handleSignOut = () => {
    lockAdminSession();
    setIsAuthorized(false);
  };

  const handleResetDefaults = () => {
    resetStoryStore();
    refreshSettings();
  };

  if (!isAuthorized) {
    return <AdminLogin onAuthenticated={() => setIsAuthorized(true)} />;
  }

  return (
    <div className="py-10 sm:py-14">
      <div className="editorial-container">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-champagne/25 pb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-rose-deep">
              Local Studio · No SQL Required
            </p>
            <h1 className="mt-1 font-serif text-3xl text-burgundy">
              Birthday Story Studio
            </h1>
            <p className="mt-1 text-xs text-ink-muted">
              Changes preview live in memory. Click Export storyConfig.json and replace src/data/storyConfig.json to save permanently.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={downloadStoryConfigFile}
              className="btn-romantic py-2 text-xs"
            >
              <Download className="h-3.5 w-3.5" />
              Export storyConfig.json
            </button>
            <button
              type="button"
              onClick={handleResetDefaults}
              className="btn-champagne py-2 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Defaults
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="btn-champagne py-2 text-xs"
            >
              <LogOut className="h-3.5 w-3.5" />
              Lock Studio
            </button>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <nav
              aria-label="Admin sections"
              className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible"
            >
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex shrink-0 items-center gap-2.5 rounded-2xl px-4 py-3 text-left text-xs font-medium transition sm:text-sm ${
                      active
                        ? 'bg-burgundy text-ivory shadow-soft'
                        : 'bg-white/75 text-ink-muted hover:bg-cream hover:text-burgundy'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          <section className="rounded-3xl border border-champagne/20 bg-cream/40 p-5 sm:p-8 lg:col-span-9">
            {activeTab === 'overview' && <AdminOverview />}
            {activeTab === 'settings' && <AdminSettings />}
            {activeTab === 'memories' && <AdminMemories />}
            {activeTab === 'surprises' && <AdminSurprises />}
            {activeTab === 'music' && <AdminMusic />}
            {activeTab === 'gallery' && <AdminGallery />}
            {activeTab === 'reveal' && <AdminReveal />}
          </section>
        </div>
      </div>
    </div>
  );
}

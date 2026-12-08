import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Eye, Save } from 'lucide-react';
import { getStoryStore, updateStorySection } from '../../services/localStore';
import { useSiteSettings } from '../../hooks/useSiteSettings';

const TIMEZONES = [
  'Asia/Kolkata',
  'UTC',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Paris',
  'Asia/Dubai',
  'Asia/Singapore',
  'Australia/Sydney',
];

function toLocalDateTimeInput(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function AdminSettings() {
  const { refreshSettings } = useSiteSettings();
  const [savedToast, setSavedToast] = useState(false);
  const [error, setError] = useState(null);

  const [form, setForm] = useState(() => {
    const s = getStoryStore().settings;
    return {
      wife_name: s.wife_name || '',
      hero_subtitle: s.hero_subtitle || '',
      hero_message: s.hero_message || '',
      story_intro_title: s.story_intro_title || '',
      story_intro_text: s.story_intro_text || '',
      birthday_local: toLocalDateTimeInput(s.birthday_date),
      timezone: s.timezone || 'Asia/Kolkata',
      reveal_enabled: Boolean(s.reveal_enabled),
      reveal_preview_enabled: Boolean(s.reveal_preview_enabled),
    };
  });

  const handleSave = (e) => {
    e.preventDefault();
    setError(null);
    setSavedToast(false);

    try {
      const isoDate = form.birthday_local
        ? new Date(form.birthday_local).toISOString()
        : new Date().toISOString();

      updateStorySection('settings', (prev) => ({
        ...prev,
        wife_name: form.wife_name.trim() || '[Her Name]',
        hero_subtitle: form.hero_subtitle.trim(),
        hero_message: form.hero_message.trim(),
        story_intro_title: form.story_intro_title.trim(),
        story_intro_text: form.story_intro_text.trim(),
        birthday_date: isoDate,
        timezone: form.timezone,
        reveal_enabled: form.reveal_enabled,
        reveal_preview_enabled: form.reveal_preview_enabled,
        updated_at: new Date().toISOString(),
      }));

      refreshSettings();
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 3000);
    } catch (err) {
      setError(err.message || 'Unable to save settings.');
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl text-burgundy">Birthday & Story Settings</h2>
          <p className="text-xs text-ink-muted">
            Personalize her name, welcome message, and the exact unlock moment.
          </p>
        </div>
        <Link to="/reveal?preview=true" className="btn-champagne py-2 text-xs">
          <Eye className="h-3.5 w-3.5" />
          Preview Final Reveal
        </Link>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-blush/70 px-4 py-3 text-xs text-burgundy">
          {error}
        </p>
      )}

      <div className="grid gap-5 rounded-2xl border border-champagne/25 bg-white p-6 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink">Her Name</label>
          <input
            type="text"
            value={form.wife_name}
            onChange={(e) => setForm({ ...form, wife_name: e.target.value })}
            className="input-editorial"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink">Hero Subtitle</label>
          <input
            type="text"
            value={form.hero_subtitle}
            onChange={(e) => setForm({ ...form, hero_subtitle: e.target.value })}
            className="input-editorial"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-ink">
            Welcome Birthday Message
          </label>
          <textarea
            rows={3}
            value={form.hero_message}
            onChange={(e) => setForm({ ...form, hero_message: e.target.value })}
            className="input-editorial"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink">
            Story Section Title
          </label>
          <input
            type="text"
            value={form.story_intro_title}
            onChange={(e) => setForm({ ...form, story_intro_title: e.target.value })}
            className="input-editorial"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink">
            Story Section Subtitle
          </label>
          <input
            type="text"
            value={form.story_intro_text}
            onChange={(e) => setForm({ ...form, story_intro_text: e.target.value })}
            className="input-editorial"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink">
            Birthday Unlock Date & Time
          </label>
          <input
            type="datetime-local"
            value={form.birthday_local}
            onChange={(e) => setForm({ ...form, birthday_local: e.target.value })}
            className="input-editorial"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink">Timezone</label>
          <select
            value={form.timezone}
            onChange={(e) => setForm({ ...form, timezone: e.target.value })}
            className="input-editorial"
          >
            {TIMEZONES.map((tz) => (
              <option key={tz} value={tz}>
                {tz}
              </option>
            ))}
          </select>
        </div>

        <label className="flex items-center gap-3 rounded-xl border border-champagne/20 bg-cream/40 px-4 py-3 text-sm text-ink">
          <input
            type="checkbox"
            checked={form.reveal_enabled}
            onChange={(e) => setForm({ ...form, reveal_enabled: e.target.checked })}
            className="h-4 w-4 accent-burgundy"
          />
          <span>Enable Birthday Reveal Unlock</span>
        </label>

        <label className="flex items-center gap-3 rounded-xl border border-champagne/20 bg-cream/40 px-4 py-3 text-sm text-ink">
          <input
            type="checkbox"
            checked={form.reveal_preview_enabled}
            onChange={(e) => setForm({ ...form, reveal_preview_enabled: e.target.checked })}
            className="h-4 w-4 accent-burgundy"
          />
          <span>Allow Reveal Preview Mode (?preview=true)</span>
        </label>
      </div>

      <div className="flex items-center gap-4">
        <button type="submit" className="btn-romantic">
          <Save className="h-4 w-4" />
          <span>Save Settings</span>
        </button>

        {savedToast && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-burgundy">
            <Check className="h-4 w-4" />
            Applied — export storyConfig.json to save permanently
          </span>
        )}
      </div>
    </form>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Edit3, Music2, Plus, Trash2, Upload } from 'lucide-react';
import {
  generateId,
  getStoryStore,
  readAudioAsDataUrl,
  readImageAsDataUrl,
  updateStorySection,
} from '../../services/localStore';
import { validateAudioFile, validateImageFile } from '../../utils/fileValidation';
import { useMusicPlayer } from '../../hooks/useMusicPlayer';

const EMPTY_TRACK = {
  id: null,
  title: '',
  artist: '',
  audio_url: '',
  artwork_url: '',
  section: 'main',
  is_active: true,
};

export function AdminMusic() {
  const { refreshTracks } = useMusicPlayer();
  const [tracks, setTracks] = useState([]);
  const [form, setForm] = useState(EMPTY_TRACK);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const loadTracks = useCallback(() => {
    const list = [...(getStoryStore().musicTracks || [])].sort(
      (a, b) => (a.sort_order || 0) - (b.sort_order || 0)
    );
    setTracks(list);
  }, []);

  useEffect(() => {
    loadTracks();
  }, [loadTracks]);

  const handleAudioUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateAudioFile(file, 3.5);
    if (!check.valid) {
      setError(check.error);
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const dataUrl = await readAudioAsDataUrl(file);
      setForm((prev) => ({
        ...prev,
        audio_url: dataUrl,
        title: prev.title || file.name.replace(/\.[^/.]+$/, ''),
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleArtworkUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateImageFile(file, 5);
    if (!check.valid) {
      setError(check.error);
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const dataUrl = await readImageAsDataUrl(file, 700, 0.8);
      setForm((prev) => ({ ...prev, artwork_url: dataUrl }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);
    try {
      const payload = {
        title: form.title.trim(),
        artist: form.artist.trim() || 'Personal Soundtrack',
        audio_url: form.audio_url.trim(),
        artwork_url: form.artwork_url?.trim() || null,
        section: form.section,
        is_active: form.is_active,
      };

      if (form.id) {
        updateStorySection('musicTracks', (prev) =>
          (prev || []).map((t) => (t.id === form.id ? { ...t, ...payload } : t))
        );
      } else {
        const nextOrder = tracks.length ? Math.max(...tracks.map((t) => t.sort_order || 0)) + 1 : 1;
        updateStorySection('musicTracks', (prev) => [
          ...(prev || []),
          { id: generateId('trk'), sort_order: nextOrder, ...payload },
        ]);
      }

      setForm(EMPTY_TRACK);
      loadTracks();
      refreshTracks();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleMove = (idx, dir) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= tracks.length) return;
    const next = [...tracks];
    const [moved] = next.splice(idx, 1);
    next.splice(targetIdx, 0, moved);
    updateStorySection(
      'musicTracks',
      next.map((t, i) => ({ ...t, sort_order: i + 1 }))
    );
    loadTracks();
    refreshTracks();
  };

  const toggleActive = (track) => {
    updateStorySection('musicTracks', (prev) =>
      (prev || []).map((t) => (t.id === track.id ? { ...t, is_active: !t.is_active } : t))
    );
    loadTracks();
    refreshTracks();
  };

  const handleDelete = (id) => {
    updateStorySection('musicTracks', (prev) => (prev || []).filter((t) => t.id !== id));
    if (form.id === id) setForm(EMPTY_TRACK);
    loadTracks();
    refreshTracks();
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-2xl text-burgundy">Music Management</h2>
        <p className="text-xs text-ink-muted">
          Recommended: drop large MP3s into <code>public/media/</code> and enter <code>/media/your-song.mp3</code>, or upload small clips directly.
        </p>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-blush/70 px-4 py-3 text-xs text-burgundy">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="grid gap-4 rounded-2xl border border-champagne/25 bg-white p-6 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-ink">Track Title *</label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="input-editorial"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink">Artist</label>
          <input
            type="text"
            value={form.artist}
            onChange={(e) => setForm({ ...form, artist: e.target.value })}
            className="input-editorial"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink">Section</label>
          <select
            value={form.section}
            onChange={(e) => setForm({ ...form, section: e.target.value })}
            className="input-editorial"
          >
            <option value="main">Main Soundtrack</option>
            <option value="reveal">Final Reveal Soundtrack</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink">Audio Path / File *</label>
          <div className="flex gap-2">
            <input
              type="text"
              required
              value={form.audio_url}
              onChange={(e) => setForm({ ...form, audio_url: e.target.value })}
              placeholder="/media/our-song.mp3"
              className="input-editorial"
            />
            <label className="btn-champagne shrink-0 cursor-pointer px-4 py-2 text-xs">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? '…' : 'Audio'}</span>
              <input type="file" accept="audio/*" onChange={handleAudioUpload} className="sr-only" />
            </label>
          </div>
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-ink">Album Artwork (Optional)</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={form.artwork_url || ''}
              onChange={(e) => setForm({ ...form, artwork_url: e.target.value })}
              placeholder="/media/cover.jpg or upload"
              className="input-editorial"
            />
            <label className="btn-champagne shrink-0 cursor-pointer px-4 py-2 text-xs">
              <Upload className="h-3.5 w-3.5" />
              <span>Cover</span>
              <input type="file" accept="image/*" onChange={handleArtworkUpload} className="sr-only" />
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
          <label className="flex items-center gap-2 text-xs text-ink">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              className="h-4 w-4 accent-burgundy"
            />
            Active in player
          </label>
          <div className="flex gap-2">
            {form.id && (
              <button type="button" onClick={() => setForm(EMPTY_TRACK)} className="btn-champagne py-2 text-xs">
                Cancel
              </button>
            )}
            <button type="submit" disabled={uploading} className="btn-romantic py-2 text-xs">
              <Plus className="h-3.5 w-3.5" />
              <span>{form.id ? 'Update Track' : 'Add Track'}</span>
            </button>
          </div>
        </div>
      </form>

      {tracks.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-champagne/30 bg-white/60 p-6 text-center text-xs text-ink-muted">
          No custom tracks added yet—built-in ambient preview audio is currently active.
        </p>
      ) : (
        <div className="space-y-3">
          {tracks.map((track, idx) => (
            <div
              key={track.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-champagne/20 bg-white p-4"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cream text-burgundy">
                  <Music2 className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-serif text-lg text-burgundy">{track.title}</p>
                  <p className="text-xs text-ink-muted">
                    {track.artist} · <span className="uppercase">{track.section}</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleActive(track)}
                  className={`rounded-full px-3 py-1 text-xs ${
                    track.is_active ? 'bg-cream text-burgundy' : 'bg-blush text-ink-muted'
                  }`}
                >
                  {track.is_active ? 'Active' : 'Hidden'}
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(idx, -1)}
                  disabled={idx === 0}
                  aria-label="Move track up"
                  className="rounded-full p-2 text-ink-muted hover:bg-cream disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(idx, 1)}
                  disabled={idx === tracks.length - 1}
                  aria-label="Move track down"
                  className="rounded-full p-2 text-ink-muted hover:bg-cream disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setForm(track)}
                  aria-label="Edit track"
                  className="rounded-full p-2 text-ink-muted hover:bg-cream hover:text-burgundy"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(track.id)}
                  aria-label="Delete track"
                  className="rounded-full p-2 text-ink-subtle hover:bg-blush-soft hover:text-burgundy"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

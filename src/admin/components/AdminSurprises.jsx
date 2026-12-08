import { useCallback, useEffect, useState } from 'react';
import { Edit3, Plus, Trash2, Upload } from 'lucide-react';
import {
  generateId,
  getStoryStore,
  readAudioAsDataUrl,
  readImageAsDataUrl,
  updateStorySection,
} from '../../services/localStore';
import { validateAudioFile, validateImageFile } from '../../utils/fileValidation';

const EMPTY_SURPRISE = {
  id: null,
  title: '',
  content: '',
  surprise_type: 'message',
  media_url: '',
  is_active: true,
};

export function AdminSurprises() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY_SURPRISE);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const loadSurprises = useCallback(() => {
    setItems(getStoryStore().surprises || []);
  }, []);

  useEffect(() => {
    loadSurprises();
  }, [loadSurprises]);

  const handleMediaUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isAudio = form.surprise_type === 'audio' || file.type.startsWith('audio/');
    const check = isAudio ? validateAudioFile(file, 3.5) : validateImageFile(file, 10);
    if (!check.valid) {
      setError(check.error);
      return;
    }

    setUploading(true);
    setError(null);
    try {
      const dataUrl = isAudio
        ? await readAudioAsDataUrl(file)
        : await readImageAsDataUrl(file, 1000, 0.8);
      setForm((prev) => ({
        ...prev,
        media_url: dataUrl,
        surprise_type: isAudio ? 'audio' : prev.surprise_type,
      }));
    } catch (err) {
      setError(err.message || 'File load failed.');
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
        content: form.content.trim(),
        surprise_type: form.surprise_type,
        media_url: form.media_url?.trim() || null,
        is_active: form.is_active,
      };

      if (form.id) {
        updateStorySection('surprises', (prev) =>
          (prev || []).map((s) => (s.id === form.id ? { ...s, ...payload } : s))
        );
      } else {
        updateStorySection('surprises', (prev) => [
          { id: generateId('surp'), ...payload },
          ...(prev || []),
        ]);
      }

      setForm(EMPTY_SURPRISE);
      loadSurprises();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleActive = (item) => {
    updateStorySection('surprises', (prev) =>
      (prev || []).map((s) => (s.id === item.id ? { ...s, is_active: !s.is_active } : s))
    );
    loadSurprises();
  };

  const handleDelete = (id) => {
    updateStorySection('surprises', (prev) => (prev || []).filter((s) => s.id !== id));
    if (form.id === id) setForm(EMPTY_SURPRISE);
    loadSurprises();
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-2xl text-burgundy">Shake Surprises Management</h2>
        <p className="text-xs text-ink-muted">
          Create compliments, hidden notes, photo sparks, or voice surprises.
        </p>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-blush/70 px-4 py-3 text-xs text-burgundy">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="grid gap-4 rounded-2xl border border-champagne/25 bg-white p-6 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-ink">Title *</label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="input-editorial"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink">Type</label>
          <select
            value={form.surprise_type}
            onChange={(e) => setForm({ ...form, surprise_type: e.target.value })}
            className="input-editorial"
          >
            <option value="message">Love Note</option>
            <option value="compliment">Compliment</option>
            <option value="memory">Memory Spark</option>
            <option value="photo">Photograph</option>
            <option value="wish">Birthday Note</option>
            <option value="audio">Audio Message</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-ink">Message *</label>
          <textarea
            rows={3}
            required
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            className="input-editorial"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-ink">Optional Photo or Audio</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={form.media_url || ''}
              onChange={(e) => setForm({ ...form, media_url: e.target.value })}
              placeholder="/media/note.mp3 or upload"
              className="input-editorial"
            />
            <label className="btn-champagne shrink-0 cursor-pointer px-4 py-2 text-xs">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? '…' : 'Upload'}</span>
              <input type="file" accept="image/*,audio/*" onChange={handleMediaUpload} className="sr-only" />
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
            Active in shake pool
          </label>
          <div className="flex gap-2">
            {form.id && (
              <button type="button" onClick={() => setForm(EMPTY_SURPRISE)} className="btn-champagne py-2 text-xs">
                Cancel
              </button>
            )}
            <button type="submit" disabled={uploading} className="btn-romantic py-2 text-xs">
              <Plus className="h-3.5 w-3.5" />
              <span>{form.id ? 'Update Surprise' : 'Add Surprise'}</span>
            </button>
          </div>
        </div>
      </form>

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-champagne/20 bg-white p-4"
          >
            <div className="max-w-xl">
              <div className="flex items-center gap-2">
                <strong className="font-serif text-lg text-burgundy">{item.title}</strong>
                <span className="rounded-full bg-cream px-2.5 py-0.5 text-[11px] uppercase text-ink-muted">
                  {item.surprise_type}
                </span>
              </div>
              <p className="mt-1 line-clamp-2 text-xs text-ink-muted">{item.content}</p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => toggleActive(item)}
                className={`rounded-full px-3 py-1 text-xs ${
                  item.is_active ? 'bg-cream text-burgundy' : 'bg-blush text-ink-muted'
                }`}
              >
                {item.is_active ? 'Active' : 'Hidden'}
              </button>
              <button
                type="button"
                onClick={() => setForm(item)}
                aria-label="Edit surprise"
                className="rounded-full p-2 text-ink-muted hover:bg-cream hover:text-burgundy"
              >
                <Edit3 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                aria-label="Delete surprise"
                className="rounded-full p-2 text-ink-subtle hover:bg-blush-soft hover:text-burgundy"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

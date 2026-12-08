import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Edit3, Plus, Trash2, Upload } from 'lucide-react';
import {
  generateId,
  getStoryStore,
  readImageAsDataUrl,
  updateStorySection,
} from '../../services/localStore';
import { validateImageFile } from '../../utils/fileValidation';

const EMPTY_FORM = {
  id: null,
  title: '',
  description: '',
  image_url: '',
  memory_date: '',
  location: '',
  personal_note: '',
  is_active: true,
};

export function AdminMemories() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const loadMemories = useCallback(() => {
    const list = [...(getStoryStore().memories || [])].sort(
      (a, b) => (a.sort_order || 0) - (b.sort_order || 0)
    );
    setItems(list);
  }, []);

  useEffect(() => {
    loadMemories();
  }, [loadMemories]);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateImageFile(file, 10);
    if (!check.valid) {
      setError(check.error);
      return;
    }

    setUploading(true);
    setError(null);
    try {
      const dataUrl = await readImageAsDataUrl(file, 1200, 0.82);
      setForm((prev) => ({ ...prev, image_url: dataUrl }));
    } catch (err) {
      setError(err.message || 'Image reading failed.');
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
        description: form.description.trim(),
        image_url: form.image_url.trim() || null,
        memory_date: form.memory_date || null,
        location: form.location.trim() || null,
        personal_note: form.personal_note.trim() || null,
        is_active: form.is_active,
      };

      if (form.id) {
        updateStorySection('memories', (prev) =>
          (prev || []).map((m) => (m.id === form.id ? { ...m, ...payload } : m))
        );
      } else {
        const nextOrder = items.length ? Math.max(...items.map((i) => i.sort_order || 0)) + 1 : 1;
        updateStorySection('memories', (prev) => [
          ...(prev || []),
          { id: generateId('mem'), sort_order: nextOrder, ...payload },
        ]);
      }

      setForm(EMPTY_FORM);
      loadMemories();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleMove = (idx, dir) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(idx, 1);
    next.splice(targetIdx, 0, moved);
    const reindexed = next.map((m, i) => ({ ...m, sort_order: i + 1 }));
    updateStorySection('memories', reindexed);
    loadMemories();
  };

  const handleToggleActive = (item) => {
    updateStorySection('memories', (prev) =>
      (prev || []).map((m) => (m.id === item.id ? { ...m, is_active: !m.is_active } : m))
    );
    loadMemories();
  };

  const handleDelete = (id) => {
    updateStorySection('memories', (prev) => (prev || []).filter((m) => m.id !== id));
    if (form.id === id) setForm(EMPTY_FORM);
    loadMemories();
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-2xl text-burgundy">Memory Timeline Management</h2>
        <p className="text-xs text-ink-muted">
          Add relationship milestones, upload photos or enter `/media/...` paths, reorder chapters, or toggle visibility.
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
            placeholder="e.g., Our First Coffee"
            className="input-editorial"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink">Date</label>
          <input
            type="date"
            value={form.memory_date || ''}
            onChange={(e) => setForm({ ...form, memory_date: e.target.value })}
            className="input-editorial"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink">Location</label>
          <input
            type="text"
            value={form.location || ''}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            placeholder="e.g., Jaipur"
            className="input-editorial"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink">Photo</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={form.image_url || ''}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              placeholder="/media/photo.jpg or upload"
              className="input-editorial"
            />
            <label className="btn-champagne shrink-0 cursor-pointer px-4 py-2 text-xs">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? '…' : 'Upload'}</span>
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="sr-only" />
            </label>
          </div>
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-ink">Story Description *</label>
          <textarea
            rows={3}
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="input-editorial"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-ink">Personal Note (Optional)</label>
          <input
            type="text"
            value={form.personal_note || ''}
            onChange={(e) => setForm({ ...form, personal_note: e.target.value })}
            className="input-editorial"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
          <label className="flex items-center gap-2 text-xs text-ink">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              className="h-4 w-4 accent-burgundy"
            />
            Visible on public timeline
          </label>
          <div className="flex gap-2">
            {form.id && (
              <button
                type="button"
                onClick={() => setForm(EMPTY_FORM)}
                className="btn-champagne py-2 text-xs"
              >
                Cancel Edit
              </button>
            )}
            <button type="submit" disabled={uploading} className="btn-romantic py-2 text-xs">
              <Plus className="h-3.5 w-3.5" />
              <span>{form.id ? 'Update Memory' : 'Add Memory'}</span>
            </button>
          </div>
        </div>
      </form>

      <div className="space-y-3">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-champagne/20 bg-white p-4"
          >
            <div className="flex items-center gap-4">
              {item.image_url && (
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="h-14 w-14 rounded-xl object-cover"
                />
              )}
              <div>
                <p className="font-serif text-lg text-burgundy">{item.title}</p>
                <p className="text-xs text-ink-muted">
                  {item.memory_date || 'No date'} {item.location ? `· ${item.location}` : ''}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleToggleActive(item)}
                className={`rounded-full px-3 py-1 text-xs ${
                  item.is_active ? 'bg-cream text-burgundy' : 'bg-blush text-ink-muted'
                }`}
              >
                {item.is_active ? 'Active' : 'Hidden'}
              </button>
              <button
                type="button"
                onClick={() => handleMove(idx, -1)}
                disabled={idx === 0}
                aria-label="Move up"
                className="rounded-full p-2 text-ink-muted hover:bg-cream disabled:opacity-30"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleMove(idx, 1)}
                disabled={idx === items.length - 1}
                aria-label="Move down"
                className="rounded-full p-2 text-ink-muted hover:bg-cream disabled:opacity-30"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setForm(item)}
                aria-label="Edit memory"
                className="rounded-full p-2 text-ink-muted hover:bg-cream hover:text-burgundy"
              >
                <Edit3 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                aria-label="Delete memory"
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

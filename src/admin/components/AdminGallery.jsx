import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Edit3, Plus, Trash2, Upload } from 'lucide-react';
import {
  generateId,
  getStoryStore,
  readImageAsDataUrl,
  updateStorySection,
} from '../../services/localStore';
import { validateImageFile } from '../../utils/fileValidation';

const EMPTY_PHOTO = {
  id: null,
  title: '',
  caption: '',
  image_url: '',
  aspect_ratio: 'portrait',
  is_active: true,
};

export function AdminGallery() {
  const [photos, setPhotos] = useState([]);
  const [form, setForm] = useState(EMPTY_PHOTO);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const loadGallery = useCallback(() => {
    const list = [...(getStoryStore().galleryPhotos || [])].sort(
      (a, b) => (a.sort_order || 0) - (b.sort_order || 0)
    );
    setPhotos(list);
  }, []);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  const handleUpload = async (e) => {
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
        title: form.title?.trim() || null,
        caption: form.caption?.trim() || null,
        image_url: form.image_url.trim(),
        aspect_ratio: form.aspect_ratio,
        is_active: form.is_active,
      };
      if (form.id) {
        updateStorySection('galleryPhotos', (prev) =>
          (prev || []).map((p) => (p.id === form.id ? { ...p, ...payload } : p))
        );
      } else {
        const nextOrder = photos.length ? Math.max(...photos.map((p) => p.sort_order || 0)) + 1 : 1;
        updateStorySection('galleryPhotos', (prev) => [
          ...(prev || []),
          { id: generateId('gal'), sort_order: nextOrder, ...payload },
        ]);
      }
      setForm(EMPTY_PHOTO);
      loadGallery();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleMove = (idx, dir) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= photos.length) return;
    const next = [...photos];
    const [moved] = next.splice(idx, 1);
    next.splice(targetIdx, 0, moved);
    updateStorySection(
      'galleryPhotos',
      next.map((p, i) => ({ ...p, sort_order: i + 1 }))
    );
    loadGallery();
  };

  const handleDelete = (id) => {
    updateStorySection('galleryPhotos', (prev) => (prev || []).filter((p) => p.id !== id));
    if (form.id === id) setForm(EMPTY_PHOTO);
    loadGallery();
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-2xl text-burgundy">Photo Gallery Management</h2>
        <p className="text-xs text-ink-muted">
          Upload, caption, and arrange photographs for the public editorial gallery.
        </p>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-blush/70 px-4 py-3 text-xs text-burgundy">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="grid gap-4 rounded-2xl border border-champagne/25 bg-white p-6 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-ink">Title (Optional)</label>
          <input
            type="text"
            value={form.title || ''}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="input-editorial"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink">Aspect Hint</label>
          <select
            value={form.aspect_ratio}
            onChange={(e) => setForm({ ...form, aspect_ratio: e.target.value })}
            className="input-editorial"
          >
            <option value="portrait">Portrait</option>
            <option value="landscape">Landscape</option>
            <option value="square">Square</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-ink">Photo *</label>
          <div className="flex gap-2">
            <input
              type="text"
              required
              value={form.image_url}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              placeholder="/media/gallery-1.jpg or upload"
              className="input-editorial"
            />
            <label className="btn-champagne shrink-0 cursor-pointer px-4 py-2 text-xs">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? '…' : 'Upload'}</span>
              <input type="file" accept="image/*" onChange={handleUpload} className="sr-only" />
            </label>
          </div>
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-ink">Caption (Optional)</label>
          <input
            type="text"
            value={form.caption || ''}
            onChange={(e) => setForm({ ...form, caption: e.target.value })}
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
            Visible in gallery
          </label>
          <div className="flex gap-2">
            {form.id && (
              <button type="button" onClick={() => setForm(EMPTY_PHOTO)} className="btn-champagne py-2 text-xs">
                Cancel
              </button>
            )}
            <button type="submit" disabled={uploading} className="btn-romantic py-2 text-xs">
              <Plus className="h-3.5 w-3.5" />
              <span>{form.id ? 'Update Photo' : 'Add Photo'}</span>
            </button>
          </div>
        </div>
      </form>

      <div className="grid gap-4 sm:grid-cols-2">
        {photos.map((photo, idx) => (
          <div
            key={photo.id}
            className="flex items-center justify-between gap-3 rounded-2xl border border-champagne/20 bg-white p-3.5"
          >
            <div className="flex min-w-0 items-center gap-3">
              <img
                src={photo.image_url}
                alt={photo.title || 'Gallery item'}
                className="h-14 w-14 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0">
                <p className="truncate font-serif text-base text-burgundy">
                  {photo.title || 'Untitled Frame'}
                </p>
                <p className="truncate text-xs text-ink-muted">{photo.caption}</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => handleMove(idx, -1)}
                disabled={idx === 0}
                className="rounded-full p-1.5 text-ink-muted hover:bg-cream disabled:opacity-30"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleMove(idx, 1)}
                disabled={idx === photos.length - 1}
                className="rounded-full p-1.5 text-ink-muted hover:bg-cream disabled:opacity-30"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setForm(photo)}
                className="rounded-full p-1.5 text-ink-muted hover:bg-cream hover:text-burgundy"
              >
                <Edit3 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(photo.id)}
                className="rounded-full p-1.5 text-ink-subtle hover:bg-blush-soft hover:text-burgundy"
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

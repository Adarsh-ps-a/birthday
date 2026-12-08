import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Check, Plus, Save, Star, Trash2, Upload } from 'lucide-react';
import {
  generateId,
  getStoryStore,
  readImageAsDataUrl,
  updateStorySection,
} from '../../services/localStore';
import { validateImageFile } from '../../utils/fileValidation';

export function AdminReveal() {
  const [photos, setPhotos] = useState([]);
  const [finalTitle, setFinalTitle] = useState('');
  const [finalMessage, setFinalMessage] = useState('');
  const [finalSignature, setFinalSignature] = useState('');
  const [finalPhotoId, setFinalPhotoId] = useState(null);

  const [newUrl, setNewUrl] = useState('');
  const [newCaption, setNewCaption] = useState('');
  const [newDate, setNewDate] = useState('');

  const [uploading, setUploading] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [error, setError] = useState(null);

  const loadRevealData = useCallback(() => {
    const store = getStoryStore();
    setFinalTitle(store.settings.final_reveal_title || '');
    setFinalMessage(store.settings.final_message || '');
    setFinalSignature(store.settings.final_closing_signature || '');
    setFinalPhotoId(store.settings.final_photo_id || null);
    setPhotos(
      [...(store.revealPhotos || [])].sort(
        (a, b) => (a.display_order || 0) - (b.display_order || 0)
      )
    );
  }, []);

  useEffect(() => {
    loadRevealData();
  }, [loadRevealData]);

  const handleUploadPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateImageFile(file, 15);
    if (!check.valid) {
      setError(check.error);
      return;
    }

    setUploading(true);
    setError(null);
    try {
      const dataUrl = await readImageAsDataUrl(file, 1280, 0.82);
      setNewUrl(dataUrl);
    } catch (err) {
      setError(err.message || 'Image reading failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleAddPhoto = (e) => {
    e.preventDefault();
    if (!newUrl.trim()) return;
    setError(null);
    try {
      const nextOrder = photos.length
        ? Math.max(...photos.map((p) => p.display_order || 0)) + 1
        : 1;
      updateStorySection('revealPhotos', (prev) => [
        ...(prev || []),
        {
          id: generateId('reveal'),
          url: newUrl.trim(),
          caption: newCaption.trim() || null,
          photo_date: newDate.trim() || null,
          display_order: nextOrder,
          is_active: true,
        },
      ]);
      setNewUrl('');
      setNewCaption('');
      setNewDate('');
      loadRevealData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveFinalMessage = (e) => {
    e.preventDefault();
    setError(null);
    try {
      updateStorySection('settings', (prev) => ({
        ...prev,
        final_reveal_title: finalTitle.trim(),
        final_message: finalMessage.trim(),
        final_closing_signature: finalSignature.trim(),
        final_photo_id: finalPhotoId,
      }));
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 3000);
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
      'revealPhotos',
      next.map((p, i) => ({ ...p, display_order: i + 1 }))
    );
    loadRevealData();
  };

  const handleToggleActive = (photo) => {
    updateStorySection('revealPhotos', (prev) =>
      (prev || []).map((p) => (p.id === photo.id ? { ...p, is_active: !p.is_active } : p))
    );
    loadRevealData();
  };

  const handleSelectFinalPhoto = (photoId) => {
    setFinalPhotoId(photoId);
    updateStorySection('settings', (prev) => ({ ...prev, final_photo_id: photoId }));
  };

  const handleDeletePhoto = (id) => {
    updateStorySection('revealPhotos', (prev) => (prev || []).filter((p) => p.id !== id));
    loadRevealData();
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-2xl text-burgundy">Final Reveal Management</h2>
        <p className="text-xs text-ink-muted">
          Configure the slideshow photographs, captions, highlight frame, and your final birthday letter.
        </p>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-blush/70 px-4 py-3 text-xs text-burgundy">
          {error}
        </p>
      )}

      <form onSubmit={handleSaveFinalMessage} className="space-y-4 rounded-2xl border border-champagne/25 bg-white p-6">
        <h3 className="font-serif text-lg text-burgundy">Final Birthday Letter</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-ink">Reveal Heading</label>
            <input
              type="text"
              value={finalTitle}
              onChange={(e) => setFinalTitle(e.target.value)}
              className="input-editorial"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink">Closing Signature</label>
            <input
              type="text"
              value={finalSignature}
              onChange={(e) => setFinalSignature(e.target.value)}
              className="input-editorial"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink">Final Personalized Message</label>
          <textarea
            rows={5}
            value={finalMessage}
            onChange={(e) => setFinalMessage(e.target.value)}
            className="input-editorial"
          />
        </div>
        <div className="flex items-center gap-4">
          <button type="submit" className="btn-romantic py-2 text-xs">
            <Save className="h-3.5 w-3.5" />
            <span>Save Final Letter</span>
          </button>
          {savedToast && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-burgundy">
              <Check className="h-4 w-4" /> Saved
            </span>
          )}
        </div>
      </form>

      <form onSubmit={handleAddPhoto} className="grid gap-4 rounded-2xl border border-champagne/25 bg-white p-6 sm:grid-cols-2">
        <h3 className="font-serif text-lg text-burgundy sm:col-span-2">Add Reveal Photograph</h3>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-ink">Photo URL / Upload *</label>
          <div className="flex gap-2">
            <input
              type="text"
              required
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="/media/reveal-1.jpg or upload"
              className="input-editorial"
            />
            <label className="btn-champagne shrink-0 cursor-pointer px-4 py-2 text-xs">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? 'Loading…' : 'Upload'}</span>
              <input type="file" accept="image/*" onChange={handleUploadPhoto} className="sr-only" />
            </label>
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink">Caption (Optional)</label>
          <input
            type="text"
            value={newCaption}
            onChange={(e) => setNewCaption(e.target.value)}
            className="input-editorial"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink">Date / Chapter Label (Optional)</label>
          <input
            type="text"
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
            placeholder="e.g., December 2024"
            className="input-editorial"
          />
        </div>
        <div className="sm:col-span-2">
          <button type="submit" disabled={uploading || !newUrl.trim()} className="btn-romantic py-2 text-xs">
            <Plus className="h-3.5 w-3.5" />
            <span>Add to Slideshow</span>
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {photos.map((photo, idx) => {
          const isFinal = finalPhotoId === photo.id;
          return (
            <div
              key={photo.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-champagne/20 bg-white p-4"
            >
              <div className="flex items-center gap-3.5">
                {photo.url ? (
                  <img
                    src={photo.url}
                    alt={photo.caption || 'Reveal frame'}
                    className="h-14 w-14 rounded-xl object-cover"
                  />
                ) : (
                  <div className="h-14 w-14 rounded-xl bg-cream" />
                )}
                <div>
                  <p className="font-serif text-base text-burgundy">
                    {photo.caption || `Slide ${idx + 1}`}
                  </p>
                  <p className="text-xs text-ink-muted">{photo.photo_date || 'No date label'}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSelectFinalPhoto(photo.id)}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs ${
                    isFinal
                      ? 'bg-burgundy text-ivory'
                      : 'border border-champagne/40 text-ink-muted hover:text-burgundy'
                  }`}
                >
                  <Star className="h-3 w-3" />
                  {isFinal ? 'Final Photo' : 'Set Final'}
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleActive(photo)}
                  className={`rounded-full px-3 py-1 text-xs ${
                    photo.is_active ? 'bg-cream text-burgundy' : 'bg-blush text-ink-muted'
                  }`}
                >
                  {photo.is_active ? 'Active' : 'Hidden'}
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(idx, -1)}
                  disabled={idx === 0}
                  className="rounded-full p-2 text-ink-muted hover:bg-cream disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(idx, 1)}
                  disabled={idx === photos.length - 1}
                  className="rounded-full p-2 text-ink-muted hover:bg-cream disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeletePhoto(photo.id)}
                  className="rounded-full p-2 text-ink-subtle hover:bg-blush-soft hover:text-burgundy"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

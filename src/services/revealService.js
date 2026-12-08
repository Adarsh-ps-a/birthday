import { getStoryStore, isAdminUnlocked } from './localStore';

/**
 * Evaluates birthday unlock status against the configured birthday_date,
 * reveal_enabled, and optional admin preview mode.
 */
export async function fetchRevealStatus({ preview = false, includePayload = false } = {}) {
  const { settings, revealPhotos } = getStoryStore();
  const targetMs = new Date(settings.birthday_date).getTime();
  const nowMs = Date.now();

  const timeReached = !Number.isNaN(targetMs) && nowMs >= targetMs;
  const naturallyUnlocked = Boolean(settings.reveal_enabled) && timeReached;
  const isAdminPreview =
    Boolean(settings.reveal_preview_enabled) || (Boolean(preview) && isAdminUnlocked());

  const unlocked = naturallyUnlocked || isAdminPreview;
  const activePhotos = (revealPhotos || [])
    .filter((p) => p.is_active !== false)
    .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));

  return {
    unlocked,
    isAdminPreview,
    revealEnabled: Boolean(settings.reveal_enabled),
    serverNowIso: new Date(nowMs).toISOString(),
    targetIso: settings.birthday_date,
    timezone: settings.timezone || 'Asia/Kolkata',
    ...(includePayload && unlocked
      ? {
          finalRevealTitle: settings.final_reveal_title,
          finalMessage: settings.final_message,
          finalClosingSignature: settings.final_closing_signature,
          finalPhotoId: settings.final_photo_id,
          photos: activePhotos,
        }
      : {}),
  };
}

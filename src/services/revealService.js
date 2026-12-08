import { getStoryStore, isAdminUnlocked } from './localStore';
import { parseDateInTimezone } from '../utils/dateUtils';

/**
 * Evaluates birthday unlock status against the configured birthday_date & timezone.
 * Automatically enables the reveal & preview once the configured date/time arrives.
 */
export async function fetchRevealStatus({ preview = false, includePayload = false } = {}) {
  const { settings, revealPhotos } = getStoryStore();
  const timezone = settings.timezone || 'Asia/Kolkata';
  const targetMs = parseDateInTimezone(settings.birthday_date, timezone);
  const nowMs = Date.now();

  const timeReached = !Number.isNaN(targetMs) && nowMs >= targetMs;
  const naturallyUnlocked = Boolean(settings.reveal_enabled) && timeReached;
  const manualPreview =
    Boolean(settings.reveal_preview_enabled) || (Boolean(preview) && isAdminUnlocked());

  // Based on the configured date, auto-enable reveal/preview as soon as birthday_date arrives
  const unlocked = naturallyUnlocked || manualPreview || timeReached;
  const isAdminPreview = manualPreview && !timeReached;

  const activePhotos = (revealPhotos || [])
    .filter((p) => p.is_active !== false)
    .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));

  return {
    unlocked,
    isAdminPreview,
    autoEnabledByDate: timeReached,
    revealEnabled: Boolean(settings.reveal_enabled),
    serverNowIso: new Date(nowMs).toISOString(),
    targetIso: Number.isNaN(targetMs)
      ? settings.birthday_date
      : new Date(targetMs).toISOString(),
    timezone,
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

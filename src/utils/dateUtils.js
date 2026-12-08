/**
 * Formats an ISO date or YYYY-MM-DD string in a clean editorial style.
 */
export function formatEditorialDate(dateStr, timezone = 'Asia/Kolkata') {
  if (!dateStr) return '';
  try {
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return new Intl.DateTimeFormat('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      timeZone: timezone,
    }).format(parsed);
  } catch {
    return dateStr;
  }
}

/**
 * Formats a target date with time in the configured timezone.
 */
export function formatDateTimeInZone(dateStr, timezone = 'Asia/Kolkata') {
  if (!dateStr) return '';
  try {
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) return '';
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'full',
      timeStyle: 'short',
      timeZone: timezone,
    }).format(parsed);
  } catch {
    return dateStr;
  }
}

/**
 * Computes remaining days, hours, minutes, seconds between nowMs and targetMs.
 */
export function getCountdownParts(targetMs, nowMs) {
  const diff = Math.max(0, targetMs - nowMs);
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return {
    totalMs: diff,
    days,
    hours,
    minutes,
    seconds,
    isComplete: diff <= 0,
  };
}

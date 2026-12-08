/**
 * Parses a date string into an epoch timestamp (ms).
 * - If the string includes an explicit timezone offset (Z or +HH:MM / -HH:MM), parses directly.
 * - Otherwise, interprets the wall-clock date/time in the given IANA timezone (default Asia/Kolkata).
 */
export function parseDateInTimezone(dateStr, timezone = 'Asia/Kolkata') {
  if (!dateStr) return Number.NaN;
  const trimmed = String(dateStr).trim();

  if (/(Z|[+-]\d{2}:?\d{2})$/i.test(trimmed)) {
    return new Date(trimmed).getTime();
  }

  const match = trimmed.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?$/
  );
  if (!match) {
    return new Date(trimmed).getTime();
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4] || 0);
  const minute = Number(match[5] || 0);
  const second = Number(match[6] || 0);

  const guessUtc = Date.UTC(year, month - 1, day, hour, minute, second);

  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(new Date(guessUtc));

    const getPart = (type) => Number(parts.find((p) => p.type === type)?.value || 0);
    const zonedAsUtc = Date.UTC(
      getPart('year'),
      getPart('month') - 1,
      getPart('day'),
      getPart('hour'),
      getPart('minute'),
      getPart('second')
    );

    const offsetMs = zonedAsUtc - guessUtc;
    return guessUtc - offsetMs;
  } catch {
    return guessUtc;
  }
}

/**
 * Formats an ISO date or YYYY-MM-DD string in a clean editorial style.
 */
export function formatEditorialDate(dateStr, timezone = 'Asia/Kolkata') {
  if (!dateStr) return '';
  try {
    const ms = parseDateInTimezone(dateStr, timezone);
    if (Number.isNaN(ms)) return dateStr;
    return new Intl.DateTimeFormat('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      timeZone: timezone,
    }).format(new Date(ms));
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
    const ms = parseDateInTimezone(dateStr, timezone);
    if (Number.isNaN(ms)) return '';
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'full',
      timeStyle: 'short',
      timeZone: timezone,
    }).format(new Date(ms));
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

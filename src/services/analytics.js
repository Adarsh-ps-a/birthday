let currentSessionId = null;
const memorySessions = {};
let memoryPageViews = [];

function getAnonymousSessionId() {
  if (!currentSessionId) {
    currentSessionId =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  }
  return currentSessionId;
}

export function getDeviceCategory() {
  if (typeof window === 'undefined') return 'desktop';
  const width = window.innerWidth;
  if (width < 768) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}

/**
 * Records in-memory page visits for the active session (no localStorage).
 */
export function trackPageView(pagePath) {
  if (!pagePath || pagePath.startsWith('/admin')) return;
  const sessionId = getAnonymousSessionId();
  const nowIso = new Date().toISOString();
  const existing = memorySessions[sessionId];

  memorySessions[sessionId] = {
    anonymous_session_id: sessionId,
    device_category: getDeviceCategory(),
    first_visit: existing?.first_visit || nowIso,
    last_visit: nowIso,
  };

  memoryPageViews.unshift({
    id: `pv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    session_id: sessionId,
    page_path: pagePath,
    visited_at: nowIso,
  });

  memoryPageViews = memoryPageViews.slice(0, 500);
}

export function getLocalAnalytics() {
  return {
    sessions: Object.values(memorySessions),
    pageViews: memoryPageViews,
  };
}

export function clearLocalAnalytics() {
  Object.keys(memorySessions).forEach((k) => delete memorySessions[k]);
  memoryPageViews = [];
}

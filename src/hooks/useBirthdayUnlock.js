import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchRevealStatus } from '../services/revealService';
import { STORE_UPDATED_EVENT } from '../services/localStore';
import { getCountdownParts, parseDateInTimezone } from '../utils/dateUtils';

export function useBirthdayUnlock({ preview = false, includePayload = false } = {}) {
  const [status, setStatus] = useState({
    loading: true,
    error: null,
    unlocked: false,
    isAdminPreview: false,
    revealEnabled: true,
    timezone: 'Asia/Kolkata',
    targetIso: null,
    payload: null,
  });

  const [countdown, setCountdown] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isComplete: false,
  });

  const recheckTriggeredRef = useRef(false);

  const checkUnlock = useCallback(async () => {
    setStatus((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const res = await fetchRevealStatus({ preview, includePayload });
      setStatus({
        loading: false,
        error: null,
        unlocked: Boolean(res.unlocked),
        isAdminPreview: Boolean(res.isAdminPreview),
        revealEnabled: res.revealEnabled !== false,
        timezone: res.timezone || 'Asia/Kolkata',
        targetIso: res.targetIso || null,
        payload: res.unlocked && includePayload ? res : null,
      });
    } catch (err) {
      setStatus((prev) => ({
        ...prev,
        loading: false,
        error: err.message || 'Unable to verify unlock status.',
      }));
    }
  }, [includePayload, preview]);

  useEffect(() => {
    recheckTriggeredRef.current = false;
    checkUnlock();
    window.addEventListener(STORE_UPDATED_EVENT, checkUnlock);
    return () => window.removeEventListener(STORE_UPDATED_EVENT, checkUnlock);
  }, [checkUnlock]);

  useEffect(() => {
    if (!status.targetIso) return undefined;

    const targetMs = parseDateInTimezone(status.targetIso, status.timezone);
    if (Number.isNaN(targetMs)) return undefined;

    const updateTick = () => {
      const parts = getCountdownParts(targetMs, Date.now());
      setCountdown(parts);

      if (parts.isComplete && !status.unlocked && !recheckTriggeredRef.current) {
        recheckTriggeredRef.current = true;
        checkUnlock();
      }
    };

    updateTick();
    const timer = setInterval(updateTick, 1000);
    return () => clearInterval(timer);
  }, [checkUnlock, status.targetIso, status.timezone, status.unlocked]);

  return {
    ...status,
    countdown,
    refreshUnlock: checkUnlock,
  };
}

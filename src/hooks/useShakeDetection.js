import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Reusable shake detection hook using DeviceMotion API.
 * - Detects real acceleration delta intensity.
 * - Respects configurable sensitivity threshold and cooldown.
 * - Requests iOS 13+ permission strictly after explicit user gesture.
 * - Gracefully falls back on unsupported devices.
 */
export function useShakeDetection({
  threshold = 18,
  cooldownMs = 2000,
  enabled = true,
  onShake,
} = {}) {
  const isMotionSupported =
    typeof window !== 'undefined' && 'DeviceMotionEvent' in window;

  const requiresPermission =
    isMotionSupported &&
    typeof DeviceMotionEvent.requestPermission === 'function';

  const [permissionStatus, setPermissionStatus] = useState(() => {
    if (!isMotionSupported) return 'unsupported';
    if (requiresPermission) return 'prompt';
    return 'granted';
  });

  const [lastIntensity, setLastIntensity] = useState(0);
  const lastTriggerRef = useRef(0);
  const prevAccelRef = useRef({ x: null, y: null, z: null });
  const onShakeRef = useRef(onShake);

  onShakeRef.current = onShake;

  const requestPermission = useCallback(async () => {
    if (!isMotionSupported) {
      setPermissionStatus('unsupported');
      return 'unsupported';
    }
    if (!requiresPermission) {
      setPermissionStatus('granted');
      return 'granted';
    }
    try {
      const result = await DeviceMotionEvent.requestPermission();
      const mapped = result === 'granted' ? 'granted' : 'denied';
      setPermissionStatus(mapped);
      return mapped;
    } catch {
      setPermissionStatus('denied');
      return 'denied';
    }
  }, [isMotionSupported, requiresPermission]);

  useEffect(() => {
    if (!enabled || !isMotionSupported || permissionStatus !== 'granted') {
      return undefined;
    }

    const handleMotion = (event) => {
      const acc = event.accelerationIncludingGravity || event.acceleration;
      if (!acc) return;

      const x = acc.x ?? 0;
      const y = acc.y ?? 0;
      const z = acc.z ?? 0;

      const prev = prevAccelRef.current;
      if (prev.x === null) {
        prevAccelRef.current = { x, y, z };
        return;
      }

      const delta =
        Math.abs(x - prev.x) + Math.abs(y - prev.y) + Math.abs(z - prev.z);

      prevAccelRef.current = { x, y, z };

      if (delta > threshold) {
        const now = Date.now();
        if (now - lastTriggerRef.current >= cooldownMs) {
          lastTriggerRef.current = now;
          setLastIntensity(Math.round(delta));

          if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
            try {
              navigator.vibrate([60, 40, 60]);
            } catch {
              // Ignore vibration denial
            }
          }

          if (typeof onShakeRef.current === 'function') {
            onShakeRef.current(delta);
          }
        }
      }
    };

    window.addEventListener('devicemotion', handleMotion, { passive: true });
    return () => {
      window.removeEventListener('devicemotion', handleMotion);
    };
  }, [cooldownMs, enabled, isMotionSupported, permissionStatus, threshold]);

  return {
    isSupported: isMotionSupported,
    requiresPermission,
    permissionStatus,
    lastIntensity,
    requestPermission,
  };
}

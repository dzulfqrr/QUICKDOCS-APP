import { useEffect, useState, useCallback, useRef } from 'react';
import { StorageService } from './storage';

const TIMEOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes
const WARNING_THRESHOLD_MS = 60 * 1000; // Warning in the last 1 minute

export function useIdleSession(onTimeout: () => void, enabled: boolean = true) {
  const [showWarning, setShowWarning] = useState<boolean>(false);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(15 * 60);
  const lastActivityRef = useRef<number>(Date.now());
  const lastTouchWriteRef = useRef<number>(0);
  const onTimeoutRef = useRef(onTimeout);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    onTimeoutRef.current = onTimeout;
  }, [onTimeout]);

  const resetTimer = useCallback(() => {
    const now = Date.now();
    lastActivityRef.current = now;
    lastTouchWriteRef.current = now;
    setShowWarning(false);
    setSecondsRemaining(15 * 60);
    StorageService.touchSession();
  }, []);

  useEffect(() => {
    if (!enabled) {
      setShowWarning(false);
      setSecondsRemaining(15 * 60);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    const nowInit = Date.now();
    lastActivityRef.current = nowInit;
    lastTouchWriteRef.current = nowInit;
    setShowWarning(false);
    setSecondsRemaining(15 * 60);

    const events = ['mousedown', 'mousemove', 'keydown', 'touchstart', 'scroll', 'click'];

    let throttleTimeout: ReturnType<typeof setTimeout> | null = null;
    const handleActivity = () => {
      if (!throttleTimeout) {
        throttleTimeout = setTimeout(() => {
          const now = Date.now();
          lastActivityRef.current = now;
          setShowWarning(false);
          if (now - lastTouchWriteRef.current >= 5000) {
            lastTouchWriteRef.current = now;
            StorageService.touchSession();
          }
          throttleTimeout = null;
        }, 1000);
      }
    };

    events.forEach((event) => {
      window.addEventListener(event, handleActivity, { passive: true });
    });

    timerRef.current = setInterval(() => {
      const now = Date.now();
      const elapsed = now - lastActivityRef.current;
      const remainingMs = Math.max(0, TIMEOUT_DURATION_MS - elapsed);
      const remainingSec = Math.ceil(remainingMs / 1000);

      setSecondsRemaining(remainingSec);

      if (remainingMs <= WARNING_THRESHOLD_MS && remainingMs > 0) {
        setShowWarning(true);
      } else if (remainingMs <= 0) {
        setShowWarning(false);
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        onTimeoutRef.current();
      } else {
        setShowWarning(false);
      }
    }, 1000);

    return () => {
      events.forEach((event) => {
        window.removeEventListener(event, handleActivity);
      });
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      if (throttleTimeout) {
        clearTimeout(throttleTimeout);
        throttleTimeout = null;
      }
    };
  }, [enabled]);

  const extendSession = useCallback(() => {
    resetTimer();
  }, [resetTimer]);

  return {
    showWarning,
    secondsRemaining,
    extendSession,
    resetTimer,
  };
}

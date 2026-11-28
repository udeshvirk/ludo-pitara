import { useEffect } from 'react';
import { useBlocker } from 'react-router-dom';

// Phone Back button (or browser Back) during a game: hold the navigation and
// let the page ask first, the same as its on-screen back arrow does. Only
// history pops are held, so the page's own navigate() calls go through.
// Needs the data router set up in main.tsx (useBlocker doesn't work without it).
export function useBackGuard(active: boolean, onAttempt: () => void) {
  const blocker = useBlocker(({ historyAction }) => active && historyAction === 'POP');
  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    blocker.reset();
    onAttempt();
  }, [blocker, onAttempt]);
}

// Keep the screen on while a game is in progress, so the phone doesn't dim
// and lock between turns. Browsers drop the lock whenever the page is hidden,
// so it's taken again when the page comes back. Unsupported browsers ignore it.
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || typeof navigator === 'undefined' || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let cancelled = false;

    const request = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const next = await navigator.wakeLock.request('screen');
        if (cancelled) next.release().catch(() => {});
        else lock = next;
      } catch {
        // Denied (battery saver, permissions policy): the game still works.
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible' && (!lock || lock.released)) request();
    };

    request();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibility);
      lock?.release().catch(() => {});
    };
  }, [active]);
}

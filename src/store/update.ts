import { registerSW } from 'virtual:pwa-register';
import { create } from 'zustand';

/**
 * Update checking. The service worker keeps the app working offline. When a
 * new version has been downloaded, `ready` becomes true and a banner offers a
 * reload. We never reload by ourselves, so a scout is never interrupted
 * half way through a form.
 */
export const useUpdateState = create<{ ready: boolean }>(() => ({
  ready: false,
}));

let applyUpdate: ((reload?: boolean) => Promise<void>) | null = null;

export function startUpdateChecks() {
  applyUpdate = registerSW({
    immediate: true,
    onNeedRefresh() {
      useUpdateState.setState({ ready: true });
    },
    onRegisteredSW(_url, registration) {
      if (!registration) return;
      const check = () => {
        if (navigator.onLine) void registration.update().catch(() => {});
      };
      // Look for a new version every minute and whenever the app returns
      // to the screen.
      setInterval(check, 60_000);
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') check();
      });
    },
  });
}

export function reloadWithUpdate() {
  if (applyUpdate) void applyUpdate(true);
  else window.location.reload();
}

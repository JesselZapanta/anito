/**
 * Client-side PWA glue: service-worker registration, update notifications,
 * install prompt capture and online/offline state. All logic is guarded so it
 * is a harmless no-op during SSR, in tests and in browsers without PWA APIs.
 */

export interface PwaState {
  supported: boolean;
  /** A service worker controls this page and the app shell is cached. */
  offlineReady: boolean;
  /** A newer service worker is waiting for the player to accept it. */
  updateReady: boolean;
  /** The browser fired `beforeinstallprompt` — we can show an Install button. */
  canInstall: boolean;
  /** Running as an installed app (standalone window). */
  installed: boolean;
  online: boolean;
}

const INITIAL_PWA: PwaState = {
  supported: false,
  offlineReady: false,
  updateReady: false,
  canInstall: false,
  installed: false,
  online: true,
};

let state: PwaState = INITIAL_PWA;
let initialized = false;
let waitingWorker: ServiceWorker | null = null;
let reloading = false;
const listeners = new Set<() => void>();

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice?: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};
let deferredPrompt: InstallPromptEvent | null = null;

function emit(patch: Partial<PwaState>) {
  state = { ...state, ...patch };
  for (const l of listeners) l();
}

export function subscribePwa(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function getPwaState(): PwaState {
  return state;
}

export function getServerPwaState(): PwaState {
  return INITIAL_PWA;
}

/** Idempotent: called once from the game root after mount. */
export function initPwa(): void {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  const standalone =
    window.matchMedia?.("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
  emit({
    supported: "serviceWorker" in navigator || "onbeforeinstallprompt" in window,
    installed: Boolean(standalone),
    online: navigator.onLine !== false,
  });

  window.addEventListener("online", () => emit({ online: true }));
  window.addEventListener("offline", () => emit({ online: false }));

  window.addEventListener("beforeinstallprompt", (e) => {
    // Stash the event so Settings → App can trigger the native install prompt.
    e.preventDefault();
    deferredPrompt = e as InstallPromptEvent;
    emit({ canInstall: true });
  });
  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    emit({ canInstall: false, installed: true });
  });

  if (!("serviceWorker" in navigator)) return;
  const params = new URLSearchParams(window.location.search);
  const allowSw = process.env.NODE_ENV === "production" || params.get("sw") === "1";
  if (!allowSw) return;

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (reloading) window.location.reload();
  });

  const track = (reg: ServiceWorkerRegistration) => {
    if (reg.waiting) {
      waitingWorker = reg.waiting;
      emit({ updateReady: true, offlineReady: true });
    }
    if (reg.active || navigator.serviceWorker.controller) {
      emit({ offlineReady: true });
    }
    reg.addEventListener("updatefound", () => {
      const installing = reg.installing;
      if (!installing) return;
      installing.addEventListener("statechange", () => {
        if (installing.state === "installed") {
          if (navigator.serviceWorker.controller) {
            waitingWorker = installing;
            emit({ updateReady: true });
          } else {
            emit({ offlineReady: true });
          }
        }
      });
    });
  };

  const register = () => {
    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .then((reg) => {
        track(reg);
        reg.update().catch(() => {});
      })
      .catch(() => {
        /* service workers unavailable (private mode, insecure context...) */
      });
  };
  // The load event may already have fired by the time React hydrates.
  if (document.readyState === "complete") register();
  else window.addEventListener("load", register, { once: true });
}

/** Show the native install prompt. Resolves true if the player accepted. */
export async function promptInstall(): Promise<boolean> {
  const evt = deferredPrompt;
  if (!evt) return false;
  try {
    await evt.prompt();
    const choice = evt.userChoice ? await evt.userChoice : undefined;
    deferredPrompt = null;
    emit({ canInstall: false });
    return (choice?.outcome ?? "accepted") === "accepted";
  } catch {
    return false;
  }
}

/** Activate a waiting service worker; the page reloads once it takes over. */
export function applyUpdate(): void {
  if (waitingWorker) {
    reloading = true;
    waitingWorker.postMessage({ type: "SKIP_WAITING" });
  } else if (typeof window !== "undefined") {
    window.location.reload();
  }
}

/** Ask the service worker to re-run the full asset warm-up (Settings → App). */
export function warmOfflineCache(): void {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
  navigator.serviceWorker.ready
    .then((reg) => {
      reg.active?.postMessage({ type: "WARM_CACHE" });
    })
    .catch(() => {});
}

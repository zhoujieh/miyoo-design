import {
  DEFAULT_LOCALE,
  LOCALE_STORAGE_KEY,
  resolveLocale,
  type SiteLocale,
} from './locale';

let currentLocale: SiteLocale = DEFAULT_LOCALE;
let initialized = false;
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

/** The identical server/hydration snapshot preserves the site's static shell. */
export function getServerLocale(): SiteLocale {
  return DEFAULT_LOCALE;
}

export function getBrowserLocale(): SiteLocale {
  if (!initialized && typeof window !== 'undefined') {
    initialized = true;
    try {
      currentLocale = resolveLocale(
        window.localStorage.getItem(LOCALE_STORAGE_KEY),
      );
    } catch {
      // Storage can be unavailable in privacy mode or an embedded preview.
      currentLocale = DEFAULT_LOCALE;
    }
  }
  return currentLocale;
}

export function setBrowserLocale(locale: SiteLocale) {
  currentLocale = resolveLocale(locale);
  initialized = true;
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, currentLocale);
  } catch {
    // Keep the choice for this page even when it cannot be persisted.
  }
  notify();
}

function onStorage(event: StorageEvent) {
  if (event.key !== LOCALE_STORAGE_KEY && event.key !== null) return;
  currentLocale = resolveLocale(event.newValue);
  initialized = true;
  notify();
}

export function subscribeToLocale(listener: () => void): () => void {
  if (listeners.size === 0) window.addEventListener('storage', onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener('storage', onStorage);
  };
}

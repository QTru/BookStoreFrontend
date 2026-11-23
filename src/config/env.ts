// Backend origin. Override with VITE_API_BASE_URL in .env.local (e.g. for a deployed API).
export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080';

/** RTK Query: seconds a result stays cached after the last component using it unmounts. */
export const CACHE_LIFETIME_SEC = 300;

/** Filter options (categories, publishers, authors) rarely change, so keep them longer. */
export const FILTERS_CACHE_SEC = 3600;

/** How often the catalogue refreshes itself while the tab is visible. */
export const CATALOGUE_POLL_MS = 60_000;

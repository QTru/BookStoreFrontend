// Backend origin. Override with VITE_API_BASE_URL in .env.local (e.g. for a deployed API).
export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080';

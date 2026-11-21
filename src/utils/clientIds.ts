/**
 * Ids that tell the backend which browser and tab a request or tracked event came from (headers X-Anonymous-Id and
 * X-Session-Id). The anonymous id lives in localStorage and links a guest's activity to the account after sign-in;
 * the session id lives in sessionStorage (one per tab). When storage is blocked, the ids last as long as the page.
 */
const ANONYMOUS_KEY = 'bookstore.anonymousId';
const SESSION_KEY = 'bookstore.sessionId';

const inMemory: Record<string, string> = {};

export function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  // Pages served over plain http (not localhost) have no crypto.randomUUID.
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function stored(storage: () => Storage, key: string): string {
  try {
    const existing = storage().getItem(key);
    if (existing) return existing;
    const id = newId();
    storage().setItem(key, id);
    return id;
  } catch {
    return (inMemory[key] ??= newId());
  }
}

export const getAnonymousId = () => stored(() => localStorage, ANONYMOUS_KEY);
export const getSessionId = () => stored(() => sessionStorage, SESSION_KEY);

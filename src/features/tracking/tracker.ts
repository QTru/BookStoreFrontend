import { API_BASE_URL } from '@/config/env';
import type { NewTrackedEvent, TrackedEvent } from '@/types/tracking.types';
import { getAnonymousId, getSessionId, newId } from '@/utils/clientIds';

/**
 * Collects behaviour events and sends them to the backend in batches (POST /api/events). Events wait up to FLUSH_MS,
 * and are sent at once when the tab is hidden or closed (fetch with keepalive survives the page; unlike
 * navigator.sendBeacon it can carry the id headers and the token). Tracking never affects the page: a failed send
 * is retried once and then dropped, and nothing throws.
 */
const FLUSH_MS = 5000;
const MAX_BATCH = 50; // the backend keeps no more than this per request
const MAX_QUEUE = 500;

/** Who is signed in, supplied by the store (this module must not import it). Admins are not tracked. */
export interface TrackerSession {
  token: string | null;
  isAdmin: boolean;
}

let readSession: () => TrackerSession = () => ({ token: null, isAdmin: false });
let queue: TrackedEvent[] = [];
let timer: number | undefined;

export function configureTracker(session: () => TrackerSession) {
  readSession = session;
}

export function track(event: NewTrackedEvent) {
  if (readSession().isAdmin) return;
  queue.push({ eventId: newId(), ...event });
  if (queue.length > MAX_QUEUE) queue = queue.slice(-MAX_QUEUE);
  if (queue.length >= MAX_BATCH) flush();
  else if (timer === undefined) timer = window.setTimeout(flush, FLUSH_MS);
}

/** Sends everything waiting, in batches. Called by the timer and when the page is hidden. */
export function flush() {
  window.clearTimeout(timer);
  timer = undefined;
  while (queue.length > 0) void send(queue.splice(0, MAX_BATCH), true);
}

async function send(batch: TrackedEvent[], retry: boolean) {
  const { token } = readSession();
  try {
    const response = await fetch(`${API_BASE_URL}/api/events`, {
      method: 'POST',
      keepalive: true,
      headers: {
        'Content-Type': 'application/json',
        'X-Anonymous-Id': getAnonymousId(),
        'X-Session-Id': getSessionId(),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ events: batch }),
    });
    // An expired token is refused: the events still count, as a guest's.
    if (response.status === 401 && token && retry) await sendAsGuest(batch);
  } catch {
    // Offline or the server is down: put the batch back once, behind anything newer.
    if (retry) queue = [...batch, ...queue].slice(-MAX_QUEUE);
  }
}

async function sendAsGuest(batch: TrackedEvent[]) {
  try {
    await fetch(`${API_BASE_URL}/api/events`, {
      method: 'POST',
      keepalive: true,
      headers: {
        'Content-Type': 'application/json',
        'X-Anonymous-Id': getAnonymousId(),
        'X-Session-Id': getSessionId(),
      },
      body: JSON.stringify({ events: batch }),
    });
  } catch {
    // dropped
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush();
  });
  window.addEventListener('pagehide', flush);
}

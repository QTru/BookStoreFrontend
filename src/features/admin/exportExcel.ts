import axios from 'axios';
import api, { toApiError, type QueryValue } from '@/services/api';

/** "attachment; filename=orders-2026-11-25.xlsx" (or filename*=UTF-8''…) -> the file name. */
function fileNameOf(disposition: string | undefined, fallback: string): string {
  if (!disposition) return fallback;
  const star = /filename\*=(?:UTF-8'')?([^;]+)/i.exec(disposition);
  if (star) {
    try {
      return decodeURIComponent(star[1].trim().replace(/^"|"$/g, ''));
    } catch {
      /* fall through to the plain form */
    }
  }
  const plain = /filename="?([^";]+)"?/i.exec(disposition);
  return plain ? plain[1].trim() : fallback;
}

/** An error body is JSON, but a blob request hands it back as a Blob: read the message out of it. */
async function errorOf(error: unknown) {
  if (axios.isAxiosError(error) && error.response?.data instanceof Blob) {
    try {
      const problem = JSON.parse(await error.response.data.text());
      return toApiError(Object.assign(error, { response: { ...error.response, data: problem } }));
    } catch {
      /* not JSON: use the generic message */
    }
  }
  return toApiError(error);
}

/**
 * Downloads an Excel export of an admin screen with the signed-in admin's token, passing the screen's own
 * filters so the file holds what the list shows. Throws an ApiError (status 0 = server unreachable).
 */
export async function downloadExcel(
  token: string | null,
  url: string,
  params: Record<string, QueryValue>,
  fallbackName: string,
): Promise<void> {
  try {
    const response = await api.get<Blob>(url, {
      params,
      responseType: 'blob',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    const link = document.createElement('a');
    const href = URL.createObjectURL(response.data);
    link.href = href;
    link.download = fileNameOf(response.headers['content-disposition'] as string | undefined, fallbackName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    // The download has started by the next tick; keep the URL alive a little for slow browsers.
    setTimeout(() => URL.revokeObjectURL(href), 10_000);
  } catch (error) {
    throw await errorOf(error);
  }
}

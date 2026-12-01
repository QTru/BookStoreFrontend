import axios from 'axios';
import api, { ApiError, toApiError } from '@/services/api';

// Digital book files are not JSON and a browser cannot send the Bearer token when it opens a link, so
// they are fetched with axios as a blob (token in the header) and then shown or saved from memory.

export const libraryContentPath = (variantId: number) => `/api/accounts/me/library/${variantId}/content`;
export const libraryDownloadPath = (variantId: number) => `/api/accounts/me/library/${variantId}/download`;
export const samplePath = (variantId: number) => `/api/catalogue/variants/${variantId}/sample`;

/** The file at this API path; the token is left out for the public sample. */
export async function fetchFile(path: string, token: string | null): Promise<Blob> {
  try {
    const response = await api.get<Blob>(path, {
      responseType: 'blob',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data;
  } catch (error) {
    // An error body is JSON, but arrives as a blob here: read the message out of it.
    if (axios.isAxiosError(error) && error.response?.data instanceof Blob) {
      try {
        const problem = JSON.parse(await error.response.data.text()) as { detail?: string; parameter?: string };
        throw new ApiError(
          problem.detail ?? `Request failed (${error.response.status})`,
          error.response.status,
          problem.parameter,
        );
      } catch (parsed) {
        if (parsed instanceof ApiError) throw parsed;
      }
    }
    throw toApiError(error);
  }
}

/** Saves a blob as a file, as the browser does for a download link. */
export function saveBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Give the browser a moment to start reading it.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** "Title.pdf": the name the file is saved under. */
export const downloadFileName = (title: string, format: string) =>
  `${title.replace(/[\\/:*?"<>|]/g, ' ').trim()}.${format.toLowerCase()}`;

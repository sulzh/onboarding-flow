import { z } from 'zod';
// Lib
import { ApiError } from './errors';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const REQUEST_TIMEOUT_MS = 15_000;

const apiErrorSchema = z.object({
  message: z.string(),
});

function getApiUrl(path: string): string {
  if (!API_BASE_URL) {
    throw new Error('API base URL is not configured');
  }

  return `${API_BASE_URL.replace(/\/+$/, '')}${path}`;
}

async function createApiError(response: Response): Promise<ApiError> {
  const body: unknown = await response.json().catch(() => null);
  const result = apiErrorSchema.safeParse(body);

  return new ApiError(
    result.success ? result.data.message : 'Something went wrong. Please try again.',
    response.status,
  );
}

export async function apiRequest<T>(
  path: string,
  parseResponse: (response: Response) => T | Promise<T>,
  options?: RequestInit,
): Promise<T> {
  const timeoutController = new AbortController();

  const timeoutId = setTimeout(() => {
    timeoutController.abort(new DOMException('Request timed out', 'TimeoutError'));
  }, REQUEST_TIMEOUT_MS);

  const signal = options?.signal
    ? AbortSignal.any([options.signal, timeoutController.signal])
    : timeoutController.signal;

  try {
    const response = await fetch(getApiUrl(path), {
      ...options,
      signal,
    });

    if (!response.ok) {
      throw await createApiError(response);
    }

    return await parseResponse(response);
  } finally {
    clearTimeout(timeoutId);
  }
}

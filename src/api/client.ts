import { z } from 'zod';
// Lib
import { ApiError } from './errors';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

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

export async function apiRequest(path: string, options?: RequestInit): Promise<Response> {
  const response = await fetch(getApiUrl(path), options);

  if (!response.ok) {
    throw await createApiError(response);
  }

  return response;
}

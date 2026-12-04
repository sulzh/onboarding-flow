import { apiRequest } from '../client';
// Schemas
import { corporationResponseSchema } from './onboarding.schemas';
// Types
import type { CorporationValidationResponse, ProfileDetailsRequest } from './onboarding.types';

export async function validateCorporationNumber(
  number: string,
  signal?: AbortSignal,
): Promise<CorporationValidationResponse> {
  return apiRequest(
    `/corporation-number/${encodeURIComponent(number)}`,
    async (response) => {
      const body: unknown = await response.json();
      const result = corporationResponseSchema.parse(body);

      if (result.valid && result.corporationNumber !== number) {
        throw new Error('Corporation validation response does not match the requested number');
      }

      return result;
    },
    { signal },
  );
}

export async function submitProfileDetails(
  values: ProfileDetailsRequest,
  signal?: AbortSignal,
): Promise<void> {
  await apiRequest('/profile-details', () => undefined, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(values),
    signal,
  });
}

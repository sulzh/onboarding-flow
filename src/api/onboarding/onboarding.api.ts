import { apiRequest } from '../client';
// Schemas
import { corporationResponseSchema } from './onboarding.schemas';
// Types
import type { CorporationValidationResponse, ProfileDetailsRequest } from './onboarding.types';

export async function validateCorporationNumber(
  number: string,
  signal?: AbortSignal,
): Promise<CorporationValidationResponse> {
  const response = await apiRequest(`/corporation-number/${encodeURIComponent(number)}`, {
    signal,
  });

  const body: unknown = await response.json();

  return corporationResponseSchema.parse(body);
}

export async function submitProfileDetails(
  values: ProfileDetailsRequest,
  signal?: AbortSignal,
): Promise<void> {
  await apiRequest('/profile-details', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(values),
    signal,
  });
}

import type { z } from 'zod';

import type { corporationResponseSchema } from './onboarding.schemas';

export type CorporationValidationResponse = z.infer<typeof corporationResponseSchema>;

export type ProfileDetailsRequest = {
  firstName: string;
  lastName: string;
  phone: string;
  corporationNumber: string;
};

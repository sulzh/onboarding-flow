import { z } from 'zod';

export const corporationResponseSchema = z.discriminatedUnion('valid', [
  z.object({
    valid: z.literal(true),
    corporationNumber: z.string(),
  }),
  z.object({
    valid: z.literal(false),
    message: z.string(),
  }),
]);

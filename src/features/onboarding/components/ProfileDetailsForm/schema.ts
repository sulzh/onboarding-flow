import { parsePhoneNumberFromString } from 'libphonenumber-js/max';
import { z } from 'zod';

const phoneSchema = z
  .string()
  .min(1, 'Phone number is required')
  .regex(/^\+1\d{10}$/, 'Enter a phone number in +1XXXXXXXXXX format')
  .refine((value) => {
    const phone = parsePhoneNumberFromString(value);

    return phone?.country === 'CA' && phone.isValid();
  }, 'Enter a valid Canadian phone number');

export const profileDetailsSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, 'First name is required')
    .max(50, 'First name must not exceed 50 characters'),

  lastName: z
    .string()
    .trim()
    .min(1, 'Last name is required')
    .max(50, 'Last name must not exceed 50 characters'),

  phone: phoneSchema,

  corporationNumber: z
    .string()
    .min(1, 'Corporation number is required')
    .regex(/^\d{9}$/, 'Corporation number must contain 9 digits'),
});

export type ProfileDetailsFormValues = z.infer<typeof profileDetailsSchema>;

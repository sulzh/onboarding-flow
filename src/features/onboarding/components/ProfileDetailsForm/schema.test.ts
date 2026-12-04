import { describe, expect, it } from 'vitest';
// Fixtures
import { validProfileDetails } from '@/test/fixtures/profileDetails';
// Schema
import { profileDetailsSchema } from './schema';

describe('profileDetailsSchema', () => {
  it('accepts valid profile details', () => {
    const result = profileDetailsSchema.safeParse(validProfileDetails);

    expect(result.success).toBe(true);
  });

  describe('required fields', () => {
    it.each(['firstName', 'lastName', 'phone', 'corporationNumber'] as const)(
      'rejects an empty %s',
      (field) => {
        const result = profileDetailsSchema.safeParse({
          ...validProfileDetails,
          [field]: '',
        });

        expect(result.success).toBe(false);

        if (!result.success) {
          expect(result.error.issues).toEqual(
            expect.arrayContaining([
              expect.objectContaining({
                path: [field],
              }),
            ]),
          );
        }
      },
    );
  });

  describe('name validation', () => {
    it.each(['firstName', 'lastName'] as const)(
      'accepts a %s with exactly 50 characters',
      (field) => {
        const result = profileDetailsSchema.safeParse({
          ...validProfileDetails,
          [field]: 'a'.repeat(50),
        });

        expect(result.success).toBe(true);
      },
    );

    it.each(['firstName', 'lastName'] as const)(
      'rejects a %s longer than 50 characters',
      (field) => {
        const result = profileDetailsSchema.safeParse({
          ...validProfileDetails,
          [field]: 'a'.repeat(51),
        });

        expect(result.success).toBe(false);
      },
    );

    it.each(['firstName', 'lastName'] as const)('rejects a whitespace-only %s', (field) => {
      const result = profileDetailsSchema.safeParse({
        ...validProfileDetails,
        [field]: '   ',
      });

      expect(result.success).toBe(false);
    });

    it('trims leading and trailing whitespace from names', () => {
      const result = profileDetailsSchema.parse({
        ...validProfileDetails,
        firstName: '  John  ',
        lastName: '  Smith  ',
      });

      expect(result.firstName).toBe('John');
      expect(result.lastName).toBe('Smith');
    });
  });

  describe('phone validation', () => {
    it('accepts a valid Canadian phone number', () => {
      const result = profileDetailsSchema.safeParse({
        ...validProfileDetails,
        phone: '+13062776103',
      });

      expect(result.success).toBe(true);
    });

    it.each([
      ['missing country code', '3062776103'],
      ['US phone number', '+12025550123'],
      ['international phone number', '+442079460958'],
      ['spaces', '+1 306 277 6103'],
      ['hyphens', '+1-306-277-6103'],
      ['parentheses', '+1(306)2776103'],
      ['letters', '+1306277ABCD'],
      ['too short', '+1306277610'],
      ['too long', '+130627761033'],
      ['invalid Canadian number', '+13060000000'],
    ])('rejects a phone number with %s', (_, phone) => {
      const result = profileDetailsSchema.safeParse({
        ...validProfileDetails,
        phone,
      });

      expect(result.success).toBe(false);
    });
  });

  describe('corporation number validation', () => {
    it('accepts a nine-digit corporation number', () => {
      const result = profileDetailsSchema.safeParse({
        ...validProfileDetails,
        corporationNumber: '123456789',
      });

      expect(result.success).toBe(true);
    });

    it.each(['12345678', '1234567890', '12345678A', '1234-5678', '1234 5678'])(
      'rejects an invalid corporation number: %s',
      (corporationNumber) => {
        const result = profileDetailsSchema.safeParse({
          ...validProfileDetails,
          corporationNumber,
        });

        expect(result.success).toBe(false);
      },
    );
  });
});

import type { ProfileDetailsRequest } from '@/api/onboarding';

export const validProfileDetails: ProfileDetailsRequest = {
  firstName: 'John',
  lastName: 'Smith',
  phone: '+13062776103',
  corporationNumber: '123456789',
};

export const invalidCorporationNumber = '000000000';

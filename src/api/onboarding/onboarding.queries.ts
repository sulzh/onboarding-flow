import { queryOptions } from '@tanstack/react-query';
// API
import { validateCorporationNumber } from './onboarding.api';

export function corporationValidationOptions(number: string) {
  return queryOptions({
    queryKey: ['onboarding', 'corporation-number', number],
    queryFn: ({ signal }) => validateCorporationNumber(number, signal),
    staleTime: 0,
    retry: false,
  });
}

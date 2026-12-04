import { useMutation } from '@tanstack/react-query';
// API
import { submitProfileDetails, type ProfileDetailsRequest } from '@/api/onboarding';

export function useSubmitProfileDetails() {
  return useMutation({
    mutationFn: (values: ProfileDetailsRequest) => submitProfileDetails(values),
  });
}

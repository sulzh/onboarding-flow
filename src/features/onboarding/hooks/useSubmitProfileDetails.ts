import { useMutation } from '@tanstack/react-query';
// API
import { submitProfileDetails, type ProfileDetailsRequest } from '@/api/onboarding';

type SubmitProfileDetailsVariables = {
  values: ProfileDetailsRequest;
  signal: AbortSignal;
};

export function useSubmitProfileDetails() {
  return useMutation({
    mutationFn: ({ values, signal }: SubmitProfileDetailsVariables) =>
      submitProfileDetails(values, signal),
  });
}

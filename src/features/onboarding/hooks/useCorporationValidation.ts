import { useCallback, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
// API
import { corporationValidationOptions } from '@/api/onboarding';

type ValidationResult =
  | { status: 'valid' }
  | { status: 'invalid'; message: string }
  | { status: 'error'; message: string }
  | { status: 'cancelled' };

type ActiveValidation = {
  number: string;
  promise: Promise<ValidationResult>;
};

export function useCorporationValidation() {
  const queryClient = useQueryClient();

  const [isValidating, setIsValidating] = useState(false);

  const requestIdRef = useRef(0);
  const activeValidationRef = useRef<ActiveValidation | null>(null);

  const cancelRequest = useCallback(() => {
    requestIdRef.current += 1;

    const activeValidation = activeValidationRef.current;

    activeValidationRef.current = null;

    if (activeValidation) {
      void queryClient.cancelQueries({
        queryKey: corporationValidationOptions(activeValidation.number).queryKey,
        exact: true,
      });
    }
  }, [queryClient]);

  const cancelValidation = useCallback(() => {
    cancelRequest();
    setIsValidating(false);
  }, [cancelRequest]);

  useEffect(() => {
    return cancelRequest;
  }, [cancelRequest]);

  const validate = (number: string): Promise<ValidationResult> => {
    const activeValidation = activeValidationRef.current;

    // Reuse an ongoing validation for the same number.
    if (activeValidation?.number === number) {
      return activeValidation.promise;
    }

    cancelRequest();

    const requestId = ++requestIdRef.current;

    setIsValidating(true);

    const promise = (async (): Promise<ValidationResult> => {
      try {
        const response = await queryClient.fetchQuery(corporationValidationOptions(number));

        if (requestId !== requestIdRef.current) {
          return { status: 'cancelled' };
        }

        if (!response.valid) {
          return {
            status: 'invalid',
            message: response.message,
          };
        }

        return { status: 'valid' };
      } catch {
        if (requestId !== requestIdRef.current) {
          return { status: 'cancelled' };
        }

        return {
          status: 'error',
          message: 'Unable to validate corporation number. Please try again.',
        };
      } finally {
        if (requestId === requestIdRef.current) {
          activeValidationRef.current = null;
          setIsValidating(false);
        }
      }
    })();

    activeValidationRef.current = {
      number,
      promise,
    };

    return promise;
  };

  return {
    validate,
    cancelValidation,
    isValidating,
  };
}

import { useCallback, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import { corporationValidationOptions } from '@/api/onboarding';

type ValidationResult =
  | { status: 'valid' }
  | { status: 'invalid'; message: string }
  | { status: 'error'; message: string }
  | { status: 'cancelled' };

export function useCorporationValidation() {
  const queryClient = useQueryClient();

  const [isValidating, setIsValidating] = useState(false);

  const requestIdRef = useRef(0);
  const activeNumberRef = useRef<string | null>(null);

  const cancelRequest = useCallback(() => {
    requestIdRef.current += 1;

    const activeNumber = activeNumberRef.current;
    activeNumberRef.current = null;

    if (activeNumber !== null) {
      void queryClient.cancelQueries({
        queryKey: corporationValidationOptions(activeNumber).queryKey,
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

  const validate = async (number: string): Promise<ValidationResult> => {
    if (activeNumberRef.current !== number) {
      cancelRequest();
    }

    const requestId = ++requestIdRef.current;

    activeNumberRef.current = number;
    setIsValidating(true);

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
        activeNumberRef.current = null;
        setIsValidating(false);
      }
    }
  };

  return {
    validate,
    cancelValidation,
    isValidating,
  };
}

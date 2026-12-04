import { useEffect, useRef, type FormEvent } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
// Components
import { Button } from '@/components/Button';
import { FormField } from '@/components/FormField';
import { TextInput } from '@/components/TextInput';
// Utils
import { useCorporationValidation } from '../../hooks/useCorporationValidation';
import { useSubmitProfileDetails } from '../../hooks/useSubmitProfileDetails';
import { ApiError } from '@/api/errors';
import { profileDetailsSchema, type ProfileDetailsFormValues } from './schema';
import type { ProfileDetailsRequest } from '@/api/onboarding';
// Styles
import styles from './ProfileDetailsForm.module.scss';

type ProfileDetailsFormProps = {
  onSuccess: (values: ProfileDetailsRequest) => void;
};

export function ProfileDetailsForm({ onSuccess }: ProfileDetailsFormProps) {
  const {
    register,
    handleSubmit,
    trigger,
    getValues,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<ProfileDetailsFormValues>({
    resolver: zodResolver(profileDetailsSchema),
    mode: 'onBlur',
    reValidateMode: 'onBlur',
    defaultValues: {
      firstName: '',
      lastName: '',
      phone: '',
      corporationNumber: '',
    },
  });

  const submissionLockRef = useRef(false);
  const isMountedRef = useRef(true);
  const submissionControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      submissionControllerRef.current?.abort();
    };
  }, []);

  const {
    validate: validateCorporation,
    cancelValidation,
    isValidating,
  } = useCorporationValidation();

  const { mutateAsync: submitProfile } = useSubmitProfileDetails();

  const validateCorporationField = async (number: string): Promise<boolean> => {
    if (!isMountedRef.current) {
      return false;
    }

    const result = await validateCorporation(number);

    if (
      !isMountedRef.current ||
      result.status === 'cancelled' ||
      getValues('corporationNumber') !== number
    ) {
      return false;
    }

    if (result.status === 'valid') {
      clearErrors('corporationNumber');
      return true;
    }

    setError('corporationNumber', {
      type: result.status === 'invalid' ? 'server' : 'network',
      message: result.message,
    });

    return false;
  };

  const firstNameField = register('firstName');
  const lastNameField = register('lastName');
  const phoneField = register('phone');
  const corporationField = register('corporationNumber');

  const handleCorporationBlur = async (event: React.FocusEvent<HTMLInputElement>) => {
    const number = event.currentTarget.value;

    await corporationField.onBlur(event);

    if (!isMountedRef.current) {
      return;
    }

    const isValid = await trigger('corporationNumber');

    if (!isMountedRef.current || !isValid || getValues('corporationNumber') !== number) {
      return;
    }

    await validateCorporationField(number);
  };

  const handleCorporationChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    cancelValidation();
    clearErrors('corporationNumber');

    void corporationField.onChange(event);
  };

  const onSubmit = async (values: ProfileDetailsFormValues, signal: AbortSignal): Promise<void> => {
    if (!isMountedRef.current || signal.aborted) {
      return;
    }

    clearErrors('root');

    const isCorporationValid = await validateCorporationField(values.corporationNumber);

    if (!isCorporationValid || !isMountedRef.current || signal.aborted) {
      return;
    }

    try {
      await submitProfile({ values, signal });
    } catch (error) {
      if (!isMountedRef.current || signal.aborted) {
        return;
      }

      setError('root.server', {
        type: 'server',
        message:
          error instanceof ApiError
            ? error.message
            : 'Unable to submit your details. Please try again.',
      });

      return;
    }

    if (!isMountedRef.current || signal.aborted) {
      return;
    }

    onSuccess(values);
  };

  const handleFormSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();

    if (!isMountedRef.current || submissionLockRef.current) {
      return;
    }

    submissionLockRef.current = true;

    const controller = new AbortController();
    submissionControllerRef.current = controller;

    try {
      await handleSubmit((values) => onSubmit(values, controller.signal))(event);
    } finally {
      submissionControllerRef.current = null;
      submissionLockRef.current = false;
    }
  };

  return (
    <form className={styles.form} onSubmit={handleFormSubmit} noValidate>
      <div className={styles.nameFields}>
        <fieldset className={styles.fields} disabled={isSubmitting}>
          <FormField label="First name" error={errors.firstName?.message}>
            {(fieldProps) => (
              <TextInput {...firstNameField} {...fieldProps} autoComplete="given-name" required />
            )}
          </FormField>
        </fieldset>
        <fieldset className={styles.fields} disabled={isSubmitting}>
          <FormField label="Last name" error={errors.lastName?.message}>
            {(fieldProps) => (
              <TextInput {...lastNameField} {...fieldProps} autoComplete="family-name" required />
            )}
          </FormField>
        </fieldset>
      </div>
      <fieldset className={styles.fields} disabled={isSubmitting}>
        <FormField label="Phone number" error={errors.phone?.message}>
          {(fieldProps) => (
            <TextInput
              {...phoneField}
              {...fieldProps}
              type="tel"
              autoComplete="tel"
              placeholder="+1"
              required
            />
          )}
        </FormField>
      </fieldset>
      <fieldset className={styles.fields} disabled={isSubmitting}>
        <FormField label="Corporation number" error={errors.corporationNumber?.message}>
          {(fieldProps) => (
            <TextInput
              {...corporationField}
              {...fieldProps}
              onBlur={handleCorporationBlur}
              onChange={handleCorporationChange}
              inputMode="numeric"
              autoComplete="off"
              aria-busy={isValidating}
              required
            />
          )}
        </FormField>
      </fieldset>
      {isValidating && (
        <span className={styles.validationStatus} role="status">
          Validating corporation number...
        </span>
      )}
      {errors.root?.server?.message && (
        <p className={styles.formError} role="alert">
          {errors.root.server.message}
        </p>
      )}
      <Button type="submit" className={styles.submitButton} isLoading={isSubmitting}>
        Submit
        <span aria-hidden="true">→</span>
      </Button>
    </form>
  );
}

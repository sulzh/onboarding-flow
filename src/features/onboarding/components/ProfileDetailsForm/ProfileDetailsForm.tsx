import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type SubmitHandler } from 'react-hook-form';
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

  const {
    validate: validateCorporation,
    cancelValidation,
    isValidating,
  } = useCorporationValidation();

  const { mutateAsync: submitProfile } = useSubmitProfileDetails();

  const validateCorporationField = async (number: string): Promise<boolean> => {
    const result = await validateCorporation(number);

    if (result.status === 'cancelled' || getValues('corporationNumber') !== number) {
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

  const corporationField = register('corporationNumber');

  const handleCorporationBlur = async (event: React.FocusEvent<HTMLInputElement>) => {
    const number = event.currentTarget.value;

    await corporationField.onBlur(event);

    const isValid = await trigger('corporationNumber');

    if (!isValid || getValues('corporationNumber') !== number) {
      return;
    }

    await validateCorporationField(number);
  };

  const handleCorporationChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    cancelValidation();
    clearErrors('corporationNumber');

    void corporationField.onChange(event);
  };

  const onSubmit: SubmitHandler<ProfileDetailsFormValues> = async (values) => {
    clearErrors('root');

    const isCorporationValid = await validateCorporationField(values.corporationNumber);

    if (!isCorporationValid) {
      return;
    }

    try {
      await submitProfile(values);
    } catch (error) {
      setError('root.server', {
        type: 'server',
        message:
          error instanceof ApiError
            ? error.message
            : 'Unable to submit your details. Please try again.',
      });

      return;
    }

    onSuccess(values);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className={styles.nameFields}>
        <fieldset className={styles.fields} disabled={isSubmitting}>
          <FormField label="First name" error={errors.firstName?.message}>
            {(fieldProps) => (
              <TextInput
                {...register('firstName')}
                {...fieldProps}
                autoComplete="given-name"
                required
              />
            )}
          </FormField>
        </fieldset>
        <fieldset className={styles.fields} disabled={isSubmitting}>
          <FormField label="Last name" error={errors.lastName?.message}>
            {(fieldProps) => (
              <TextInput
                {...register('lastName')}
                {...fieldProps}
                autoComplete="family-name"
                required
              />
            )}
          </FormField>
        </fieldset>
      </div>
      <fieldset className={styles.fields} disabled={isSubmitting}>
        <FormField label="Phone number" error={errors.phone?.message}>
          {(fieldProps) => (
            <TextInput
              {...register('phone')}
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

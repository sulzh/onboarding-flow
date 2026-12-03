import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type SubmitHandler } from 'react-hook-form';
// Components
import { Button } from '@/components/Button';
import { FormField } from '@/components/FormField';
import { TextInput } from '@/components/TextInput';
// Utils
import {
  onboardingSchema,
  type ProfileDetailsFromValues,
} from './schema';
// Styles
import styles from './ProfileDetailsForm.module.scss';

export function ProfileDetailsForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileDetailsFromValues>({
    resolver: zodResolver(onboardingSchema),
    mode: 'onBlur',
    reValidateMode: 'onBlur',
    defaultValues: {
      firstName: '',
      lastName: '',
      phone: '',
      corporationNumber: '',
    },
  });

  const onSubmit: SubmitHandler<ProfileDetailsFromValues> = (values) => {
    console.log(values);
  };

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <div className={styles.nameFields}>
        <FormField
          label="First name"
          error={errors.firstName?.message}
        >
          {(fieldProps) => (
            <TextInput
              {...register('firstName')}
              {...fieldProps}
              autoComplete="given-name"
              required
            />
          )}
        </FormField>

        <FormField
          label="Last name"
          error={errors.lastName?.message}
        >
          {(fieldProps) => (
            <TextInput
              {...register('lastName')}
              {...fieldProps}
              autoComplete="family-name"
              required
            />
          )}
        </FormField>
      </div>

      <FormField
        label="Phone number"
        error={errors.phone?.message}
      >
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

      <FormField
        label="Corporation number"
        error={errors.corporationNumber?.message}
      >
        {(fieldProps) => (
          <TextInput
            {...register('corporationNumber')}
            {...fieldProps}
            inputMode="numeric"
            required
          />
        )}
      </FormField>

      <Button
        className={styles.submitButton}
        type="submit"
        isLoading={isSubmitting}
      >
        Submit
        <span aria-hidden="true">→</span>
      </Button>
    </form>
  );
}
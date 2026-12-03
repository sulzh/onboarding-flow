import { useId, type ReactNode } from 'react';

// Styles
import styles from './FormField.module.scss';

type FieldControlProps = {
  id: string;
  'aria-invalid': boolean;
  'aria-describedby'?: string;
};

type FormFieldProps = {
  label: string;
  error?: string;
  children: (props: FieldControlProps) => ReactNode;
};

export function FormField(props: FormFieldProps) {
  const { label, error, children } = props;
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {children({
        id,
        'aria-invalid': Boolean(error),
        'aria-describedby': error ? errorId : undefined,
      })}
      {error && (
        <span id={errorId} className={styles.error} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

import type { ComponentPropsWithRef } from 'react';

// Styles
import styles from './TextInput.module.scss';

type TextInputProps = ComponentPropsWithRef<'input'>;

export function TextInput(props: TextInputProps) {
  const { className, type = 'text', ...rest } = props;
  return (
    <input {...rest} type={type} className={[styles.input, className].filter(Boolean).join(' ')} />
  );
}

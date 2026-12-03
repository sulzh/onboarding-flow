import type { ComponentPropsWithRef } from 'react';

// Styles
import styles from './Button.module.scss';

type ButtonProps = ComponentPropsWithRef<'button'> & {
  isLoading?: boolean;
};

export function Button(props: ButtonProps) {
  const { children, className, type = 'button', disabled, isLoading = false, ...rest } = props;

  return (
    <button
      {...rest}
      type={type}
      className={[styles.button, className].filter(Boolean).join(' ')}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
    >
      {isLoading ? 'Loading...' : children}
    </button>
  );
}

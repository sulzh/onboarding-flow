import { useEffect, useRef } from 'react';
// Types
import type { ProfileDetailsRequest } from '@/api/onboarding';
// Styles
import styles from './ProfileDetailsSuccess.module.scss';

type ProfileDetailsSuccessProps = {
  details: ProfileDetailsRequest;
};

export function ProfileDetailsSuccess({ details }: ProfileDetailsSuccessProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  return (
    <div className={styles.success}>
      <div className={styles.header}>
        <div className={styles.icon} aria-hidden="true">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m5 12 4 4L19 6" />
          </svg>
        </div>

        <h1 ref={titleRef} id="onboarding-title" className={styles.title} tabIndex={-1}>
          Profile details submitted
        </h1>

        <p className={styles.description}>
          Your personal and business details have been successfully submitted.
        </p>
      </div>

      <div className={styles.summary}>
        <h2 className={styles.summaryTitle}>Submitted details</h2>

        <dl className={styles.details}>
          <div className={styles.detail}>
            <dt>First name</dt>
            <dd>{details.firstName}</dd>
          </div>

          <div className={styles.detail}>
            <dt>Last name</dt>
            <dd>{details.lastName}</dd>
          </div>

          <div className={`${styles.detail} ${styles.fullWidth}`}>
            <dt>Phone number</dt>
            <dd>{details.phone}</dd>
          </div>

          <div className={`${styles.detail} ${styles.fullWidth}`}>
            <dt>Corporation number</dt>
            <dd>{details.corporationNumber}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

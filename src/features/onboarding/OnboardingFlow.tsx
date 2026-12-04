import { useState } from 'react';
// Types
import type { ProfileDetailsRequest } from '@/api/onboarding';
// Components
import { ProfileDetailsForm } from './components/ProfileDetailsForm';
import { ProfileDetailsSuccess } from './components/ProfileDetailsSuccess';
// Styles
import styles from './OnboardingFlow.module.scss';

export function OnboardingFlow() {
  const [submittedDetails, setSubmittedDetails] = useState<ProfileDetailsRequest | null>(null);

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <p className={styles.progress}>Step 1 of 5</p>

        <section className={styles.card} aria-labelledby="onboarding-title">
          {submittedDetails ? (
            <ProfileDetailsSuccess details={submittedDetails} />
          ) : (
            <>
              <h1 id="onboarding-title" className={styles.title}>
                Onboarding Form
              </h1>

              <ProfileDetailsForm onSuccess={setSubmittedDetails} />
            </>
          )}
        </section>
      </div>
    </main>
  );
}

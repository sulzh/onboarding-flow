import { ProfileDetailsForm } from './components/ProfileDetailsForm';

import styles from './OnboardingFlow.module.scss';

export function OnboardingFlow() {
  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <p className={styles.progress}>Step 1 of 5</p>

        <section
          className={styles.card}
          aria-labelledby="onboarding-title"
        >
          <h1 id="onboarding-title" className={styles.title}>
            Onboarding Form
          </h1>

          <ProfileDetailsForm />
        </section>
      </div>
    </main>
  );
}
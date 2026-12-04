# Onboarding Flow

A responsive onboarding application for collecting and validating
personal and business information.

Built with React and TypeScript, with a focus on maintainability,
type safety, accessibility, reliable asynchronous validation,
and automated testing.

## Live Demo

https://onboarding-flow.a-sulzhyk.workers.dev/

## Features

- Responsive onboarding form.
- Schema-based client-side validation.
- Canadian phone number validation.
- Asynchronous corporation number verification.
- Request cancellation and in-flight request deduplication.
- Protection against stale validation responses.
- Loading, validation, and submission error states.
- Duplicate submission prevention.
- Submission confirmation with a summary of provided details.
- Accessible form controls and validation feedback.

## Tech Stack

| Category          | Technologies                       |
| ----------------- | ---------------------------------- |
| Core              | React, TypeScript                  |
| Build tooling     | Vite                               |
| Form management   | React Hook Form                    |
| Schema validation | Zod                                |
| Phone validation  | libphonenumber-js                  |
| Server state      | TanStack Query                     |
| Styling           | SCSS Modules                       |
| Testing           | Vitest, React Testing Library, MSW |
| Code quality      | ESLint, Prettier, Husky            |
| CI                | GitHub Actions                     |
| Deployment        | Cloudflare Workers                 |

## Getting Started

### Prerequisites

- Node.js 24
- npm

### Installation

```bash
git clone https://github.com/sulzh/onboarding-flow.git
cd onboarding-flow
npm ci
```

### Environment Variables

Create a local environment file:

```bash
cp .env.example .env.local
```

Configure the API base URL:

```env
VITE_API_BASE_URL=<your-api-base-url>
```

The API URL is intentionally omitted from the repository.
A separate environment configuration is provided for automated tests.

### Development

```bash
npm run dev
```

The application will be available at `http://localhost:5173`
by default.

## Available Scripts

| Command                 | Description                    |
| ----------------------- | ------------------------------ |
| `npm run dev`           | Start the development server   |
| `npm run build`         | Create a production build      |
| `npm run preview`       | Preview the production build   |
| `npm run lint`          | Run ESLint                     |
| `npm run format`        | Format project files           |
| `npm run format:check`  | Check code formatting          |
| `npm run typecheck`     | Run TypeScript checks          |
| `npm run test`          | Run automated tests            |
| `npm run test:watch`    | Run tests in watch mode        |
| `npm run test:coverage` | Generate and validate coverage |
| `npm run check`         | Run all quality checks         |

## Project Structure

The application follows a feature-oriented architecture,
with shared UI components and a dedicated API layer.

```text
src/
├── api/
│   ├── client.ts
│   ├── errors.ts
│   └── onboarding/
├── components/
│   ├── Button/
│   ├── FormField/
│   └── TextInput/
├── features/
│   └── onboarding/
│       ├── components/
│       │   ├── ProfileDetailsForm/
│       │   └── ProfileDetailsSuccess/
│       ├── hooks/
│       └── OnboardingFlow.tsx
├── lib/
├── styles/
├── test/
├── App.tsx
└── main.tsx
```

### Architecture

- `api/` — HTTP client, API contracts, response validation,
  and query configuration.
- `components/` — reusable, domain-independent UI components.
- `features/` — feature-specific components, business logic,
  form schemas, and hooks.
- `lib/` — shared library configuration.
- `styles/` — global styles and design tokens.
- `test/` — shared testing utilities, fixtures, and API mocks.

## Implementation Details

### Form Validation

React Hook Form manages form state, while Zod defines
validation rules and inferred TypeScript types.

Fields are validated on blur and again on submission.

Phone number validation uses libphonenumber-js to ensure
that the provided number is a valid Canadian phone number,
rather than relying solely on the +1 country calling code.

### Asynchronous Corporation Number Validation

Corporation number verification is implemented as a separate
asynchronous validation flow using TanStack Query.

The implementation handles:

- Local format validation before making an API request.
- Verification on field blur and form submission.
- Cancellation of outdated requests when the input changes.
- Reuse of an active validation promise when blur and
  submission trigger verification of the same value.
- Protection against stale responses updating the current
  form state.
- Distinction between invalid corporation numbers and
  request failures.

Form submission proceeds only after both synchronous
and asynchronous validation succeed.

### API Layer

The API layer separates HTTP communication from UI and
feature-specific logic.

A shared HTTP client handles request execution and HTTP errors.
Zod validates corporation verification responses at runtime,
providing additional protection against unexpected API responses.

TanStack Query manages asynchronous queries and mutations,
while feature-specific hooks coordinate their interaction
with the form.

### Submission Flow

During submission, form controls are disabled to prevent
duplicate requests and changes to the submitted values.

If submission fails, the entered information is preserved
and an error message is displayed.

After a successful submission, the form is replaced with
a confirmation screen containing a summary of the submitted
information.

## Testing

The testing strategy combines unit and integration tests,
with an emphasis on observable application behavior.

### Unit Tests

Cover validation rules, including:

- Required fields.
- Name length constraints.
- Canadian phone number validation.
- Corporation number format validation.

### Integration Tests

React Testing Library and MSW are used to verify complete
user interactions and API communication.

Covered scenarios include:

- Form rendering and validation feedback.
- Successful form submission.
- Invalid corporation numbers.
- Network and server errors.
- Loading states.
- Request cancellation.
- Duplicate submission prevention.
- Submitted request payload.
- Keyboard submission.
- Accessible validation feedback and focus management.

MSW intercepts HTTP requests at the network level, allowing
the application to exercise its actual API integration logic
without depending on an external service.

### Coverage

The project enforces the following minimum coverage thresholds:

| Metric     | Minimum |
| ---------- | ------: |
| Statements |     90% |
| Branches   |     85% |
| Functions  |     90% |
| Lines      |     90% |

Run the coverage report:

```bash
npm run test:coverage
```

An interactive HTML coverage report is generated in
`coverage/index.html`.

## Code Quality and CI

Husky runs automated quality checks before each Git commit:

- Prettier formatting checks.
- ESLint.
- TypeScript type checking.
- Automated tests.
- Coverage threshold validation.

The same checks are executed independently by GitHub Actions,
followed by a production build.

This ensures consistent quality checks across local development
and continuous integration.

## Deployment

The application is deployed to Cloudflare Workers using
Static Assets.

Cloudflare is connected to the GitHub repository and
automatically builds and deploys changes to the production branch.

Build-time environment variables are configured separately
in Cloudflare.

## Design Decisions and Trade-offs

### Feature-Oriented Architecture

Feature-specific logic is colocated within the onboarding
feature, while reusable UI components and API communication
remain separate.

This keeps responsibilities clear and allows the application
to grow without introducing unnecessary abstractions.

### Local Form State and Server State

React Hook Form manages local form state, while TanStack Query
handles asynchronous server interactions.

A global client-side state management library is unnecessary
for the current scope.

### Asynchronous Validation

Explicit request cancellation and in-flight promise reuse
ensure that overlapping blur and submission events do not
produce conflicting validation results.

This also prevents outdated API responses from affecting
the currently entered corporation number.

### Integration-First Testing

Integration tests focus on user-visible behavior rather than
internal implementation details.

This provides confidence in the interaction between form
management, validation, API communication, and UI states,
while allowing individual components to be refactored.

### Scope and Extensibility

The current implementation covers the first onboarding step.

The onboarding flow and profile details form are separated
to support additional steps in the future, without introducing
a multi-step state machine or navigation logic before those
requirements are defined.

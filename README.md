# Onboarding Flow

[![CI](https://github.com/sulzh/onboarding-flow/actions/workflows/ci.yml/badge.svg)](https://github.com/sulzh/onboarding-flow/actions/workflows/ci.yml)

A responsive onboarding application for collecting and validating
personal and business information.

Built with React and TypeScript, with a focus on maintainability,
type safety, accessibility, reliable asynchronous validation,
and automated testing.

**[Live Demo](https://onboarding-flow.a-sulzhyk.workers.dev/)**

## Features

- Responsive and accessible onboarding form.
- Schema-based client-side validation.
- Canadian phone number validation.
- Asynchronous corporation number verification.
- Request cancellation and in-flight request deduplication.
- Protection against stale validation responses.
- Loading and error states.
- Duplicate submission prevention.
- Submission confirmation with a summary of provided details.

## Tech Stack

| Category        | Technologies                       |
| --------------- | ---------------------------------- |
| Core            | React, TypeScript                  |
| Build tooling   | Vite                               |
| Form management | React Hook Form                    |
| Validation      | Zod, libphonenumber-js             |
| Server state    | TanStack Query                     |
| Styling         | SCSS Modules                       |
| Testing         | Vitest, React Testing Library, MSW |
| Code quality    | ESLint, Prettier, Husky            |
| CI/CD           | GitHub Actions, Cloudflare Workers |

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

```bash
cp .env.example .env.local
```

Configure the API base URL provided with the assignment:

```env
VITE_API_BASE_URL=<api-base-url>
```

Automated tests use a separate environment configuration
and mocked API responses.

### Development

```bash
npm run dev
```

The application is available at `http://localhost:5173` by default.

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

The application follows a feature-oriented architecture:

- `api/` — HTTP client, API contracts, runtime response
  validation, and query configuration.
- `components/` — reusable, domain-independent UI components.
- `features/` — feature-specific components, form schemas,
  and hooks.
- `lib/` — shared library configuration.
- `styles/` — global styles and design tokens.
- `test/` — shared testing utilities, fixtures, and API mocks.

## Architecture and Design Decisions

### Form and Server State

React Hook Form manages local form state, while Zod defines
validation rules and inferred TypeScript types.

TanStack Query manages asynchronous queries and mutations.
Feature-specific hooks coordinate server interactions with
the form.

This separation avoids introducing unnecessary global
client-side state management.

### Validation Strategy

Fields are validated on blur and again on submission.

Phone number validation uses libphonenumber-js to distinguish
valid Canadian phone numbers from other numbers sharing
the +1 country calling code.

Corporation numbers are validated locally before making
an API request.

### Asynchronous Validation

Corporation number verification handles several concurrency
and reliability concerns:

- Outdated requests are cancelled when the input changes.
- Overlapping blur and submission events reuse the same
  in-flight validation promise for an identical value.
- Stale responses are prevented from updating the current
  form state.
- Invalid corporation numbers are distinguished from
  network and request failures.

Submission proceeds only after both synchronous and
asynchronous validation succeed.

### API Layer and Error Handling

A shared HTTP client centralizes request execution and
HTTP error handling.

API communication is separated from UI components, and
corporation verification responses are validated at runtime
using Zod.

During submission, form controls are disabled to prevent
duplicate requests. Failed submissions preserve the entered
information and display an error message.

Successful submissions display a confirmation screen with
a summary of the submitted details.

### Scope and Extensibility

The current implementation covers the first onboarding step.

The onboarding flow and profile details form are separated
to accommodate additional steps without introducing a
multi-step state machine or navigation logic before those
requirements are defined.

## Testing

The testing strategy combines unit and integration tests,
with an emphasis on observable application behavior.

### Unit Tests

- Required fields and name length constraints.
- Canadian phone number validation.
- Corporation number format validation.

### Integration Tests

- Form rendering and validation feedback.
- Successful submission and request payload verification.
- Invalid corporation numbers.
- Network and server errors.
- Loading states and request cancellation.
- Duplicate submission prevention.
- Keyboard submission.
- Accessible validation feedback and focus management.

MSW intercepts HTTP requests at the network level, allowing
integration tests to exercise the actual API communication
and validation logic without depending on an external service.

### Coverage

The following minimum coverage thresholds are enforced:

| Metric     | Minimum |
| ---------- | ------: |
| Statements |     90% |
| Branches   |     85% |
| Functions  |     90% |
| Lines      |     90% |

```bash
npm run test:coverage
```

The HTML coverage report is generated at `coverage/index.html`.

## Code Quality and CI/CD

A shared quality-check command runs formatting checks,
ESLint, TypeScript checks, automated tests, and coverage
threshold validation:

```bash
npm run check
```

Husky executes these checks before each Git commit.

GitHub Actions independently runs the same checks and
verifies the production build.

The application is deployed to Cloudflare Workers using
Static Assets, with automatic deployments from the
production branch and separately configured build-time
environment variables.

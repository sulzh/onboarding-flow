import { screen, waitFor, fireEvent } from '@testing-library/react';
import { http, HttpResponse, delay } from 'msw';
import { describe, expect, it, vi } from 'vitest';
// Utils
import { server } from '@/test/mocks/server';
import { validProfileDetails } from '@/test/fixtures/profileDetails';
import { renderWithProviders } from '@/test/render';
// Types
import type { ProfileDetailsRequest } from '@/api/onboarding';
import type { UserEvent } from '@testing-library/user-event';
// Components
import { OnboardingFlow } from './OnboardingFlow';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function getFields() {
  return {
    firstName: screen.getByRole('textbox', { name: /first name/i }),
    lastName: screen.getByRole('textbox', { name: /last name/i }),
    phone: screen.getByRole('textbox', { name: /phone number/i }),
    corporationNumber: screen.getByRole('textbox', {
      name: /corporation number/i,
    }),
  };
}

function getSubmitButton() {
  return screen.getByRole('button', { name: /submit/i });
}

async function fillForm(user: UserEvent, values: ProfileDetailsRequest = validProfileDetails) {
  const fields = getFields();

  await user.type(fields.firstName, values.firstName);
  await user.type(fields.lastName, values.lastName);
  await user.type(fields.phone, values.phone);
  await user.type(fields.corporationNumber, values.corporationNumber);
}

describe('OnboardingFlow', () => {
  it('renders the profile details form', () => {
    renderWithProviders(<OnboardingFlow />);

    expect(
      screen.getByRole('heading', {
        name: 'Onboarding Form',
      }),
    ).toBeInTheDocument();

    expect(screen.getByRole('textbox', { name: /first name/i })).toBeInTheDocument();

    expect(screen.getByRole('textbox', { name: /last name/i })).toBeInTheDocument();

    expect(screen.getByRole('textbox', { name: /phone number/i })).toBeInTheDocument();

    expect(
      screen.getByRole('textbox', {
        name: /corporation number/i,
      }),
    ).toBeInTheDocument();

    expect(screen.getByRole('button', { name: /submit/i })).toBeEnabled();
  });

  it('submits valid profile details and displays the confirmation', async () => {
    const { user } = renderWithProviders(<OnboardingFlow />);

    await fillForm(user);
    await user.click(getSubmitButton());

    expect(
      await screen.findByRole('heading', {
        name: /profile details submitted/i,
      }),
    ).toBeInTheDocument();

    expect(screen.getByText(validProfileDetails.firstName)).toBeInTheDocument();
    expect(screen.getByText(validProfileDetails.lastName)).toBeInTheDocument();
    expect(screen.getByText(validProfileDetails.phone)).toBeInTheDocument();
    expect(screen.getByText(validProfileDetails.corporationNumber)).toBeInTheDocument();

    expect(screen.queryByRole('button', { name: /submit/i })).not.toBeInTheDocument();
  });

  it('displays required field errors when submitting an empty form', async () => {
    const validateRequest = vi.fn();
    const submitRequest = vi.fn();

    server.use(
      http.get(`${API_BASE_URL}/corporation-number/:number`, () => {
        validateRequest();

        return HttpResponse.json({ valid: true });
      }),
      http.post(`${API_BASE_URL}/profile-details`, () => {
        submitRequest();

        return new HttpResponse(null, { status: 200 });
      }),
    );

    const { user } = renderWithProviders(<OnboardingFlow />);

    await user.click(getSubmitButton());

    expect(await screen.findByText('First name is required')).toBeInTheDocument();

    expect(screen.getByText('Last name is required')).toBeInTheDocument();
    expect(screen.getByText('Phone number is required')).toBeInTheDocument();
    expect(screen.getByText('Corporation number is required')).toBeInTheDocument();

    expect(screen.getByRole('textbox', { name: /first name/i })).toHaveFocus();

    expect(validateRequest).not.toHaveBeenCalled();
    expect(submitRequest).not.toHaveBeenCalled();
  });

  it('validates a required field on blur', async () => {
    const { user } = renderWithProviders(<OnboardingFlow />);

    const { firstName } = getFields();

    await user.click(firstName);
    await user.tab();

    expect(await screen.findByText('First name is required')).toBeInTheDocument();

    expect(firstName).toHaveAttribute('aria-invalid', 'true');
    expect(firstName).toHaveAccessibleDescription('First name is required');
  });

  it('does not request corporation validation for an invalid format', async () => {
    const validateRequest = vi.fn();

    server.use(
      http.get(`${API_BASE_URL}/corporation-number/:number`, () => {
        validateRequest();

        return HttpResponse.json({ valid: true });
      }),
    );

    const { user } = renderWithProviders(<OnboardingFlow />);

    const { corporationNumber } = getFields();

    await user.type(corporationNumber, '12345');
    await user.tab();

    expect(await screen.findByText('Corporation number must contain 9 digits')).toBeInTheDocument();

    expect(validateRequest).not.toHaveBeenCalled();
  });

  it('displays a server validation error for an invalid corporation number', async () => {
    const { user } = renderWithProviders(<OnboardingFlow />);

    const { corporationNumber } = getFields();

    await user.type(corporationNumber, '000000000');
    await user.tab();

    expect(await screen.findByText('Invalid corporation number')).toBeInTheDocument();

    expect(corporationNumber).toHaveAttribute('aria-invalid', 'true');
  });

  it('prevents submission when the corporation number is invalid', async () => {
    const submitRequest = vi.fn();

    server.use(
      http.post(`${API_BASE_URL}/profile-details`, () => {
        submitRequest();

        return new HttpResponse(null, { status: 200 });
      }),
    );

    const { user } = renderWithProviders(<OnboardingFlow />);

    await fillForm(user, {
      ...validProfileDetails,
      corporationNumber: '000000000',
    });

    await user.click(getSubmitButton());

    expect(await screen.findByText('Invalid corporation number')).toBeInTheDocument();

    await waitFor(() => {
      expect(getSubmitButton()).toBeEnabled();
    });

    expect(submitRequest).not.toHaveBeenCalled();

    expect(
      screen.queryByRole('heading', {
        name: /profile details submitted/i,
      }),
    ).not.toBeInTheDocument();
  });

  it('displays a network error when corporation validation fails', async () => {
    server.use(
      http.get(`${API_BASE_URL}/corporation-number/:number`, () => {
        return HttpResponse.error();
      }),
    );

    const { user } = renderWithProviders(<OnboardingFlow />);

    await user.type(getFields().corporationNumber, validProfileDetails.corporationNumber);

    await user.tab();

    expect(
      await screen.findByText('Unable to validate corporation number. Please try again.'),
    ).toBeInTheDocument();

    expect(screen.queryByText('Invalid corporation number')).not.toBeInTheDocument();
  });

  it('displays a loading state during corporation validation', async () => {
    server.use(
      http.get(`${API_BASE_URL}/corporation-number/:number`, async ({ params }) => {
        await delay(300);

        return HttpResponse.json({
          corporationNumber: params.number,
          valid: true,
        });
      }),
    );

    const { user } = renderWithProviders(<OnboardingFlow />);

    const { corporationNumber } = getFields();

    await user.type(corporationNumber, validProfileDetails.corporationNumber);

    await user.tab();

    expect(await screen.findByText('Validating corporation number...')).toBeInTheDocument();

    expect(corporationNumber).toHaveAttribute('aria-busy', 'true');

    await waitFor(() => {
      expect(corporationNumber).not.toHaveAttribute('aria-busy', 'true');
    });

    expect(screen.queryByText('Validating corporation number...')).not.toBeInTheDocument();
  });

  it('submits the correct profile details payload', async () => {
    const submitRequest = vi.fn();

    server.use(
      http.post(`${API_BASE_URL}/profile-details`, async ({ request }) => {
        submitRequest(await request.json());

        return new HttpResponse(null, { status: 200 });
      }),
    );

    const { user } = renderWithProviders(<OnboardingFlow />);

    await fillForm(user);
    await user.click(getSubmitButton());

    await screen.findByRole('heading', {
      name: /profile details submitted/i,
    });

    expect(submitRequest).toHaveBeenCalledTimes(1);
    expect(submitRequest).toHaveBeenCalledWith(validProfileDetails);
  });

  it('displays a server error and preserves form values when submission fails', async () => {
    server.use(
      http.post(`${API_BASE_URL}/profile-details`, () => {
        return HttpResponse.json({ message: 'Invalid phone number' }, { status: 400 });
      }),
    );

    const { user } = renderWithProviders(<OnboardingFlow />);

    await fillForm(user);
    await user.click(getSubmitButton());

    expect(await screen.findByText('Invalid phone number')).toBeInTheDocument();

    const fields = getFields();

    expect(fields.firstName).toHaveValue(validProfileDetails.firstName);
    expect(fields.lastName).toHaveValue(validProfileDetails.lastName);
    expect(fields.phone).toHaveValue(validProfileDetails.phone);
    expect(fields.corporationNumber).toHaveValue(validProfileDetails.corporationNumber);

    await waitFor(() => {
      expect(getSubmitButton()).toBeEnabled();
    });

    expect(
      screen.queryByRole('heading', {
        name: /profile details submitted/i,
      }),
    ).not.toBeInTheDocument();
  });

  it('prevents duplicate submissions while a request is pending', async () => {
    const submitRequest = vi.fn();

    server.use(
      http.post(`${API_BASE_URL}/profile-details`, async () => {
        submitRequest();

        await delay(300);

        return new HttpResponse(null, { status: 200 });
      }),
    );

    const { user } = renderWithProviders(<OnboardingFlow />);

    await fillForm(user);

    const submitButton = getSubmitButton();

    await user.dblClick(submitButton);

    await waitFor(() => {
      expect(submitRequest).toHaveBeenCalledTimes(1);
    });

    expect(submitButton).toBeDisabled();
    expect(submitButton).toHaveAttribute('aria-busy', 'true');

    await screen.findByRole('heading', {
      name: /profile details submitted/i,
    });

    expect(submitRequest).toHaveBeenCalledTimes(1);
  });

  it('supports form submission using the Enter key', async () => {
    const { user } = renderWithProviders(<OnboardingFlow />);

    await fillForm(user);
    await user.keyboard('{Enter}');

    expect(
      await screen.findByRole('heading', {
        name: /profile details submitted/i,
      }),
    ).toBeInTheDocument();
  });

  it('moves focus to the confirmation heading after successful submission', async () => {
    const { user } = renderWithProviders(<OnboardingFlow />);

    await fillForm(user);
    await user.click(getSubmitButton());

    const heading = await screen.findByRole('heading', {
      name: /profile details submitted/i,
    });

    expect(heading).toHaveFocus();
  });

  it('cancels outdated corporation validation when the input changes', async () => {
    const abortRequest = vi.fn();
    const validateRequest = vi.fn();

    let resolveFirstRequest!: () => void;

    const firstRequest = new Promise<void>((resolve) => {
      resolveFirstRequest = resolve;
    });

    server.use(
      http.get(`${API_BASE_URL}/corporation-number/:number`, async ({ params, request }) => {
        validateRequest(params.number);

        if (params.number === '000000000') {
          request.signal.addEventListener('abort', abortRequest);

          await firstRequest;

          return HttpResponse.json({
            valid: false,
            message: 'Invalid corporation number',
          });
        }

        return HttpResponse.json({
          corporationNumber: params.number,
          valid: true,
        });
      }),
    );

    const { user } = renderWithProviders(<OnboardingFlow />);
    const { corporationNumber } = getFields();

    try {
      await user.type(corporationNumber, '000000000');
      await user.tab();

      await waitFor(() => {
        expect(validateRequest).toHaveBeenCalledWith('000000000');
      });

      await user.clear(corporationNumber);

      await user.type(corporationNumber, validProfileDetails.corporationNumber);

      await user.tab();

      await waitFor(() => {
        expect(validateRequest).toHaveBeenCalledWith(validProfileDetails.corporationNumber);

        expect(abortRequest).toHaveBeenCalledTimes(1);
      });

      resolveFirstRequest();

      await waitFor(() => {
        expect(corporationNumber).toHaveAttribute('aria-invalid', 'false');
        expect(corporationNumber).not.toHaveAttribute('aria-busy', 'true');
      });

      expect(screen.queryByText('Invalid corporation number')).not.toBeInTheDocument();
    } finally {
      resolveFirstRequest();
    }
  });

  it('prevents concurrent submissions within the same event loop tick', async () => {
    const submitSpy = vi.fn();

    server.use(
      http.post(`${API_BASE_URL}/profile-details`, async ({ request }) => {
        submitSpy(await request.json());

        await delay(300);

        return new HttpResponse(null, { status: 200 });
      }),
    );

    const { user } = renderWithProviders(<OnboardingFlow />);

    await fillForm(user);

    const form = getSubmitButton().closest('form')!;

    fireEvent.submit(form);
    fireEvent.submit(form);
    fireEvent.submit(form);

    await screen.findByRole('heading', {
      name: /profile details submitted/i,
    });

    expect(submitSpy).toHaveBeenCalledTimes(1);
    expect(submitSpy).toHaveBeenCalledWith(validProfileDetails);
  });

  it('does not initiate API requests after the form is unmounted', async () => {
    const validationSpy = vi.fn();
    const submitSpy = vi.fn();

    server.use(
      http.get(`${API_BASE_URL}/corporation-number/:number`, ({ params }) => {
        validationSpy();

        return HttpResponse.json({
          corporationNumber: params.number,
          valid: true,
        });
      }),

      http.post(`${API_BASE_URL}/profile-details`, () => {
        submitSpy();

        return new HttpResponse(null, { status: 200 });
      }),
    );

    const { user, unmount } = renderWithProviders(<OnboardingFlow />);

    await fillForm(user);

    const form = getSubmitButton().closest('form')!;

    fireEvent.submit(form);
    unmount();

    await new Promise((resolve) => setTimeout(resolve, 300));

    expect(validationSpy).not.toHaveBeenCalled();
    expect(submitSpy).not.toHaveBeenCalled();
  });

  it('aborts an in-flight submission when the form is unmounted', async () => {
    const submitSpy = vi.fn();
    const abortSpy = vi.fn();

    server.use(
      http.post(`${API_BASE_URL}/profile-details`, async ({ request }) => {
        request.signal.addEventListener('abort', abortSpy, {
          once: true,
        });

        submitSpy();

        await delay(500);

        return new HttpResponse(null, { status: 200 });
      }),
    );

    const { user, unmount } = renderWithProviders(<OnboardingFlow />);

    await fillForm(user);
    await user.click(getSubmitButton());

    await waitFor(() => {
      expect(submitSpy).toHaveBeenCalledTimes(1);
    });

    unmount();

    await waitFor(() => {
      expect(abortSpy).toHaveBeenCalledTimes(1);
    });
  });

  it('rejects a validation response for a different corporation number', async () => {
    const submitSpy = vi.fn();

    server.use(
      http.get(`${API_BASE_URL}/corporation-number/:number`, () => {
        return HttpResponse.json({
          valid: true,
          corporationNumber: '987654321',
        });
      }),

      http.post(`${API_BASE_URL}/profile-details`, () => {
        submitSpy();

        return new HttpResponse(null, { status: 200 });
      }),
    );

    const { user } = renderWithProviders(<OnboardingFlow />);

    await fillForm(user);
    await user.click(getSubmitButton());

    expect(
      await screen.findByText('Unable to validate corporation number. Please try again.'),
    ).toBeInTheDocument();

    expect(submitSpy).not.toHaveBeenCalled();
  });
});

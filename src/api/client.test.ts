import { afterEach, describe, expect, it, vi } from 'vitest';
// API
import { apiRequest } from './client';

describe('apiRequest', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('aborts a request when the timeout is exceeded', async () => {
    vi.useFakeTimers();

    const fetchMock = vi.fn(
      (_url: string, options?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          const signal = options?.signal;

          if (signal?.aborted) {
            reject(signal.reason);
            return;
          }

          signal?.addEventListener('abort', () => reject(signal.reason), { once: true });
        }),
    );

    vi.stubGlobal('fetch', fetchMock);

    const request = apiRequest('/test', (response) => response);

    const assertion = expect(request).rejects.toMatchObject({
      name: 'TimeoutError',
    });

    await vi.advanceTimersByTimeAsync(15_000);

    await assertion;
  });

  it('respects an external abort signal', async () => {
    vi.useFakeTimers();

    const controller = new AbortController();

    const fetchMock = vi.fn(
      (_url: string, options?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          const signal = options?.signal;

          signal?.addEventListener('abort', () => reject(signal.reason), { once: true });
        }),
    );

    vi.stubGlobal('fetch', fetchMock);

    const request = apiRequest('/test', (response) => response, {
      signal: controller.signal,
    });

    const assertion = expect(request).rejects.toMatchObject({
      name: 'AbortError',
    });

    controller.abort();

    await assertion;

    expect(vi.getTimerCount()).toBe(0);
  });

  it('clears the timeout after a successful request', async () => {
    vi.useFakeTimers();

    const response = new Response(null, { status: 200 });
    const fetchMock = vi.fn().mockResolvedValue(response);

    vi.stubGlobal('fetch', fetchMock);

    await expect(apiRequest('/test', (response) => response)).resolves.toBe(response);

    expect(vi.getTimerCount()).toBe(0);
  });

  it('clears the timeout after a failed request', async () => {
    vi.useFakeTimers();

    const error = new TypeError('Failed to fetch');
    const fetchMock = vi.fn().mockRejectedValue(error);

    vi.stubGlobal('fetch', fetchMock);

    await expect(apiRequest('/test', (response) => response)).rejects.toBe(error);

    expect(vi.getTimerCount()).toBe(0);
  });

  it('keeps the timeout active while reading the response body', async () => {
    vi.useFakeTimers();

    const fetchMock = vi.fn(async (_url: string, options?: RequestInit) => {
      const signal = options?.signal;

      return {
        ok: true,
        json: () =>
          new Promise<unknown>((_resolve, reject) => {
            if (signal?.aborted) {
              reject(signal.reason);
              return;
            }

            signal?.addEventListener('abort', () => reject(signal.reason), { once: true });
          }),
      };
    });

    vi.stubGlobal('fetch', fetchMock);

    const request = apiRequest('/test', (response) => response.json());

    const assertion = expect(request).rejects.toMatchObject({
      name: 'TimeoutError',
    });

    await vi.advanceTimersByTimeAsync(15_000);

    await assertion;

    expect(vi.getTimerCount()).toBe(0);
  });
});

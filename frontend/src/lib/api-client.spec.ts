import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.stubEnv('NEXT_PUBLIC_API_URL', 'http://localhost:3001/');

const { ApiError, isAbortError, isTransientError, request } = await import('./api-client');

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('api client', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns successful JSON and sends credentials and JSON headers with a body', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse({ ok: true }));

    await expect(request<{ ok: boolean }>('/auth/login', { method: 'POST', body: { email: 'a' } })).resolves.toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledWith('http://localhost:3001/auth/login', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'a' }),
    });
  });

  it('returns undefined for 204 and empty responses', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response('', { status: 200 }));

    await expect(request<void>('/auth/logout', { method: 'POST' })).resolves.toBeUndefined();
    await expect(request<void>('/empty')).resolves.toBeUndefined();
  });

  it('does not send a content type header without a body', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse({ ok: true }));

    await request('/health');
    expect(fetchMock).toHaveBeenCalledWith('http://localhost:3001/health', {
      method: 'GET',
      credentials: 'include',
      headers: {},
    });
  });

  it('parses string and array Nest error messages', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse({ message: 'Invalid email' }, 401))
      .mockResolvedValueOnce(jsonResponse({ message: ['Name is required', 'Email is invalid'] }, 400));

    await expect(request('/login')).rejects.toEqual(
      new ApiError(401, ['Invalid email']),
    );
    await expect(request('/register')).rejects.toEqual(
      new ApiError(400, ['Name is required', 'Email is invalid']),
    );
  });

  it('uses the generic message for non-JSON or message-less errors', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response('not json', { status: 500 }))
      .mockResolvedValueOnce(jsonResponse({ error: 'no message' }, 500));

    await expect(request('/broken')).rejects.toEqual(
      new ApiError(500, ['Something went wrong. Please try again.']),
    );
    await expect(request('/broken-again')).rejects.toEqual(
      new ApiError(500, ['Something went wrong. Please try again.']),
    );
  });

  it('wraps fetch failures as an unreachable ApiError', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));

    await expect(request('/health')).rejects.toEqual(
      new ApiError(0, ['Unable to reach the server. Please check your connection and try again.']),
    );
  });

  it('rethrows AbortError unchanged and forwards the signal', async () => {
    const controller = new AbortController();
    const abortError = new Error('aborted');
    abortError.name = 'AbortError';
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockRejectedValue(abortError);

    expect(isAbortError(abortError)).toBe(true);
    await expect(request('/users', { signal: controller.signal })).rejects.toBe(abortError);
    expect(fetchMock).toHaveBeenCalledWith('http://localhost:3001/users', expect.objectContaining({
      signal: controller.signal,
    }));
  });

  it('recognizes only transient API statuses', () => {
    for (const status of [0, 502, 503, 504]) {
      expect(isTransientError(new ApiError(status, ['temporary']))).toBe(true);
    }
    for (const status of [400, 401, 403, 404, 409, 500]) {
      expect(isTransientError(new ApiError(status, ['not temporary']))).toBe(false);
    }
    expect(isTransientError(new Error('temporary'))).toBe(false);
    expect(isTransientError('temporary')).toBe(false);
  });
});

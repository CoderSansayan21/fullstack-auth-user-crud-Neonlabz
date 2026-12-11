import { describe, expect, it, vi } from 'vitest';
import { retry } from './retry';

const transient = (error: unknown) => error === 'temporary';

describe('retry', () => {
  it('succeeds on the first try without sleeping', async () => {
    const fn = vi.fn().mockResolvedValue('ok');
    const sleep = vi.fn().mockResolvedValue(undefined);

    await expect(retry(fn, { attempts: 3, delayMs: 100, shouldRetry: transient, sleep })).resolves.toBe('ok');
    expect(fn).toHaveBeenCalledOnce();
    expect(sleep).not.toHaveBeenCalled();
  });

  it('succeeds after retryable failures', async () => {
    const fn = vi.fn().mockRejectedValueOnce('temporary').mockRejectedValueOnce('temporary').mockResolvedValue('ok');
    const sleep = vi.fn().mockResolvedValue(undefined);

    await expect(retry(fn, { attempts: 3, delayMs: 250, shouldRetry: transient, sleep })).resolves.toBe('ok');
    expect(sleep).toHaveBeenCalledTimes(2);
    expect(sleep).toHaveBeenCalledWith(250);
  });

  it('throws the last error after attempts are exhausted', async () => {
    const fn = vi.fn().mockRejectedValue('temporary');
    const sleep = vi.fn().mockResolvedValue(undefined);

    await expect(retry(fn, { attempts: 3, delayMs: 100, shouldRetry: transient, sleep })).rejects.toBe('temporary');
    expect(fn).toHaveBeenCalledTimes(3);
    expect(sleep).toHaveBeenCalledTimes(2);
  });

  it('throws non-retryable errors immediately', async () => {
    const fn = vi.fn().mockRejectedValue('permanent');
    const sleep = vi.fn().mockResolvedValue(undefined);

    await expect(retry(fn, { attempts: 3, delayMs: 100, shouldRetry: transient, sleep })).rejects.toBe('permanent');
    expect(fn).toHaveBeenCalledOnce();
    expect(sleep).not.toHaveBeenCalled();
  });

  it('does not sleep after the final attempt', async () => {
    const fn = vi.fn().mockRejectedValue('temporary');
    const sleep = vi.fn().mockResolvedValue(undefined);

    await expect(retry(fn, { attempts: 1, delayMs: 100, shouldRetry: transient, sleep })).rejects.toBe('temporary');
    expect(sleep).not.toHaveBeenCalled();
  });

  it('stops when the signal is already aborted', async () => {
    const controller = new AbortController();
    controller.abort();
    const fn = vi.fn().mockResolvedValue('ok');

    await expect(retry(fn, {
      attempts: 3,
      delayMs: 100,
      shouldRetry: transient,
      signal: controller.signal,
    })).rejects.toMatchObject({ name: 'AbortError' });
    expect(fn).not.toHaveBeenCalled();
  });
});

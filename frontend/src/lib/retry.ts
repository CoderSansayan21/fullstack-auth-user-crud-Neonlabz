export interface RetryOptions {
  attempts: number;
  delayMs: number;
  shouldRetry: (error: unknown) => boolean;
  sleep?: (ms: number) => Promise<void>;
  signal?: AbortSignal;
}

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createAbortError(): Error {
  const error = new Error('The operation was aborted');
  error.name = 'AbortError';
  return error;
}

async function waitForRetry(
  delayMs: number,
  sleep: (ms: number) => Promise<void>,
  signal: AbortSignal | undefined,
): Promise<boolean> {
  if (!signal) {
    await sleep(delayMs);
    return true;
  }
  if (signal.aborted) return false;

  return new Promise<boolean>((resolve) => {
    const onAbort = () => resolve(false);
    signal.addEventListener('abort', onAbort, { once: true });
    void sleep(delayMs).then(() => {
      signal.removeEventListener('abort', onAbort);
      resolve(!signal.aborted);
    });
  });
}

export async function retry<T>(fn: () => Promise<T>, options: RetryOptions): Promise<T> {
  const attempts = Math.max(1, options.attempts);
  const sleep = options.sleep ?? defaultSleep;
  let lastError: unknown;

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    if (options.signal?.aborted) throw lastError ?? createAbortError();

    try {
      return await fn();
    } catch (error: unknown) {
      lastError = error;
      if (options.signal?.aborted || attempt === attempts - 1 || !options.shouldRetry(error)) {
        throw error;
      }
      const shouldContinue = await waitForRetry(options.delayMs, sleep, options.signal);
      if (!shouldContinue) throw lastError;
    }
  }

  throw lastError ?? createAbortError();
}

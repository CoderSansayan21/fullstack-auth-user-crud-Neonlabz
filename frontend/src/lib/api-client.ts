import { API_URL } from './config';

const GENERIC_ERROR_MESSAGE = 'Something went wrong. Please try again.';
const UNREACHABLE_ERROR_MESSAGE =
  'Unable to reach the server. Please check your connection and try again.';

export class ApiError extends Error {
  readonly status: number;
  readonly messages: string[];

  constructor(status: number, messages: string[]) {
    super(messages.join('. '));
    this.name = 'ApiError';
    this.status = status;
    this.messages = messages;
  }
}

export function isTransientError(error: unknown): boolean {
  return error instanceof ApiError && [0, 502, 503, 504].includes(error.status);
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
}

export function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    (error as { name: unknown }).name === 'AbortError'
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function getMessages(body: unknown): string[] {
  if (!isRecord(body)) return [GENERIC_ERROR_MESSAGE];
  const message = body.message;
  if (typeof message === 'string' && message.length > 0) return [message];
  if (Array.isArray(message)) {
    const messages = message.filter((item): item is string => typeof item === 'string');
    if (messages.length > 0) return messages;
  }
  return [GENERIC_ERROR_MESSAGE];
}

export async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {};
  const init: RequestInit = {
    method: options.method ?? 'GET',
    credentials: 'include',
    headers,
    signal: options.signal,
  };

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(options.body);
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, init);
  } catch (error: unknown) {
    if (isAbortError(error)) throw error;
    throw new ApiError(0, [UNREACHABLE_ERROR_MESSAGE]);
  }

  const responseText = await response.text();
  if (response.status === 204 || responseText.length === 0) {
    return undefined as T;
  }

  let body: unknown;
  try {
    body = JSON.parse(responseText) as unknown;
  } catch {
    if (!response.ok) throw new ApiError(response.status, [GENERIC_ERROR_MESSAGE]);
    return undefined as T;
  }

  if (!response.ok) {
    throw new ApiError(response.status, getMessages(body));
  }
  return body as T;
}

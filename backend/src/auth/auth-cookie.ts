import { CookieOptions } from 'express';

export interface AuthCookieOptionsInput {
  isProduction: boolean;
  maxAgeSeconds: number;
}

export function buildAuthCookieOptions({
  isProduction,
  maxAgeSeconds,
}: AuthCookieOptionsInput): CookieOptions {
  return {
    httpOnly: true,
    path: '/',
    maxAge: maxAgeSeconds * 1000,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
  };
}

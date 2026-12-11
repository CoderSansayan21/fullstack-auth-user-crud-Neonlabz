import { buildAuthCookieOptions } from './auth-cookie';

describe('buildAuthCookieOptions', () => {
  it('builds the production cookie options', () => {
    expect(
      buildAuthCookieOptions({ isProduction: true, maxAgeSeconds: 3600 }),
    ).toEqual({
      httpOnly: true,
      path: '/',
      maxAge: 3_600_000,
      secure: true,
      sameSite: 'none',
    });
  });

  it('builds the local cookie options', () => {
    expect(
      buildAuthCookieOptions({ isProduction: false, maxAgeSeconds: 60 }),
    ).toEqual({
      httpOnly: true,
      path: '/',
      maxAge: 60_000,
      secure: false,
      sameSite: 'lax',
    });
  });
});

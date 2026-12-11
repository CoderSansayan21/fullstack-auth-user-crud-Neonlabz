import { ConfigService } from '@nestjs/config';
import { Response } from 'express';
import { AuthCookieService } from './auth-cookie.service';

describe('AuthCookieService', () => {
  it('uses the constructed options for set and clear without maxAge on clear', () => {
    const config = {
      getOrThrow: jest.fn((key: string) => {
        if (key === 'NODE_ENV') return 'development';
        return 3600;
      }),
    } as unknown as ConfigService;
    const response = {
      cookie: jest.fn(),
      clearCookie: jest.fn(),
    } as unknown as Response;
    const service = new AuthCookieService(
      config as unknown as ConfigService<never, true>,
    );

    service.set(response, 'token');
    service.clear(response);

    expect(response.cookie).toHaveBeenCalledWith('access_token', 'token', {
      httpOnly: true,
      path: '/',
      maxAge: 3_600_000,
      secure: false,
      sameSite: 'lax',
    });
    expect(response.clearCookie).toHaveBeenCalledWith('access_token', {
      httpOnly: true,
      path: '/',
      secure: false,
      sameSite: 'lax',
    });
  });
});

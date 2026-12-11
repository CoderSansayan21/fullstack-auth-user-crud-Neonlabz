import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CookieOptions, Response } from 'express';
import { Env, NodeEnvironment } from '../config/env.validation';
import { AUTH_COOKIE_NAME } from './auth.constants';
import { buildAuthCookieOptions } from './auth-cookie';

@Injectable()
export class AuthCookieService {
  private readonly cookieOptions: CookieOptions;

  constructor(configService: ConfigService<Env, true>) {
    this.cookieOptions = buildAuthCookieOptions({
      isProduction:
        configService.getOrThrow('NODE_ENV') === NodeEnvironment.Production,
      maxAgeSeconds: configService.getOrThrow('JWT_EXPIRES_IN_SECONDS'),
    });
  }

  set(response: Response, token: string): void {
    response.cookie(AUTH_COOKIE_NAME, token, this.cookieOptions);
  }

  clear(response: Response): void {
    const { httpOnly, path, secure, sameSite } = this.cookieOptions;
    response.clearCookie(AUTH_COOKIE_NAME, {
      httpOnly,
      path,
      secure,
      sameSite,
    });
  }
}

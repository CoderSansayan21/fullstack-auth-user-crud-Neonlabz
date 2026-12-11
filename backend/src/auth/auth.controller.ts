import {
  Controller,
  Body,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Res,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Response } from 'express';
import { Env, NodeEnvironment } from '../config/env.validation';
import { AUTH_COOKIE_NAME } from './auth.constants';
import { AuthService } from './auth.service';
import { buildAuthCookieOptions } from './auth-cookie';
import { CurrentUser } from './decorators/current-user.decorator';
import { Public } from './decorators/public.decorator';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UserDocument } from '../users/user.schema';

@Controller('auth')
export class AuthController {
  private readonly cookieOptions: ReturnType<typeof buildAuthCookieOptions>;

  constructor(
    private readonly authService: AuthService,
    configService: ConfigService<Env, true>,
  ) {
    this.cookieOptions = buildAuthCookieOptions({
      isProduction:
        configService.getOrThrow('NODE_ENV') === NodeEnvironment.Production,
      maxAgeSeconds: configService.getOrThrow('JWT_EXPIRES_IN_SECONDS'),
    });
  }

  @Post('register')
  @Public()
  @HttpCode(HttpStatus.CREATED)
  register(@Body() dto: RegisterDto): Promise<UserDocument> {
    return this.authService.register(dto);
  }

  @Post('login')
  @Public()
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<UserDocument> {
    const { user, accessToken } = await this.authService.login(dto);
    response.cookie(AUTH_COOKIE_NAME, accessToken, this.cookieOptions);
    return user;
  }

  @Post('logout')
  @Public()
  @HttpCode(HttpStatus.NO_CONTENT)
  logout(@Res({ passthrough: true }) response: Response): void {
    const { httpOnly, path, secure, sameSite } = this.cookieOptions;
    response.clearCookie(AUTH_COOKIE_NAME, {
      httpOnly,
      path,
      secure,
      sameSite,
    });
  }

  @Get('me')
  me(@CurrentUser() user: UserDocument): UserDocument {
    return user;
  }
}

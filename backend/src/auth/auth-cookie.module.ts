import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthCookieService } from './auth-cookie.service';

@Module({
  imports: [ConfigModule],
  providers: [AuthCookieService],
  exports: [AuthCookieService],
})
export class AuthCookieModule {}

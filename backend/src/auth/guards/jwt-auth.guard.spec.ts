import 'reflect-metadata';
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { AuthenticatedRequest, JwtAuthGuard } from './jwt-auth.guard';
import { UsersService } from '../../users/users.service';
import { UserDocument } from '../../users/user.schema';

function makeUser(): UserDocument {
  return {
    id: 'user-id',
    name: 'Ada',
    email: 'ada@example.com',
  } as UserDocument;
}

function makeContext(request: Partial<AuthenticatedRequest>): ExecutionContext {
  return {
    getHandler: jest.fn(),
    getClass: jest.fn(),
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
}

describe('JwtAuthGuard', () => {
  let reflector: { getAllAndOverride: jest.Mock };
  let jwtService: { verifyAsync: jest.Mock };
  let usersService: { findById: jest.Mock };
  let guard: JwtAuthGuard;

  beforeEach(() => {
    reflector = { getAllAndOverride: jest.fn().mockReturnValue(false) };
    jwtService = { verifyAsync: jest.fn() };
    usersService = { findById: jest.fn() };
    guard = new JwtAuthGuard(
      reflector as unknown as Reflector,
      jwtService as unknown as JwtService,
      usersService as unknown as UsersService,
    );
  });

  it('allows public routes without a cookie', async () => {
    reflector.getAllAndOverride.mockReturnValue(true);

    await expect(guard.canActivate(makeContext({ cookies: {} }))).resolves.toBe(
      true,
    );
    expect(jwtService.verifyAsync).not.toHaveBeenCalled();
  });

  it.each([
    ['missing cookie', undefined],
    ['invalid token', 'invalid-token'],
    ['expired token', 'expired-token'],
  ])('rejects %s', async (_description, token) => {
    const request: Partial<AuthenticatedRequest> = {
      cookies: { access_token: token },
    };
    if (token) {
      jwtService.verifyAsync.mockRejectedValue(new Error('invalid'));
    }

    await expect(guard.canActivate(makeContext(request))).rejects.toEqual(
      new UnauthorizedException('Unauthorized'),
    );
  });

  it('rejects a token for a deleted user', async () => {
    jwtService.verifyAsync.mockResolvedValue({ sub: 'user-id' });
    usersService.findById.mockResolvedValue(null);

    await expect(
      guard.canActivate(makeContext({ cookies: { access_token: 'token' } })),
    ).rejects.toEqual(new UnauthorizedException('Unauthorized'));
  });

  it('attaches the user for a valid token', async () => {
    const user = makeUser();
    jwtService.verifyAsync.mockResolvedValue({ sub: user.id });
    usersService.findById.mockResolvedValue(user);
    const request: Partial<AuthenticatedRequest> = {
      cookies: { access_token: 'token' },
    };

    await expect(guard.canActivate(makeContext(request))).resolves.toBe(true);
    expect(request.user).toBe(user);
  });
});

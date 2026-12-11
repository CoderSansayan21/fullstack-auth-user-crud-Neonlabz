import 'reflect-metadata';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { BCRYPT_SALT_ROUNDS } from './auth.constants';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UserDocument } from '../users/user.schema';
import { UsersService } from '../users/users.service';

jest.mock('bcrypt', () => ({
  compare: jest.fn(),
  hash: jest.fn(),
  hashSync: jest.fn(),
}));

const bcryptMock = {
  compare: bcrypt.compare as unknown as jest.Mock<
    Promise<boolean>,
    [string, string]
  >,
  hash: bcrypt.hash as unknown as jest.Mock<Promise<string>, [string, number]>,
  hashSync: bcrypt.hashSync as unknown as jest.Mock<string, [string, number]>,
};

function makeUser(id = 'user-id'): UserDocument {
  return { id, name: 'Ada', email: 'ada@example.com' } as UserDocument;
}

describe('AuthService', () => {
  let service: AuthService;
  let usersService: {
    create: jest.Mock;
    findByEmail: jest.Mock;
  };
  let jwtService: { signAsync: jest.Mock };

  beforeEach(() => {
    jest.clearAllMocks();
    bcryptMock.hashSync.mockReturnValue('dummy-hash');
    usersService = {
      create: jest.fn(),
      findByEmail: jest.fn(),
    };
    jwtService = { signAsync: jest.fn() };
    service = new AuthService(
      usersService as unknown as UsersService,
      jwtService as unknown as JwtService,
    );
    service.onModuleInit();
  });

  it('hashes the password before creating a user', async () => {
    const user = makeUser();
    bcryptMock.hash.mockResolvedValue('hashed-password');
    usersService.create.mockResolvedValue(user);

    const dto = {
      name: 'Ada',
      email: 'ada@example.com',
      password: 'Password1',
    } as RegisterDto;

    await expect(service.register(dto)).resolves.toBe(user);
    expect(bcryptMock.hash).toHaveBeenCalledWith(
      'Password1',
      BCRYPT_SALT_ROUNDS,
    );
    expect(usersService.create).toHaveBeenCalledWith({
      name: 'Ada',
      email: 'ada@example.com',
      password: 'hashed-password',
    });
  });

  it('propagates a duplicate email conflict', async () => {
    const conflict = new ConflictException('Email already registered');
    bcryptMock.hash.mockResolvedValue('hashed-password');
    usersService.create.mockRejectedValue(conflict);

    await expect(
      service.register({
        name: 'Ada',
        email: 'ada@example.com',
        password: 'Password1',
      } as RegisterDto),
    ).rejects.toBe(conflict);
  });

  it('returns a user and token for valid credentials', async () => {
    const user = { ...makeUser(), password: 'stored-hash' } as UserDocument;
    usersService.findByEmail.mockResolvedValue(user);
    bcryptMock.compare.mockResolvedValue(true);
    jwtService.signAsync.mockResolvedValue('jwt-token');

    await expect(
      service.login({
        email: 'ada@example.com',
        password: 'Password1',
      } as LoginDto),
    ).resolves.toEqual({ user, accessToken: 'jwt-token' });
    expect(jwtService.signAsync).toHaveBeenCalledWith({ sub: user.id });
  });

  it('uses the same invalid-credentials error for an unknown email', async () => {
    usersService.findByEmail.mockResolvedValue(null);
    bcryptMock.compare.mockResolvedValue(false);

    await expect(
      service.login({
        email: 'missing@example.com',
        password: 'Password1',
      } as LoginDto),
    ).rejects.toEqual(new UnauthorizedException('Invalid email or password'));
    expect(bcryptMock.compare).toHaveBeenCalledWith('Password1', 'dummy-hash');
  });

  it('uses the same invalid-credentials error for a wrong password', async () => {
    usersService.findByEmail.mockResolvedValue({
      ...makeUser(),
      password: 'stored-hash',
    });
    bcryptMock.compare.mockResolvedValue(false);

    await expect(
      service.login({
        email: 'ada@example.com',
        password: 'Wrongpass1',
      } as LoginDto),
    ).rejects.toEqual(new UnauthorizedException('Invalid email or password'));
  });
});

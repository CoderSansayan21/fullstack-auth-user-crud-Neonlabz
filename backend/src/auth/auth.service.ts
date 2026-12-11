import {
  Injectable,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { BCRYPT_SALT_ROUNDS } from './auth.constants';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { CreateUserData, UsersService } from '../users/users.service';
import { UserDocument } from '../users/user.schema';

export interface AuthenticatedUserResult {
  user: UserDocument;
  accessToken: string;
}

const INVALID_CREDENTIALS_MESSAGE = 'Invalid email or password';

@Injectable()
export class AuthService implements OnModuleInit {
  private dummyPasswordHash!: string;

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  onModuleInit(): void {
    this.dummyPasswordHash = bcrypt.hashSync(
      'dummy-password-that-is-never-used',
      BCRYPT_SALT_ROUNDS,
    );
  }

  async register(dto: RegisterDto): Promise<UserDocument> {
    const data: CreateUserData = {
      name: dto.name,
      email: dto.email,
      password: await bcrypt.hash(dto.password, BCRYPT_SALT_ROUNDS),
    };
    return this.usersService.create(data);
  }

  async login(dto: LoginDto): Promise<AuthenticatedUserResult> {
    const user = await this.usersService.findByEmail(dto.email, {
      withPassword: true,
    });
    const passwordHash = user?.password ?? this.dummyPasswordHash;
    const passwordMatches = await bcrypt.compare(dto.password, passwordHash);

    if (!user || !passwordMatches) {
      throw new UnauthorizedException(INVALID_CREDENTIALS_MESSAGE);
    }

    const accessToken = await this.jwtService.signAsync({ sub: user.id });
    return { user, accessToken };
  }
}

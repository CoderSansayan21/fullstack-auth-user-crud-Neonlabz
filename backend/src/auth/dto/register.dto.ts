import { TransformFnParams } from 'class-transformer';
import {
  IsByteLength,
  IsEmail,
  IsNotEmpty,
  IsString,
  Length,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Trim } from '../../common/transformers';
import { Transform } from 'class-transformer';
import {
  EMAIL_MAX_LENGTH,
  NAME_MAX_LENGTH,
  NAME_MIN_LENGTH,
} from '../../users/user.constants';

function lowercaseEmail({ value }: TransformFnParams): unknown {
  return typeof value === 'string' ? value.toLowerCase() : value;
}

export class RegisterDto {
  @Trim()
  @IsString({ message: 'Name must be a string' })
  @IsNotEmpty({ message: 'Name is required' })
  @Length(NAME_MIN_LENGTH, NAME_MAX_LENGTH, {
    message: 'Name must be between 2 and 50 characters',
  })
  name!: string;

  @Trim()
  @Transform(lowercaseEmail)
  @IsEmail({}, { message: 'Email must be a valid email address' })
  @MaxLength(EMAIL_MAX_LENGTH, {
    message: 'Email must be at most 254 characters',
  })
  email!: string;

  @IsString({ message: 'Password must be a string' })
  @IsNotEmpty({ message: 'Password is required' })
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @IsByteLength(0, 72, {
    message: 'Password must be at most 72 bytes long',
  })
  @Matches(/^(?=.*[A-Za-z])(?=.*\d).+$/, {
    message: 'Password must contain at least one letter and one number',
  })
  password!: string;
}

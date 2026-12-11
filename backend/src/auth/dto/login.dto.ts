import { Transform, TransformFnParams } from 'class-transformer';
import { IsByteLength, IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { Trim } from '../../common/transformers';

function lowercaseEmail({ value }: TransformFnParams): unknown {
  return typeof value === 'string' ? value.toLowerCase() : value;
}

export class LoginDto {
  @Trim()
  @Transform(lowercaseEmail)
  @IsEmail({}, { message: 'Email must be a valid email address' })
  email!: string;

  @IsString({ message: 'Password must be a string' })
  @IsNotEmpty({ message: 'Password is required' })
  @IsByteLength(0, 72, {
    message: 'Password must be at most 72 bytes long',
  })
  password!: string;
}

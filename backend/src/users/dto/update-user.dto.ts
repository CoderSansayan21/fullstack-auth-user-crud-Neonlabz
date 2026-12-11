import { Transform, TransformFnParams } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  MaxLength,
} from 'class-validator';
import { Trim } from '../../common/transformers';
import {
  EMAIL_MAX_LENGTH,
  NAME_MAX_LENGTH,
  NAME_MIN_LENGTH,
} from '../user.constants';

function lowercaseEmail({ value }: TransformFnParams): unknown {
  return typeof value === 'string' ? value.toLowerCase() : value;
}

export class UpdateUserDto {
  @IsOptional()
  @Trim()
  @IsString({ message: 'Name must be a string' })
  @IsNotEmpty({ message: 'Name is required' })
  @Length(NAME_MIN_LENGTH, NAME_MAX_LENGTH, {
    message: 'Name must be between 2 and 50 characters',
  })
  name?: string;

  @IsOptional()
  @Trim()
  @Transform(lowercaseEmail)
  @IsEmail({}, { message: 'Email must be a valid email address' })
  @MaxLength(EMAIL_MAX_LENGTH, {
    message: 'Email must be at most 254 characters',
  })
  email?: string;
}

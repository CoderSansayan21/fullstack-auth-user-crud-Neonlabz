import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import {
  EMAIL_MAX_LENGTH,
  NAME_MAX_LENGTH,
  NAME_MIN_LENGTH,
} from './user.constants';

export interface UserJson {
  _id?: unknown;
  id?: string;
  name?: string;
  email?: string;
  password?: string;
  __v?: unknown;
}

@Schema({
  timestamps: true,
  toJSON: {
    transform: (_document: unknown, ret: UserJson): UserJson => {
      if (ret._id !== undefined) {
        ret.id = String(ret._id);
      }
      delete ret._id;
      delete ret.__v;
      delete ret.password;
      return ret;
    },
  },
})
export class User {
  @Prop({
    required: true,
    trim: true,
    minlength: NAME_MIN_LENGTH,
    maxlength: NAME_MAX_LENGTH,
  })
  name!: string;

  @Prop({
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: EMAIL_MAX_LENGTH,
  })
  email!: string;

  @Prop({ required: true, select: false })
  password!: string;
}

export type UserDocument = HydratedDocument<User> & { id: string };

export const UserSchema = SchemaFactory.createForClass(User);

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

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
  @Prop({ required: true, trim: true, minlength: 2, maxlength: 50 })
  name!: string;

  @Prop({
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: 254,
  })
  email!: string;

  @Prop({ required: true, select: false })
  password!: string;
}

export type UserDocument = HydratedDocument<User> & { id: string };

export const UserSchema = SchemaFactory.createForClass(User);

import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { User, UserDocument } from './user.schema';

interface DuplicateKeyError {
  code: number;
}

export interface CreateUserData {
  name: string;
  email: string;
  password: string;
}

export interface FindByEmailOptions {
  withPassword: boolean;
}

function isDuplicateKeyError(error: unknown): error is DuplicateKeyError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code: unknown }).code === 11000
  );
}

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
  ) {}

  async create(data: CreateUserData): Promise<UserDocument> {
    try {
      const user = new this.userModel(data);
      return (await user.save()) as UserDocument;
    } catch (error: unknown) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictException('Email already registered');
      }
      throw error;
    }
  }

  findByEmail(
    email: string,
    options: FindByEmailOptions,
  ): Promise<UserDocument | null> {
    return this.userModel
      .findOne({ email })
      .select(options.withPassword ? '+password' : '-password')
      .exec() as Promise<UserDocument | null>;
  }

  findById(id: string): Promise<UserDocument | null> {
    if (!isValidObjectId(id)) {
      return Promise.resolve(null);
    }
    return this.userModel.findById(id).exec() as Promise<UserDocument | null>;
  }
}

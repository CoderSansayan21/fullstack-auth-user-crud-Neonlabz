import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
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

export interface FindAllUsersOptions {
  page: number;
  limit: number;
}

export interface UpdateUserData {
  name?: string;
  email?: string;
}

export interface FindAllUsersResult {
  data: UserDocument[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

function isDuplicateKeyError(error: unknown): error is DuplicateKeyError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code: unknown }).code === 11000
  );
}

export function mapUserWriteError(error: unknown): void {
  if (isDuplicateKeyError(error)) {
    throw new ConflictException('Email already registered');
  }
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
      mapUserWriteError(error);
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

  async findAll({
    page,
    limit,
  }: FindAllUsersOptions): Promise<FindAllUsersResult> {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.userModel
        .find({})
        .sort({ _id: -1 })
        .skip(skip)
        .limit(limit)
        .exec() as Promise<UserDocument[]>,
      this.userModel.countDocuments({}).exec(),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async update(id: string, data: UpdateUserData): Promise<UserDocument> {
    if (Object.keys(data).length === 0) {
      throw new BadRequestException('Provide at least one field to update');
    }

    try {
      const user = (await this.userModel
        .findByIdAndUpdate(
          id,
          { $set: data },
          { new: true, runValidators: true },
        )
        .exec()) as UserDocument | null;
      if (!user) {
        throw new NotFoundException('User not found');
      }
      return user;
    } catch (error: unknown) {
      mapUserWriteError(error);
      throw error;
    }
  }

  async remove(id: string): Promise<UserDocument> {
    const user = (await this.userModel
      .findByIdAndDelete(id)
      .exec()) as UserDocument | null;
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }
}

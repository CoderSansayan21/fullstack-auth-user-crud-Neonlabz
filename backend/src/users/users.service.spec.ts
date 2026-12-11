import 'reflect-metadata';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Model } from 'mongoose';
import { User } from './user.schema';
import { UsersService } from './users.service';

describe('UsersService', () => {
  it('maps duplicate key errors to a conflict', async () => {
    const save = jest.fn().mockRejectedValue({ code: 11000 });
    const model = jest
      .fn()
      .mockImplementation(() => ({ save })) as unknown as Model<User>;
    const service = new UsersService(model);

    await expect(
      service.create({
        name: 'Ada',
        email: 'ada@example.com',
        password: 'hash',
      }),
    ).rejects.toEqual(new ConflictException('Email already registered'));
  });

  it('rethrows non-duplicate create errors', async () => {
    const error = new Error('database unavailable');
    const model = jest.fn().mockImplementation(() => ({
      save: jest.fn().mockRejectedValue(error),
    })) as unknown as Model<User>;
    const service = new UsersService(model);

    await expect(
      service.create({
        name: 'Ada',
        email: 'ada@example.com',
        password: 'hash',
      }),
    ).rejects.toBe(error);
  });

  it('returns null for an invalid id without querying', async () => {
    const findById = jest.fn();
    const service = new UsersService({ findById } as unknown as Model<User>);

    await expect(service.findById('not-an-object-id')).resolves.toBeNull();
    expect(findById).not.toHaveBeenCalled();
  });

  it('selects the password only when requested', async () => {
    const noPasswordQuery = {
      select: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue(null),
    };
    const withPasswordQuery = {
      select: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue(null),
    };
    const findOne = jest
      .fn()
      .mockReturnValueOnce(noPasswordQuery)
      .mockReturnValueOnce(withPasswordQuery);
    const service = new UsersService({ findOne } as unknown as Model<User>);

    await service.findByEmail('ada@example.com', { withPassword: false });
    await service.findByEmail('ada@example.com', { withPassword: true });

    expect(noPasswordQuery.select).toHaveBeenCalledWith('-password');
    expect(withPasswordQuery.select).toHaveBeenCalledWith('+password');
  });

  it('finds a sorted page and computes pagination metadata', async () => {
    const data = [{ id: 'user-id' }];
    const query = {
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue(data),
    };
    const model = {
      find: jest.fn().mockReturnValue(query),
      countDocuments: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(21),
      }),
    } as unknown as Model<User>;
    const service = new UsersService(model);

    await expect(service.findAll({ page: 3, limit: 10 })).resolves.toEqual({
      data,
      meta: { total: 21, page: 3, limit: 10, totalPages: 3 },
    });
    expect(query.sort).toHaveBeenCalledWith({ _id: -1 });
    expect(query.skip).toHaveBeenCalledWith(20);
    expect(query.limit).toHaveBeenCalledWith(10);
  });

  it('returns an empty page with zero total pages for an empty collection', async () => {
    const query = {
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue([]),
    };
    const model = {
      find: jest.fn().mockReturnValue(query),
      countDocuments: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(0),
      }),
    } as unknown as Model<User>;

    await expect(
      new UsersService(model).findAll({ page: 2, limit: 10 }),
    ).resolves.toEqual({
      data: [],
      meta: { total: 0, page: 2, limit: 10, totalPages: 0 },
    });
  });

  it('updates atomically with validators and maps duplicate email errors', async () => {
    const updatedUser = { id: 'user-id' };
    const query = { exec: jest.fn().mockResolvedValue(updatedUser) };
    const findByIdAndUpdate = jest.fn().mockReturnValue(query);
    const service = new UsersService({
      findByIdAndUpdate,
    } as unknown as Model<User>);

    await expect(service.update('user-id', { name: 'Grace' })).resolves.toBe(
      updatedUser,
    );
    expect(findByIdAndUpdate).toHaveBeenCalledWith(
      'user-id',
      { $set: { name: 'Grace' } },
      { new: true, runValidators: true },
    );

    query.exec.mockRejectedValue({ code: 11000 });
    await expect(
      service.update('user-id', { email: 'used@example.com' }),
    ).rejects.toEqual(new ConflictException('Email already registered'));
  });

  it('rejects empty updates and missing updated users', async () => {
    const exec = jest.fn().mockResolvedValue(null);
    const service = new UsersService({
      findByIdAndUpdate: jest.fn().mockReturnValue({ exec }),
    } as unknown as Model<User>);

    await expect(service.update('user-id', {})).rejects.toEqual(
      new BadRequestException('Provide at least one field to update'),
    );
    await expect(service.update('user-id', { name: 'Grace' })).rejects.toEqual(
      new NotFoundException('User not found'),
    );
  });

  it('throws not found when removing a missing user', async () => {
    const service = new UsersService({
      findByIdAndDelete: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      }),
    } as unknown as Model<User>);

    await expect(service.remove('user-id')).rejects.toEqual(
      new NotFoundException('User not found'),
    );
  });
});

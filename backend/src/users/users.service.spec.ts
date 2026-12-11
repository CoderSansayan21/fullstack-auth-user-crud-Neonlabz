import 'reflect-metadata';
import { ConflictException } from '@nestjs/common';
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
});

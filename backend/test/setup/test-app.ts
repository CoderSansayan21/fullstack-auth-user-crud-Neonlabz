import { INestApplication } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { Connection, Model } from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { configureApp } from '../../src/app.setup';
import { User } from '../../src/users/user.schema';

export interface TestAppContext {
  app: INestApplication;
  userModel: Model<User>;
  clearUsers: () => Promise<void>;
  close: () => Promise<void>;
}

export async function createTestApp(): Promise<TestAppContext> {
  const mongoServer = await MongoMemoryServer.create();
  process.env.NODE_ENV = 'test';
  process.env.PORT = '3001';
  process.env.MONGODB_URI = mongoServer.getUri();
  process.env.FRONTEND_URL = 'http://localhost:3000';
  process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters-long';
  process.env.JWT_EXPIRES_IN_SECONDS = '3600';

  const { AppModule } = await import('../../src/app.module');

  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  const app = moduleRef.createNestApplication<NestExpressApplication>();
  configureApp(app);
  await app.init();

  const userModel = app.get<Model<User>>(getModelToken(User.name));
  await userModel.init();
  const connection = app.get<Connection>(getConnectionToken());

  return {
    app,
    userModel,
    clearUsers: async () => {
      await userModel.deleteMany({}).exec();
    },
    close: async () => {
      await app.close();
      if (connection.readyState !== 0) {
        await connection.close();
      }
      await mongoServer.stop();
    },
  };
}

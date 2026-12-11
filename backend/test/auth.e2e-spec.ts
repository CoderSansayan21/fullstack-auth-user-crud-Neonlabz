import request, { Agent } from 'supertest';
import { INestApplication } from '@nestjs/common';
import { createTestApp, TestAppContext } from './setup/test-app';

interface UserResponse {
  id: string;
  name: string;
  email: string;
  password?: string;
  accessToken?: string;
}

describe('authentication (e2e)', () => {
  let context: TestAppContext;
  let app: INestApplication;

  beforeAll(async () => {
    context = await createTestApp();
    app = context.app;
  });

  beforeEach(async () => {
    await context.clearUsers();
  });

  afterAll(async () => {
    await context.close();
  });

  async function register(email = 'ada@example.com', name = 'Ada Lovelace') {
    return request(app.getHttpServer())
      .post('/auth/register')
      .send({ name, email, password: 'Password1' });
  }

  async function loggedInAgent(
    email = 'ada@example.com',
    name = 'Ada Lovelace',
  ): Promise<{ agent: Agent; user: UserResponse }> {
    const registration = await register(email, name);
    const agent = request.agent(app.getHttpServer());
    await agent.post('/auth/login').send({ email, password: 'Password1' });
    return { agent, user: registration.body as UserResponse };
  }

  it('registers without returning password', async () => {
    const response = await register();

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
    });
    expect(response.body.password).toBeUndefined();
  });

  it('rejects duplicate email regardless of case', async () => {
    await register();
    const response = await register('ADA@EXAMPLE.COM');

    expect(response.status).toBe(409);
    expect(response.body.message).toBe('Email already registered');
  });

  it('allows exactly one of two parallel duplicate registrations', async () => {
    const responses = await Promise.all([
      register('parallel@example.com'),
      register('PARALLEL@example.com'),
    ]);

    expect(responses.map((response) => response.status).sort()).toEqual([201, 409]);
  });

  it('rejects invalid registration bodies', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        name: 'A',
        email: 'not-an-email',
        password: 'weak',
        extra: true,
      });

    expect(response.status).toBe(400);
  });

  it('logs in with an HttpOnly access_token cookie and no token in the body', async () => {
    await register();
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'ADA@EXAMPLE.COM', password: 'Password1' });

    expect(response.status).toBe(200);
    expect(response.headers['set-cookie']).toEqual(
      expect.arrayContaining([expect.stringMatching(/^access_token=.*HttpOnly/i)]),
    );
    expect(response.body.password).toBeUndefined();
    expect(response.body.accessToken).toBeUndefined();
  });

  it('uses the same unauthorized response for unknown and wrong credentials', async () => {
    await register();
    const wrongPassword = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'ada@example.com', password: 'Wrongpass1' });
    const unknownEmail = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'missing@example.com', password: 'Wrongpass1' });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body).toEqual(unknownEmail.body);
  });

  it('supports me with the cookie and rejects it without the cookie', async () => {
    const { agent } = await loggedInAgent();
    const authenticated = await agent.get('/auth/me');
    const unauthenticated = await request(app.getHttpServer()).get('/auth/me');

    expect(authenticated.status).toBe(200);
    expect(authenticated.body.email).toBe('ada@example.com');
    expect(authenticated.body.password).toBeUndefined();
    expect(unauthenticated.status).toBe(401);
  });

  it('logs out idempotently and invalidates the agent cookie', async () => {
    const { agent } = await loggedInAgent();
    expect((await agent.get('/auth/me')).status).toBe(200);

    const logout = await agent.post('/auth/logout');
    expect(logout.status).toBe(204);
    expect(logout.text).toBe('');
    expect(logout.headers['set-cookie']).toEqual(
      expect.arrayContaining([expect.stringMatching(/^access_token=;.*Expires=/i)]),
    );
    expect((await agent.get('/auth/me')).status).toBe(401);
    expect((await request(app.getHttpServer()).post('/auth/logout')).status).toBe(204);
  });
});

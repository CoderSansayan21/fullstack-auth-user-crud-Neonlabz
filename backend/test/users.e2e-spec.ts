import request, { Agent } from 'supertest';
import { INestApplication } from '@nestjs/common';
import { createTestApp, TestAppContext } from './setup/test-app';

interface UserResponse {
  id: string;
  name: string;
  email: string;
  password?: string;
}

interface UserListResponse {
  data: UserResponse[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

describe('users (e2e)', () => {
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

  async function registerAndLogin(
    email: string,
    name: string,
  ): Promise<{ agent: Agent; user: UserResponse }> {
    const registration = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ name, email, password: 'Password1' });
    const agent = request.agent(app.getHttpServer());
    await agent.post('/auth/login').send({ email, password: 'Password1' });
    return { agent, user: registration.body as UserResponse };
  }

  it('requires authentication for every users route', async () => {
    const id = '507f1f77bcf86cd799439011';
    const responses = await Promise.all([
      request(app.getHttpServer()).get('/users'),
      request(app.getHttpServer()).get(`/users/${id}`),
      request(app.getHttpServer()).patch(`/users/${id}`).send({ name: 'New Name' }),
      request(app.getHttpServer()).delete(`/users/${id}`),
    ]);

    expect(responses.map((response) => response.status)).toEqual([401, 401, 401, 401]);
  });

  it('lists users with pagination and newest-first ordering', async () => {
    const names = ['One User', 'Two User', 'Three User'];
    for (const [index, name] of names.entries()) {
      await registerAndLogin(`user${index}@example.com`, name);
    }
    const { agent } = await registerAndLogin('viewer@example.com', 'Viewer User');

    const firstPage = await agent.get('/users?page=1&limit=2');
    const secondPage = await agent.get('/users?page=2&limit=2');

    expect(firstPage.status).toBe(200);
    expect((firstPage.body as UserListResponse).meta).toEqual({
      total: 4,
      page: 1,
      limit: 2,
      totalPages: 2,
    });
    expect((firstPage.body as UserListResponse).data.map((user) => user.name)).toEqual([
      'Viewer User',
      'Three User',
    ]);
    expect((secondPage.body as UserListResponse).data.map((user) => user.name)).toEqual([
      'Two User',
      'One User',
    ]);
    expect(JSON.stringify(firstPage.body)).not.toContain('password');
  });

  it('rejects invalid pagination and returns an empty page beyond the end', async () => {
    const { agent } = await registerAndLogin('viewer@example.com', 'Viewer User');
    for (const query of ['limit=51', 'limit=0', 'page=0', 'page=abc']) {
      expect((await agent.get(`/users?${query}`)).status).toBe(400);
    }
    const response = await agent.get('/users?page=2&limit=10');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      data: [],
      meta: { total: 1, page: 2, limit: 10, totalPages: 1 },
    });
  });

  it('gets users and handles malformed or missing ids', async () => {
    const { agent, user } = await registerAndLogin('viewer@example.com', 'Viewer User');
    expect((await agent.get(`/users/${user.id}`)).status).toBe(200);
    expect((await agent.get('/users/not-an-id')).status).toBe(400);
    expect((await agent.get('/users/507f1f77bcf86cd799439011')).status).toBe(404);
  });

  it('updates only the current user and normalizes email', async () => {
    const { agent, user } = await registerAndLogin('viewer@example.com', 'Viewer User');
    const response = await agent
      .patch(`/users/${user.id}`)
      .send({ name: 'Updated User', email: 'UPDATED@EXAMPLE.COM' });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ name: 'Updated User', email: 'updated@example.com' });
    expect(response.body.password).toBeUndefined();
    expect(
      (await agent.patch(`/users/${user.id}`).send({ email: 'updated@example.com' })).status,
    ).toBe(200);
  });

  it('rejects invalid and empty updates', async () => {
    const { agent, user } = await registerAndLogin('viewer@example.com', 'Viewer User');
    expect((await agent.patch(`/users/${user.id}`).send({})).status).toBe(400);
    for (const body of [{ password: 'Password2' }, { role: 'admin' }, { id: user.id }]) {
      expect((await agent.patch(`/users/${user.id}`).send(body)).status).toBe(400);
    }
  });

  it('rejects duplicate email updates', async () => {
    const { agent, user } = await registerAndLogin('viewer@example.com', 'Viewer User');
    await registerAndLogin('other@example.com', 'Other User');

    const response = await agent
      .patch(`/users/${user.id}`)
      .send({ email: 'OTHER@EXAMPLE.COM' });
    expect(response.status).toBe(409);
    expect(response.body.message).toBe('Email already registered');
  });

  it('forbids updating another user before touching the database', async () => {
    const { agent } = await registerAndLogin('viewer@example.com', 'Viewer User');
    const other = await registerAndLogin('other@example.com', 'Other User');

    const response = await agent
      .patch(`/users/${other.user.id}`)
      .send({ name: 'Should Not Change' });
    expect(response.status).toBe(403);
    expect((await agent.get(`/users/${other.user.id}`)).body.name).toBe('Other User');
  });

  it('deletes only the current user, clears the cookie, and invalidates the token', async () => {
    const { agent, user } = await registerAndLogin('viewer@example.com', 'Viewer User');
    const other = await registerAndLogin('other@example.com', 'Other User');

    expect((await agent.delete(`/users/${other.user.id}`)).status).toBe(403);
    expect((await agent.get(`/users/${other.user.id}`)).status).toBe(200);

    const deleted = await agent.delete(`/users/${user.id}`);
    expect(deleted.status).toBe(204);
    expect(deleted.text).toBe('');
    expect(deleted.headers['set-cookie']).toEqual(
      expect.arrayContaining([expect.stringMatching(/^access_token=;.*Expires=/i)]),
    );
    expect((await agent.get('/auth/me')).status).toBe(401);
    expect((await request(app.getHttpServer()).post('/auth/login').send({
      email: 'viewer@example.com',
      password: 'Password1',
    })).status).toBe(401);
    expect((await other.agent.get('/users')).status).toBe(200);
    expect((await other.agent.get(`/users/${user.id}`)).status).toBe(404);
  });

  it('supports the complete register, login, me, list, get, update, delete flow', async () => {
    const email = 'flow@example.com';
    const registration = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ name: 'Flow User', email, password: 'Password1' });
    const agent = request.agent(app.getHttpServer());
    expect(registration.status).toBe(201);
    expect((await agent.post('/auth/login').send({ email, password: 'Password1' })).status).toBe(200);
    expect((await agent.get('/auth/me')).status).toBe(200);
    expect((await agent.get('/users')).status).toBe(200);
    const id = (registration.body as UserResponse).id;
    expect((await agent.get(`/users/${id}`)).status).toBe(200);
    expect((await agent.patch(`/users/${id}`).send({ name: 'Flow Updated' })).status).toBe(200);
    expect((await agent.delete(`/users/${id}`)).status).toBe(204);
    expect((await agent.get('/auth/me')).status).toBe(401);
  });
});

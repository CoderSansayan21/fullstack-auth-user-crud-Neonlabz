import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.stubEnv('NEXT_PUBLIC_API_URL', 'http://localhost:3001');

const { deleteUser, getUser, listUsers, updateUser } = await import('./users-api');

describe('users api', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('builds the list query and forwards its signal', async () => {
    const controller = new AbortController();
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ data: [], meta: { total: 0, page: 2, limit: 10, totalPages: 0 } }), { status: 200 }),
    );

    await listUsers({ page: 2, limit: 10 }, controller.signal);
    expect(fetchMock).toHaveBeenCalledWith('http://localhost:3001/users?page=2&limit=10', expect.objectContaining({ signal: controller.signal }));
  });

  it('builds get, update, and delete requests', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify({ id: '1' }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ id: '1' }), { status: 200 }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    const controller = new AbortController();

    await getUser('abc', controller.signal);
    await updateUser('abc', { name: 'Updated' });
    await deleteUser('abc');

    expect(fetchMock.mock.calls[0]?.[0]).toBe('http://localhost:3001/users/abc');
    expect(fetchMock.mock.calls[0]?.[1]).toEqual(expect.objectContaining({ signal: controller.signal }));
    expect(fetchMock.mock.calls[1]?.[1]).toEqual(expect.objectContaining({
      method: 'PATCH',
      body: JSON.stringify({ name: 'Updated' }),
    }));
    expect(fetchMock.mock.calls[2]?.[1]).toEqual(expect.objectContaining({ method: 'DELETE' }));
  });
});

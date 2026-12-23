import apiService from './api.service';

afterEach(() => jest.restoreAllMocks());

test('login rejection preserves the API error message', async () => {
  const originalFetch = global.fetch;
  global.fetch = jest.fn().mockResolvedValue({ status: 401, ok: false, json: async () => ({ message: 'Invalid credentials' }) });
  try {
    await expect(apiService.post('/auth/login', { phone_number: '1234567890', password: 'test' })).rejects.toThrow('Invalid credentials');
  } finally {
    global.fetch = originalFetch;
  }
});

test('loads every page of records without losing the supplied filters', async () => {
  const get = jest.spyOn(apiService, 'get')
    .mockResolvedValueOnce({ data: { users: [{ user_id: 1 }], pagination: { totalPages: 2 } } })
    .mockResolvedValueOnce({ data: { users: [{ user_id: 2 }], pagination: { totalPages: 2 } } });
  await expect(apiService.getAllPages('/admin/users', 'users', { status: 'active' })).resolves.toEqual([{ user_id: 1 }, { user_id: 2 }]);
  expect(get).toHaveBeenNthCalledWith(1, '/admin/users', { status: 'active', page: 1, limit: 500 });
  expect(get).toHaveBeenNthCalledWith(2, '/admin/users', { status: 'active', page: 2, limit: 500 });
});

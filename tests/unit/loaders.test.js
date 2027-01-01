import { beforeEach, expect, jest, test } from '@jest/globals';
import { Op } from 'sequelize';

const userFindAll = jest.fn();
const profileFindAll = jest.fn();

jest.unstable_mockModule('../../src/db/models/index.js', () => ({
  User: { findAll: userFindAll },
  UserProfile: { findAll: profileFindAll },
}));

const { createLoaders } = await import('../../src/graphql/loaders/index.js');

beforeEach(() => {
  jest.resetAllMocks();
});

test('createLoaders exposes the user and profile loaders', () => {
  const loaders = createLoaders();

  expect(typeof loaders.userByIdLoader.load).toBe('function');
  expect(typeof loaders.profileByUserIdLoader.load).toBe('function');
});

test('batches user requests in one query and preserves requested order', async () => {
  const users = [{ id: 3 }, { id: 1 }, { id: 2 }];
  userFindAll.mockResolvedValue(users);
  const { userByIdLoader } = createLoaders();

  const results = await Promise.all([
    userByIdLoader.load(1),
    userByIdLoader.load(2),
    userByIdLoader.load(3),
  ]);

  expect(userFindAll).toHaveBeenCalledTimes(1);
  expect(userFindAll).toHaveBeenCalledWith({
    where: { id: { [Op.in]: [1, 2, 3] } },
    attributes: ['id'],
  });
  expect(results).toEqual([{ id: 1 }, { id: 2 }, { id: 3 }]);
  expect(results[0]).toBe(users[1]);
  expect(results[1]).toBe(users[2]);
  expect(results[2]).toBe(users[0]);
});

test('handles string/number IDs and repeated IDs without fetching passwordHash', async () => {
  const user = { id: 5 };
  userFindAll.mockResolvedValue([user]);
  const { userByIdLoader } = createLoaders();

  const results = await Promise.all([
    userByIdLoader.load('5'),
    userByIdLoader.load(5),
    userByIdLoader.load('5'),
  ]);

  expect(userFindAll).toHaveBeenCalledTimes(1);
  expect(userFindAll.mock.calls[0][0]).toEqual({
    where: { id: { [Op.in]: [5, 5] } },
    attributes: ['id'],
  });
  expect(userFindAll.mock.calls[0][0].attributes).not.toContain('passwordHash');
  expect(results).toEqual([user, user, user]);
  expect(results[0]).toBe(user);
  expect(results[1]).toBe(user);
  expect(results[2]).toBe(user);
});

test('returns null for missing users in the requested positions', async () => {
  const user = { id: 1 };
  userFindAll.mockResolvedValue([user]);
  const { userByIdLoader } = createLoaders();

  const results = await Promise.all([
    userByIdLoader.load(1),
    userByIdLoader.load(2),
    userByIdLoader.load(3),
  ]);

  expect(userFindAll).toHaveBeenCalledTimes(1);
  expect(userFindAll.mock.calls[0][0]).toEqual({
    where: { id: { [Op.in]: [1, 2, 3] } },
    attributes: ['id'],
  });
  expect(results).toEqual([user, null, null]);
});

test('caches within one request and isolates cache between requests', async () => {
  userFindAll.mockResolvedValue([{ id: 1 }]);
  const firstRequestLoaders = createLoaders();

  await firstRequestLoaders.userByIdLoader.load(1);
  await firstRequestLoaders.userByIdLoader.load(1);
  expect(userFindAll).toHaveBeenCalledTimes(1);

  const secondRequestLoaders = createLoaders();
  await secondRequestLoaders.userByIdLoader.load(1);
  expect(userFindAll).toHaveBeenCalledTimes(2);
  expect(userFindAll.mock.calls[1][0].where.id[Op.in]).toEqual([1]);
});

test('preserves the existing profileByUserIdLoader behavior', async () => {
  profileFindAll.mockResolvedValue([
    { userId: 2, displayName: 'Maria' },
    { userId: 1, displayName: 'Alex' },
  ]);
  const { profileByUserIdLoader } = createLoaders();

  const results = await Promise.all([
    profileByUserIdLoader.load(1),
    profileByUserIdLoader.load(2),
  ]);

  expect(profileFindAll).toHaveBeenCalledTimes(1);
  expect(profileFindAll).toHaveBeenCalledWith({
    where: { userId: { [Op.in]: [1, 2] } },
  });
  expect(results).toEqual([
    { userId: 1, displayName: 'Alex' },
    { userId: 2, displayName: 'Maria' },
  ]);
});

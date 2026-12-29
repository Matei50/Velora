import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { afterAll, afterEach, beforeAll, expect, test } from '@jest/globals';
import request from 'supertest';
import app from '../../src/app.js';
import { sequelize, User } from '../../src/db/models/index.js';

const REGISTER = `
  mutation Register($input: RegisterInput!) {
    register(input: $input) { id }
  }
`;

const LOGIN = `
  mutation Login($input: LoginInput!) {
    login(input: $input) { token }
  }
`;

const FOLLOW = `
  mutation FollowUser($targetUserId: ID!) {
    followUser(targetUserId: $targetUserId)
  }
`;

const UNFOLLOW = `
  mutation UnfollowUser($targetUserId: ID!) {
    unfollowUser(targetUserId: $targetUserId)
  }
`;

const FOLLOWING = 'query MyFollowing { myFollowing { id } }';
const FOLLOWERS = 'query MyFollowers { myFollowers { id } }';

const testEmails = [];

beforeAll(async () => {
  const [databases] = await sequelize.query('PRAGMA database_list');
  const main = databases.find(db => db.name === 'main');

  expect(process.env.NODE_ENV).toBe('test');
  expect(main?.file).toBeTruthy();
  expect(resolve(main.file)).toBe(resolve('data/test.sqlite'));
});

afterEach(async () => {
  for (const email of testEmails.splice(0)) {
    await User.destroy({ where: { email } });
  }
});

afterAll(async () => {
  await sequelize.close();
});

function graphqlRequest(query, variables = {}, token) {
  const req = request(app).post('/graphql');

  if (token) {
    req.set('Authorization', `Bearer ${token}`);
  }

  return req.send({ query, variables }).expect(200);
}

function expectError(response, field, code, message) {
  expect(response.body.data).toBeNull();
  expect(response.body.errors).toHaveLength(1);
  expect(response.body.errors[0]).toMatchObject({
    path: [field],
    message,
    extensions: { code },
  });
}

async function createUser() {
  const email = `follow-${randomUUID()}@example.test`;
  const password = 'VeloraTestV08!';
  testEmails.push(email);

  const register = await graphqlRequest(REGISTER, {
    input: { email, password, displayName: 'Alex' },
  });

  expect(register.body.errors).toBeUndefined();
  const id = register.body.data.register.id;
  expect(id).toBeDefined();

  const login = await graphqlRequest(LOGIN, {
    input: { email, password },
  });

  expect(login.body.errors).toBeUndefined();
  const token = login.body.data.login.token;
  expect(token).toMatch(/\S/);

  return { id: String(id), token };
}

async function listIds(query, field, token) {
  const response = await graphqlRequest(query, {}, token);
  expect(response.body.errors).toBeUndefined();
  return response.body.data[field].map(user => String(user.id));
}

test('Follow and unfollow update both lists in the correct direction', async () => {
  const a = await createUser();
  const b = await createUser();

  const follow = await graphqlRequest(FOLLOW, { targetUserId: b.id }, a.token);
  expect(follow.body.errors).toBeUndefined();
  expect(follow.body.data.followUser).toBe(true);

  expect(await listIds(FOLLOWING, 'myFollowing', a.token)).toEqual([b.id]);
  expect(await listIds(FOLLOWERS, 'myFollowers', b.token)).toEqual([a.id]);
  expect(await listIds(FOLLOWERS, 'myFollowers', a.token)).toEqual([]);
  expect(await listIds(FOLLOWING, 'myFollowing', b.token)).toEqual([]);

  const unfollow = await graphqlRequest(UNFOLLOW, { targetUserId: b.id }, a.token);
  expect(unfollow.body.errors).toBeUndefined();
  expect(unfollow.body.data.unfollowUser).toBe(true);

  expect(await listIds(FOLLOWING, 'myFollowing', a.token)).toEqual([]);
  expect(await listIds(FOLLOWERS, 'myFollowers', b.token)).toEqual([]);
});

test('FollowUser rejects following yourself', async () => {
  const a = await createUser();
  const response = await graphqlRequest(FOLLOW, { targetUserId: a.id }, a.token);

  expectError(response, 'followUser', 'BAD_USER_INPUT', 'You can not follow yourself.');
});

test('FollowUser rejects a duplicate follow', async () => {
  const a = await createUser();
  const b = await createUser();
  const variables = { targetUserId: b.id };

  const first = await graphqlRequest(FOLLOW, variables, a.token);
  expect(first.body.errors).toBeUndefined();
  expect(first.body.data.followUser).toBe(true);

  const duplicate = await graphqlRequest(FOLLOW, variables, a.token);
  expectError(duplicate, 'followUser', 'BAD_USER_INPUT', 'You already follow this user.');
  expect(await listIds(FOLLOWING, 'myFollowing', a.token)).toEqual([b.id]);
});

test('FollowUser returns NOT_FOUND for a deleted user', async () => {
  const a = await createUser();
  const b = await createUser();
  expect(await User.destroy({ where: { id: b.id } })).toBe(1);

  const response = await graphqlRequest(FOLLOW, { targetUserId: b.id }, a.token);
  expectError(response, 'followUser', 'NOT_FOUND', 'User not found.');
});

test('UnfollowUser rejects a missing relationship', async () => {
  const a = await createUser();
  const b = await createUser();

  const response = await graphqlRequest(UNFOLLOW, { targetUserId: b.id }, a.token);
  expectError(response, 'unfollowUser', 'NOT_FOUND', 'You do not follow this user.');
});

test.each([
  ['followUser', FOLLOW],
  ['unfollowUser', UNFOLLOW],
])('%s rejects an invalid user ID', async (field, query) => {
  const a = await createUser();
  const response = await graphqlRequest(query, { targetUserId: 'abc' }, a.token);

  expectError(response, field, 'BAD_USER_INPUT', 'Invalid user ID.');
});

test.each([
  ['followUser', FOLLOW, { targetUserId: '1' }],
  ['unfollowUser', UNFOLLOW, { targetUserId: '1' }],
  ['myFollowing', FOLLOWING, {}],
  ['myFollowers', FOLLOWERS, {}],
])('%s rejects a request without a token', async (field, query, variables) => {
  const response = await graphqlRequest(query, variables);
  expectError(response, field, 'UNAUTHENTICATED', 'You must be logged in.');
});
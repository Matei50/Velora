import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { afterAll, afterEach, beforeAll, expect, test } from '@jest/globals';
import request from 'supertest';
import app from '../../src/app.js';
import { sequelize, User } from '../../src/db/models/index.js';

const testEmails = [];

beforeAll(async () => {
  expect(process.env.NODE_ENV).toBe('test');

  const [databases] = await sequelize.query('PRAGMA database_list');
  const main = databases.find(db => db.name === 'main');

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

async function graphqlRequest(query, variables = {}, token) {
  const req = request(app).post('/graphql');

  if (token) {
    req.set('Authorization', `Bearer ${token}`);
  }

  const response = await req.send({ query, variables }).expect(200);

  expect(response.body.errors).toBeUndefined();
  return response.body.data;
}

async function createUser(displayName) {
  const email = `flow-a-${randomUUID()}@example.test`;
  const password = 'VeloraTestV08!';
  testEmails.push(email);

  const { register } = await graphqlRequest(
    `mutation Register($input: RegisterInput!) {
      register(input: $input) { id email role }
    }`,
    { input: { email, password, displayName } },
  );

  expect(register).toMatchObject({ email, role: 'user' });
  expect(register.id).toBeDefined();

  const { login } = await graphqlRequest(
    `mutation Login($input: LoginInput!) {
      login(input: $input) { token }
    }`,
    { input: { email, password } },
  );

  expect(login.token).toMatch(/\S/);

  return { id: String(register.id), token: login.token };
}

test('Flow A: register, login, update profile and follow another user', async () => {
  const alex = await createUser('Alex');
  const runner = await createUser('Maria');

  const { updateMyProfile } = await graphqlRequest(
    `mutation UpdateMyProfile($input: ProfileInput!) {
      updateMyProfile(input: $input) { displayName city }
    }`,
    { input: { city: 'Pitești' } },
    alex.token,
  );

  expect(updateMyProfile).toEqual({
    displayName: 'Alex',
    city: 'Pitești',
  });

  const { followUser } = await graphqlRequest(
    `mutation FollowUser($targetUserId: ID!) {
      followUser(targetUserId: $targetUserId)
    }`,
    { targetUserId: runner.id },
    alex.token,
  );

  expect(followUser).toBe(true);

  const { myFollowing } = await graphqlRequest(
    `query MyFollowing {
      myFollowing {
        id
        profile { displayName city }
      }
    }`,
    {},
    alex.token,
  );

  expect(myFollowing).toEqual([
    {
      id: runner.id,
      profile: { displayName: 'Maria', city: null },
    },
  ]);

  const { myFollowers } = await graphqlRequest(
    `query MyFollowers {
      myFollowers {
        id
        profile { displayName city }
      }
    }`,
    {},
    runner.token,
  );

  expect(myFollowers).toEqual([
    {
      id: alex.id,
      profile: { displayName: 'Alex', city: 'Pitești' },
    },
  ]);
});
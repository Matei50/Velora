import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { afterAll, beforeAll, expect, test } from '@jest/globals';
import request from 'supertest';
import app from '../../src/app.js';
import { sequelize, User, UserProfile } from '../../src/db/models/index.js';

const REGISTER = `
  mutation Register($input: RegisterInput!) {
    register(input: $input) { id email }
  }
`;

const LOGIN = `
  mutation Login($input: LoginInput!) {
    login(input: $input) { token }
  }
`;

const USER_PROFILE = `
  query UserProfile($userId: ID!) {
    userProfile(userId: $userId) { displayName bio imageUrl city }
  }
`;

const UPDATE_PROFILE = `
  mutation UpdateMyProfile($input: ProfileInput!) {
    updateMyProfile(input: $input) { displayName bio imageUrl city }
  }
`;

beforeAll(async () => {
  const [databases] = await sequelize.query('PRAGMA database_list');
  const main = databases.find(db => db.name === 'main');

  expect(process.env.NODE_ENV).toBe('test');
  expect(main?.file).toBeTruthy();
  expect(resolve(main.file)).toBe(resolve('data/test.sqlite'));
});

afterAll(async () => {
  await sequelize.close();
});

function graphqlRequest(query, variables, token) {
  const req = request(app).post('/graphql');

  if (token) {
    req.set('Authorization', `Bearer ${token}`);
  }

  return req.send({ query, variables }).expect(200);
}

function expectGraphQLError(response, field, code, message) {
  expect(response.body.data).toBeNull();
  expect(response.body.errors).toHaveLength(1);
  expect(response.body.errors[0]).toMatchObject({
    path: [field],
    message,
    extensions: { code },
  });
}

async function withAuthenticatedUser(runTest) {
  const email = `profile-${randomUUID()}@example.test`;
  const password = 'VeloraTestV08!';

  try {
    const register = await graphqlRequest(REGISTER, {
      input: { email, password, displayName: 'Alex' },
    });

    expect(register.body.errors).toBeUndefined();
    const userId = register.body.data.register.id;
    expect(userId).toBeDefined();

    const login = await graphqlRequest(LOGIN, {
      input: { email, password },
    });

    expect(login.body.errors).toBeUndefined();
    const token = login.body.data.login.token;
    expect(token).toMatch(/\S/);

    await runTest({ userId, token });
  } finally {
    await User.destroy({ where: { email } });
  }
}

test('UpdateMyProfile saves changes and UserProfile returns them', async () => {
  await withAuthenticatedUser(async ({ userId, token }) => {
    const input = {
      displayName: '  Alex Popescu  ',
      city: 'București',
      bio: 'Alerg în weekend.',
      imageUrl: 'https://example.test/avatar.png',
      age: 21,
    };

    const { age, ...publicFields } = input;
    const expected = { ...publicFields, displayName: 'Alex Popescu' };

    const updated = await graphqlRequest(UPDATE_PROFILE, { input }, token);

    expect(updated.body.errors).toBeUndefined();
    expect(updated.body.data.updateMyProfile).toEqual(expected);

    const read = await graphqlRequest(USER_PROFILE, { userId });

    expect(read.body.errors).toBeUndefined();
    expect(read.body.data.userProfile).toEqual(expected);

    // Age is an input field, but UserProfile does not expose it in GraphQL.
    const saved = await UserProfile.findOne({ where: { userId } });
    expect(saved.age).toBe(age);
  });
});

test('UpdateMyProfile preserves fields omitted from a partial update', async () => {
  await withAuthenticatedUser(async ({ token }) => {
    const updated = await graphqlRequest(
      UPDATE_PROFILE,
      { input: { city: 'Brașov' } },
      token,
    );

    expect(updated.body.errors).toBeUndefined();
    expect(updated.body.data.updateMyProfile).toMatchObject({
      displayName: 'Alex',
      city: 'Brașov',
    });
  });
});

test('UpdateMyProfile rejects requests without a token', async () => {
  const response = await graphqlRequest(UPDATE_PROFILE, {
    input: { city: 'Brașov' },
  });

  expectGraphQLError(
    response,
    'updateMyProfile',
    'UNAUTHENTICATED',
    'You must be logged in.',
  );
});

test('UpdateMyProfile rejects a blank display name', async () => {
  await withAuthenticatedUser(async ({ userId, token }) => {
    const response = await graphqlRequest(
      UPDATE_PROFILE,
      { input: { displayName: '   ' } },
      token,
    );

    expectGraphQLError(
      response,
      'updateMyProfile',
      'BAD_USER_INPUT',
      'Provide at least one field and a valid display name if included.',
    );

    const read = await graphqlRequest(USER_PROFILE, { userId });
    expect(read.body.errors).toBeUndefined();
    expect(read.body.data.userProfile.displayName).toBe('Alex');
  });
});

test('UserProfile rejects an invalid user ID', async () => {
  const response = await graphqlRequest(USER_PROFILE, { userId: 'abc' });

  expectGraphQLError(
    response,
    'userProfile',
    'BAD_USER_INPUT',
    'Invalid user ID.',
  );
});

test('UserProfile returns NOT_FOUND when the profile is missing', async () => {
  await withAuthenticatedUser(async ({ userId }) => {
    await UserProfile.destroy({ where: { userId } });

    const response = await graphqlRequest(USER_PROFILE, { userId });

    expectGraphQLError(
      response,
      'userProfile',
      'NOT_FOUND',
      'Profile not found.',
    );
  });
});

test('UpdateMyProfile returns NOT_FOUND when the profile is missing', async () => {
  await withAuthenticatedUser(async ({ userId, token }) => {
    await UserProfile.destroy({ where: { userId } });

    const response = await graphqlRequest(
      UPDATE_PROFILE,
      { input: { city: 'Brașov' } },
      token,
    );

    expectGraphQLError(
      response,
      'updateMyProfile',
      'NOT_FOUND',
      'Profile not found.',
    );
  });
});
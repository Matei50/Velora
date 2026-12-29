import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { afterAll, beforeAll, expect, test } from '@jest/globals';
import request from 'supertest';
import app from '../../src/app.js';
import { sequelize, User } from '../../src/db/models/index.js';

const REGISTER_MUTATION = `
  mutation Register($input: RegisterInput!) {
    register(input: $input) { id email role }
  }
`;

const LOGIN_MUTATION = `
  mutation Login($input: LoginInput!) {
    login(input: $input) { token }
  }
`;

beforeAll(async () => {
  const [databases] = await sequelize.query('PRAGMA database_list');
  const main = databases.find(db => db.name === 'main');

  expect(resolve(main.file)).toBe(resolve('data/test.sqlite'));
});

afterAll(async () => {
  await sequelize.close();
});

function graphqlRequest(query, input) {
  return request(app)
    .post('/graphql')
    .send({ query, variables: { input } })
    .expect(200);
}

function createUser(overrides = {}) {
  return {
    email: `v08-${randomUUID()}@example.test`,
    password: 'VeloraTestV08!',
    displayName: 'Alex',
    ...overrides,
  };
}

function registerUser(input) {
  return graphqlRequest(REGISTER_MUTATION, input);
}

function loginUser({ email, password }) {
  return graphqlRequest(LOGIN_MUTATION, { email, password });
}

async function withRegisteredUser(runTest) {
  const user = createUser();

  try {
    const register = await registerUser(user);
    expect(register.body.errors).toBeUndefined();
    expect(register.body.data.register).toMatchObject({
      email: user.email,
      role: 'user',
    });

    await runTest(user);
  } finally {
    await User.destroy({ where: { email: user.email } });
  }
}

test('Register creates a user and Login returns a token', async () => {
  await withRegisteredUser(async user => {
    const login = await loginUser(user);

    expect(login.body.errors).toBeUndefined();
    expect(login.body.data.login.token).toMatch(/\S/);
  });
});

test('Register rejects an email already in use', async () => {
  await withRegisteredUser(async user => {
    const duplicate = await registerUser(user);

    expect(duplicate.body.errors).toHaveLength(1);
    expect(duplicate.body.errors[0]).toMatchObject({
      message: 'This email address is already in use.',
      extensions: { code: 'BAD_USER_INPUT' },
    });
  });
});

test('Login rejects an incorrect password', async () => {
  await withRegisteredUser(async ({ email }) => {
    const login = await loginUser({
      email,
      password: 'WrongPassword123!',
    });

    expect(login.body.errors).toHaveLength(1);
    expect(login.body.errors[0]).toMatchObject({
      message: 'Invalid email or password.',
      extensions: { code: 'UNAUTHENTICATED' },
    });
  });
});

test.each([
  ['blank display name', { displayName: '   ' }],
  ['password shorter than 10 characters', { password: '123456789' }],
  ['password longer than 72 bytes', { password: 'a'.repeat(73) }],
])('Register rejects a %s', async (_, overrides) => {
  const user = createUser(overrides);

  try {
    const response = await registerUser(user);

    expect(response.body.errors).toHaveLength(1);
    expect(response.body.errors[0].extensions.code).toBe('BAD_USER_INPUT');
    expect(await User.count({ where: { email: user.email } })).toBe(0);
  } finally {
    await User.destroy({ where: { email: user.email } });
  }
});

test('Login rejects an unknown email', async () => {
  const response = await loginUser(createUser());

  expect(response.body.errors).toHaveLength(1);
  expect(response.body.errors[0]).toMatchObject({
    message: 'Invalid email or password.',
    extensions: { code: 'UNAUTHENTICATED' },
  });
});
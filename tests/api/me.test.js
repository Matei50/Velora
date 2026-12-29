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

const ME_QUERY = `
  query Me {
    me { id email role }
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

function requestMe(token) {
  const req = request(app).post('/graphql');

  if (token) {
    req.set('Authorization', `Bearer ${token}`);
  }

  return req.send({ query: ME_QUERY }).expect(200);
}

test('Me returns the authenticated user', async () => {
  const email = `me-${randomUUID()}@example.test`;
  const password = 'VeloraTestV08!';

  try {
    const register = await request(app)
      .post('/graphql')
      .send({
        query: REGISTER_MUTATION,
        variables: {
          input: { email, password, displayName: 'Alex' },
        },
      })
      .expect(200);

    expect(register.body.errors).toBeUndefined();
    const registeredUser = register.body.data.register;

    const login = await request(app)
      .post('/graphql')
      .send({
        query: LOGIN_MUTATION,
        variables: { input: { email, password } },
      })
      .expect(200);

    expect(login.body.errors).toBeUndefined();
    const token = login.body.data.login.token;
    expect(token).toMatch(/\S/);

    const response = await requestMe(token);

    expect(response.body.errors).toBeUndefined();
    expect(response.body.data.me).toEqual(registeredUser);
  } finally {
    await User.destroy({ where: { email } });
  }
});

test.each([
  ['without a token', undefined],
  ['with an invalid token', 'invalid-token'],
])('Me rejects a request %s', async (_, token) => {
  const response = await requestMe(token);

  expect(response.body.data).toBeNull();
  expect(response.body.errors).toHaveLength(1);
  expect(response.body.errors[0]).toMatchObject({
    message: 'You must be logged in.',
    path: ['me'],
    extensions: { code: 'UNAUTHENTICATED' },
  });
});
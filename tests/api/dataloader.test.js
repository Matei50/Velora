import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { afterAll, afterEach, beforeAll, expect, test } from '@jest/globals';
import request from 'supertest';
import app from '../../src/app.js';
import { sequelize, User } from '../../src/db/models/index.js';

const emails = [];

beforeAll(async () => {
  const [databases] = await sequelize.query('PRAGMA database_list');
  const main = databases.find(db => db.name === 'main');

  expect(process.env.NODE_ENV).toBe('test');
  expect(main?.file).toBeTruthy();
  expect(resolve(main.file)).toBe(resolve('data/test.sqlite'));
});

afterEach(async () => {
  for (const email of emails.splice(0)) {
    await User.destroy({ where: { email } });
  }
});

afterAll(async () => {
  await sequelize.close();
});

async function graphql(query, variables = {}, token) {
  const req = request(app).post('/graphql');

  if (token) {
    req.set('Authorization', `Bearer ${token}`);
  }

  const response = await req.send({ query, variables }).expect(200);
  expect(response.body.errors).toBeUndefined();
  return response.body.data;
}

async function createUser(displayName) {
  const email = `loader-${randomUUID()}@example.test`;
  const password = 'VeloraTestV08!';
  emails.push(email);

  const { register } = await graphql(
    `mutation Register($input: RegisterInput!) {
      register(input: $input) { id }
    }`,
    { input: { email, password, displayName } },
  );

  const { login } = await graphql(
    `mutation Login($input: LoginInput!) {
      login(input: $input) { token }
    }`,
    { input: { email, password } },
  );

  expect(login.token).toMatch(/\S/);
  return { id: register.id, token: login.token, displayName };
}

async function follow(actor, target) {
  const data = await graphql(
    `mutation FollowUser($targetUserId: ID!) {
      followUser(targetUserId: $targetUserId)
    }`,
    { targetUserId: target.id },
    actor.token,
  );

  expect(data.followUser).toBe(true);
}

async function readFollowing(token) {
  const previousLogging = sequelize.options.logging;
  const selects = [];

  sequelize.options.logging = sql => {
    if (/\bSELECT\b/i.test(sql)) selects.push(sql);
  };

  try {
    const { myFollowing } = await graphql(
      `query MyFollowingWithProfiles {
        myFollowing { id profile { displayName } }
      }`,
      {},
      token,
    );

    const profileQueries = selects.filter(sql => /\buser_profiles\b/i.test(sql));
    return { myFollowing, selects, profileQueries };
  } finally {
    sequelize.options.logging = previousLogging;
  }
}

test('Me returns the profile of the authenticated user', async () => {
  const user = await createUser('Alex');

  const { me } = await graphql(
    'query MeWithProfile { me { id profile { displayName } } }',
    {},
    user.token,
  );

  expect(me).toEqual({ id: user.id, profile: { displayName: 'Alex' } });
});

test('MyFollowing loads profiles in one SQL query for 1 and 3 users', async () => {
  const actor = await createUser('Alex');
  const ana = await createUser('Ana');
  const bogdan = await createUser('Bogdan');
  const clara = await createUser('Clara');

  await follow(actor, ana);
  const one = await readFollowing(actor.token);

  await follow(actor, bogdan);
  await follow(actor, clara);
  const three = await readFollowing(actor.token);

  expect(one.myFollowing).toEqual([
    { id: ana.id, profile: { displayName: 'Ana' } },
  ]);

  expect(three.myFollowing).toHaveLength(3);
  expect(three.myFollowing).toEqual(expect.arrayContaining(
    [ana, bogdan, clara].map(user => ({
      id: user.id,
      profile: { displayName: user.displayName },
    })),
  ));

  expect(one.profileQueries).toHaveLength(1);
  expect(three.profileQueries).toHaveLength(1);
  expect(three.profileQueries[0]).toMatch(/\bIN\s*\(/i);

  expect(one.selects).toHaveLength(3);
  expect(three.selects).toHaveLength(one.selects.length);
});
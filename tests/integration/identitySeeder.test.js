import { afterAll, beforeAll, expect, test } from '@jest/globals';
import { QueryTypes, Sequelize } from 'sequelize';
import * as users from '../../src/db/migrations/20261223194639-create-users.js';
import * as profiles from '../../src/db/migrations/20261223194649-create-user-profiles.js';
import * as follows from '../../src/db/migrations/20261223194659-create-follows.js';
import { up, down } from '../../src/db/seeders/20261229103230-seed-identity.js';

const db = new Sequelize({
  dialect: 'sqlite',
  storage: ':memory:',
  logging: false,
});

const qi = db.getQueryInterface();

beforeAll(async () => {
  await db.query('PRAGMA foreign_keys = ON');

  for (const migration of [users, profiles, follows]) {
    const migrate = migration.up ?? migration.default?.up;
    await migrate(qi, Sequelize);
  }
});

afterAll(async () => {
  await db.close();
});

function select(sql) {
  return db.query(sql, { type: QueryTypes.SELECT });
}

test('Identity seeder creates demo data and removes only demo accounts', async () => {
  const now = new Date();
  const email = 'existing@example.test';

  await qi.bulkInsert('users', [{
    email,
    passwordHash: 'unused-in-this-test',
    role: 'user',
    createdAt: now,
    updatedAt: now,
  }]);

  await up(qi);

  const accounts = await select('SELECT id, email, role FROM users');
  const demo = accounts.filter(account => account.email !== email);

  expect(demo).toHaveLength(50);
  expect(demo.filter(account => account.role === 'admin')).toEqual([
    expect.objectContaining({ email: 'admin@velora.test' }),
  ]);
  expect(demo.filter(account => account.role === 'user')).toHaveLength(49);

  const profileRows = await select('SELECT userId, age FROM user_profiles');

  expect(profileRows).toHaveLength(50);
  expect(new Set(profileRows.map(row => row.userId))).toEqual(
    new Set(demo.map(account => account.id)),
  );

  for (const profile of profileRows) {
    expect(profile.age).toBeGreaterThanOrEqual(18);
    expect(profile.age).toBeLessThanOrEqual(65);
  }

  const links = await select('SELECT followerId, followedId FROM follows');
  expect(links).toHaveLength(100);

  const demoIds = new Set(demo.map(account => account.id));

  for (const { id } of demo) {
    const targets = links
      .filter(link => link.followerId === id)
      .map(link => link.followedId);

    expect(targets).toHaveLength(2);
    expect(new Set(targets).size).toBe(2);
    expect(targets).not.toContain(id);
    expect(targets.every(targetId => demoIds.has(targetId))).toBe(true);
  }

  await down(qi);

  expect(await select('SELECT email FROM users')).toEqual([{ email }]);
  expect(await select('SELECT userId FROM user_profiles')).toEqual([]);
  expect(await select('SELECT followerId FROM follows')).toEqual([]);
}, 30000);
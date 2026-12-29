import bcrypt from 'bcrypt';
import { faker } from '@faker-js/faker';
import { Op, QueryTypes } from 'sequelize';

const emails = Array.from({ length: 50 }, (_, i) =>
  i === 0 ? 'admin@velora.test' : `runner${i}@velora.test`
);

export async function up(queryInterface) {
  faker.seed(7);

  const now = new Date();
  const users = [];

  for (const [i, email] of emails.entries()) {
    const isAdmin = i === 0;
    const password = isAdmin ? 'AdminDemoV07!' : 'RunnerDemoV07!';

    users.push({
      email,
      passwordHash: await bcrypt.hash(password, 10),
      role: isAdmin ? 'admin' : 'user',
      createdAt: now,
      updatedAt: now,
    });
  }

  await queryInterface.sequelize.transaction(async (transaction) => {
    await queryInterface.bulkInsert('users', users, { transaction });

    const accounts = await queryInterface.sequelize.query(
      'SELECT id, email FROM users WHERE email IN (:emails)',
      {
        replacements: { emails },
        type: QueryTypes.SELECT,
        transaction,
      }
    );

    const idByEmail = new Map(accounts.map(user => [user.email, user.id]));
    const ids = emails.map(email => idByEmail.get(email));

    const profiles = ids.map(userId => ({
      userId,
      displayName: faker.person.fullName(),
      age: faker.number.int({ min: 18, max: 65 }),
      city: faker.location.city(),
      createdAt: now,
      updatedAt: now,
    }));

    await queryInterface.bulkInsert('user_profiles', profiles, { transaction });

    const follows = ids.flatMap((followerId, i) =>
      [1, 2].map(offset => ({
        followerId,
        followedId: ids[(i + offset) % ids.length],
        createdAt: now,
      }))
    );

    await queryInterface.bulkInsert('follows', follows, { transaction });
  });
}

export async function down(queryInterface) {
  await queryInterface.bulkDelete('users', {
    email: { [Op.in]: emails },
  });
}
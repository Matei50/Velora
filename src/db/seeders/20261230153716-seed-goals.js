import { faker } from '@faker-js/faker';
import { QueryTypes } from 'sequelize';

const emails = Array.from({ length: 50 }, (_, i) =>
  i === 0 ? 'admin@velora.test' : `runner${i}@velora.test`
);

const goalTemplates = [
  // Completed: covers all seeded activities, target below every user's total.
  {
    periodStart: new Date('2026-10-01T00:00:00.000Z'),
    periodEnd: new Date('2026-12-29T23:59:59.000Z'),
    minTargetKm: 5,
    maxTargetKm: 9,
  },
  // Active with partial progress: period includes today, target above any total.
  {
    periodStart: new Date('2026-10-01T00:00:00.000Z'),
    periodEnd: new Date('2027-01-31T23:59:59.000Z'),
    minTargetKm: 130,
    maxTargetKm: 180,
  },
  // Expired: period ended before today, target above any total.
  {
    periodStart: new Date('2026-10-01T00:00:00.000Z'),
    periodEnd: new Date('2026-11-30T23:59:59.000Z'),
    minTargetKm: 150,
    maxTargetKm: 250,
  },
  // Upcoming: period starts in the future (active by the status rule).
  {
    periodStart: new Date('2027-01-01T00:00:00.000Z'),
    periodEnd: new Date('2027-03-31T23:59:59.000Z'),
    minTargetKm: 50,
    maxTargetKm: 100,
  },
];

const seededAt = new Date('2026-12-30T00:00:00.000Z');

export async function up(queryInterface) {
  faker.seed(11);

  const accounts = await queryInterface.sequelize.query(
    'SELECT id FROM users WHERE email IN (:emails) ORDER BY id',
    {
      replacements: { emails },
      type: QueryTypes.SELECT,
    }
  );

  if (accounts.length === 0) {
    throw new Error('Run the identity seeder before seeding goals.');
  }

  const goals = [];

  for (const account of accounts) {
    for (const template of goalTemplates) {
      goals.push({
        userId: account.id,
        targetKm: faker.number.float({
          min: template.minTargetKm,
          max: template.maxTargetKm,
          fractionDigits: 1,
        }),
        periodStart: template.periodStart,
        periodEnd: template.periodEnd,
        createdAt: seededAt,
        updatedAt: seededAt,
      });
    }
  }

  await queryInterface.sequelize.transaction(async (transaction) => {
    await queryInterface.bulkInsert('goals', goals, { transaction });
  });
}

export async function down(queryInterface) {
  await queryInterface.bulkDelete('goals', { createdAt: seededAt });
}

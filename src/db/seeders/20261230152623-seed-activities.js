import { faker } from '@faker-js/faker';
import { QueryTypes } from 'sequelize';

const emails = Array.from({ length: 50 }, (_, i) =>
  i === 0 ? 'admin@velora.test' : `runner${i}@velora.test`
);

const sports = ['run', 'cycle', 'walk'];

const sportRanges = {
  run: { minKm: 3, maxKm: 21, minPace: 300, maxPace: 390 },
  cycle: { minKm: 15, maxKm: 80, minPace: 120, maxPace: 210 },
  walk: { minKm: 1.5, maxKm: 10, minPace: 540, maxPace: 720 },
};

const seededAt = new Date('2026-12-30T00:00:00.000Z');
const dateFrom = new Date('2026-10-01T00:00:00.000Z');
const dateTo = new Date('2026-12-29T23:59:59.000Z');

export async function up(queryInterface) {
  faker.seed(9);

  const accounts = await queryInterface.sequelize.query(
    'SELECT id FROM users WHERE email IN (:emails) ORDER BY id',
    {
      replacements: { emails },
      type: QueryTypes.SELECT,
    }
  );

  if (accounts.length === 0) {
    throw new Error('Run the identity seeder before seeding activities.');
  }

  const activities = [];

  for (const [userIndex, account] of accounts.entries()) {
    for (const [activityIndex, sport] of sports.entries()) {
      const range = sportRanges[sport];
      const distanceKm = faker.number.float({
        min: range.minKm,
        max: range.maxKm,
        fractionDigits: 1,
      });
      const paceSecondsPerKm = faker.number.int({
        min: range.minPace,
        max: range.maxPace,
      });
      const durationSeconds = Math.round(distanceKm * paceSecondsPerKm);
      const visibility =
        (userIndex + activityIndex) % 4 === 0 ? 'private' : 'public';

      activities.push({
        userId: account.id,
        sport,
        distanceKm,
        durationSeconds,
        startedAt: faker.date.between({ from: dateFrom, to: dateTo }),
        visibility,
        createdAt: seededAt,
        updatedAt: seededAt,
      });
    }
  }

  await queryInterface.sequelize.transaction(async (transaction) => {
    await queryInterface.bulkInsert('activities', activities, { transaction });
  });
}

export async function down(queryInterface) {
  await queryInterface.bulkDelete('activities', { createdAt: seededAt });
}

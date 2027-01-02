import { beforeEach, expect, jest, test } from '@jest/globals';
import { graphql, GraphQLList, GraphQLObjectType, GraphQLSchema } from 'graphql';
import { Op } from 'sequelize';
import ActivityType from '../../src/graphql/types/activityType.js';

const userFindAll = jest.fn();
const profileFindAll = jest.fn();

jest.unstable_mockModule('../../src/db/models/index.js', () => ({
  User: { findAll: userFindAll },
  UserProfile: { findAll: profileFindAll },
}));

const { createLoaders } = await import('../../src/graphql/loaders/index.js');

let currentActivity;
let currentActivities;

const schema = new GraphQLSchema({
  query: new GraphQLObjectType({
    name: 'Query',
    fields: {
      activity: {
        type: ActivityType,
        resolve: () => currentActivity,
      },
      activities: {
        type: new GraphQLList(ActivityType),
        resolve: () => currentActivities,
      },
    },
  }),
});

beforeEach(() => {
  jest.resetAllMocks();
});

function runQuery(source, contextValue = {}) {
  return graphql({ schema, source, contextValue });
}

test('exposes only the agreed output fields', async () => {
  const result = await runQuery(
    '{ __type(name: "Activity") { fields { name } } }'
  );

  expect(result.errors).toBeUndefined();
  expect(result.data.__type.fields.map((field) => field.name)).toEqual([
    'id',
    'sport',
    'distanceKm',
    'durationSeconds',
    'startedAt',
    'visibility',
    'averagePaceSecondsPerKm',
    'author',
  ]);
});

test('PublicUser exposes only id and profile', async () => {
  const result = await runQuery(
    '{ __type(name: "PublicUser") { fields { name } } }'
  );

  expect(result.errors).toBeUndefined();
  expect(result.data.__type.fields.map((field) => field.name)).toEqual([
    'id',
    'profile',
  ]);
});

test('serializes enums, UTC date, stored fields and calculated pace', async () => {
  currentActivity = {
    id: 7,
    sport: 'run',
    distanceKm: 5.2,
    durationSeconds: 1800,
    startedAt: new Date('2027-01-15T10:30:00+02:00'),
    visibility: 'public',
  };

  const result = await runQuery(`
    {
      activity {
        id
        sport
        distanceKm
        durationSeconds
        startedAt
        visibility
        averagePaceSecondsPerKm
      }
    }
  `);

  expect(result.errors).toBeUndefined();
  expect(result.data.activity).toEqual({
    id: '7',
    sport: 'RUN',
    distanceKm: 5.2,
    durationSeconds: 1800,
    startedAt: '2027-01-15T08:30:00.000Z',
    visibility: 'PUBLIC',
    averagePaceSecondsPerKm: 346.2,
  });
});

test.each([
  ['cycle', 'private', 'CYCLE', 'PRIVATE'],
  ['walk', 'public', 'WALK', 'PUBLIC'],
])('serializes %s and %s visibility enums', async (sport, visibility, expectedSport, expectedVisibility) => {
  currentActivity = {
    id: 1,
    sport,
    distanceKm: 5,
    durationSeconds: 1500,
    startedAt: new Date('2027-01-01T00:00:00.000Z'),
    visibility,
  };

  const result = await runQuery('{ activity { sport visibility } }');

  expect(result.errors).toBeUndefined();
  expect(result.data.activity).toEqual({
    sport: expectedSport,
    visibility: expectedVisibility,
  });
});

test('requesting only stored fields does not invoke pace calculation', async () => {
  currentActivity = {
    id: 1,
    sport: 'walk',
    distanceKm: 0,
    durationSeconds: 0,
    startedAt: new Date('2027-01-01T00:00:00.000Z'),
    visibility: 'private',
  };

  const result = await runQuery(`
    {
      activity {
        id
        sport
        distanceKm
        durationSeconds
        startedAt
        visibility
      }
    }
  `);

  expect(result.errors).toBeUndefined();
  expect(result.data.activity).toEqual({
    id: '1',
    sport: 'WALK',
    distanceKm: 0,
    durationSeconds: 0,
    startedAt: '2027-01-01T00:00:00.000Z',
    visibility: 'PRIVATE',
  });
});

test('pace resolver errors only when requested with invalid stored values', async () => {
  currentActivity = {
    id: 1,
    sport: 'walk',
    distanceKm: 0,
    durationSeconds: 0,
    startedAt: new Date('2027-01-01T00:00:00.000Z'),
    visibility: 'private',
  };

  const result = await runQuery('{ activity { id averagePaceSecondsPerKm } }');

  expect(result.errors).toBeDefined();
  expect(result.errors[0].message).toBe('Duration must be a positive number.');
  expect(result.errors[0].path).toEqual(['activity', 'averagePaceSecondsPerKm']);
});

test('query without author does not call userByIdLoader or profile loader', async () => {
  currentActivity = {
    id: 1,
    userId: 9,
    sport: 'run',
    distanceKm: 5,
    durationSeconds: 1500,
    startedAt: new Date('2027-01-01T00:00:00.000Z'),
    visibility: 'private',
  };

  const result = await runQuery(
    '{ activity { id sport distanceKm } }',
    { loaders: createLoaders() }
  );

  expect(result.errors).toBeUndefined();
  expect(result.data.activity).toEqual({
    id: '1',
    sport: 'RUN',
    distanceKm: 5,
  });
  expect(userFindAll).not.toHaveBeenCalled();
  expect(profileFindAll).not.toHaveBeenCalled();
});

test('multiple activities with repeated authors use one batched user lookup', async () => {
  userFindAll.mockResolvedValue([{ id: 2 }, { id: 1 }]);
  profileFindAll.mockResolvedValue([
    { userId: 2, displayName: 'Maria' },
    { userId: 1, displayName: 'Alex' },
  ]);
  currentActivities = [
    {
      id: 1,
      userId: 1,
      sport: 'run',
      distanceKm: 5,
      durationSeconds: 1500,
      startedAt: new Date('2027-01-01T00:00:00.000Z'),
      visibility: 'public',
    },
    {
      id: 2,
      userId: 1,
      sport: 'cycle',
      distanceKm: 20,
      durationSeconds: 3600,
      startedAt: new Date('2027-01-02T00:00:00.000Z'),
      visibility: 'private',
    },
    {
      id: 3,
      userId: 2,
      sport: 'walk',
      distanceKm: 3,
      durationSeconds: 1800,
      startedAt: new Date('2027-01-03T00:00:00.000Z'),
      visibility: 'public',
    },
  ];

  const result = await runQuery(
    '{ activities { id author { id profile { displayName } } } }',
    { loaders: createLoaders() }
  );

  expect(result.errors).toBeUndefined();
  expect(result.data.activities).toEqual([
    { id: '1', author: { id: '1', profile: { displayName: 'Alex' } } },
    { id: '2', author: { id: '1', profile: { displayName: 'Alex' } } },
    { id: '3', author: { id: '2', profile: { displayName: 'Maria' } } },
  ]);
  expect(userFindAll).toHaveBeenCalledTimes(1);
  expect(userFindAll).toHaveBeenCalledWith({
    where: { id: { [Op.in]: [1, 2] } },
    attributes: ['id'],
  });
  expect(profileFindAll).toHaveBeenCalledTimes(1);
  expect(profileFindAll).toHaveBeenCalledWith({
    where: { userId: { [Op.in]: [1, 2] } },
  });
});

test('missing author resolves to null according to nullable PublicUser', async () => {
  userFindAll.mockResolvedValue([]);
  currentActivity = {
    id: 1,
    userId: 999,
    sport: 'run',
    distanceKm: 5,
    durationSeconds: 1500,
    startedAt: new Date('2027-01-01T00:00:00.000Z'),
    visibility: 'public',
  };

  const result = await runQuery(
    '{ activity { id author { id profile { displayName } } } }',
    { loaders: createLoaders() }
  );

  expect(result.errors).toBeUndefined();
  expect(result.data.activity).toEqual({ id: '1', author: null });
  expect(userFindAll).toHaveBeenCalledTimes(1);
  expect(profileFindAll).not.toHaveBeenCalled();
});

test('fresh loaders per request do not share author cache', async () => {
  userFindAll.mockResolvedValue([{ id: 1 }]);
  profileFindAll.mockResolvedValue([{ userId: 1, displayName: 'Alex' }]);
  currentActivity = {
    id: 1,
    userId: 1,
    sport: 'run',
    distanceKm: 5,
    durationSeconds: 1500,
    startedAt: new Date('2027-01-01T00:00:00.000Z'),
    visibility: 'public',
  };

  const query = '{ activity { author { id profile { displayName } } } }';
  const first = await runQuery(query, { loaders: createLoaders() });
  const second = await runQuery(query, { loaders: createLoaders() });

  expect(first.errors).toBeUndefined();
  expect(second.errors).toBeUndefined();
  expect(userFindAll).toHaveBeenCalledTimes(2);
  expect(profileFindAll).toHaveBeenCalledTimes(2);
});

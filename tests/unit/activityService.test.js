import { beforeEach, expect, jest, test } from '@jest/globals';

const activityCreate = jest.fn();

jest.unstable_mockModule('../../src/db/models/index.js', () => ({
  Activity: { create: activityCreate },
}));

const {
  ActivityValidationError,
  calculateAveragePaceSecondsPerKm,
  validateActivityInput,
  createActivity,
} = await import('../../src/services/activityService.js');

beforeEach(() => {
  jest.resetAllMocks();
});

test('calculates average pace as seconds per kilometer', () => {
  expect(calculateAveragePaceSecondsPerKm(1800, 5.2)).toBe(346.2);
});

test('rounds pace to one decimal place', () => {
  expect(calculateAveragePaceSecondsPerKm(1000, 3)).toBe(333.3);
  expect(calculateAveragePaceSecondsPerKm(25, 4)).toBe(6.3);
});

test.each([
  ['run', 1500, 5, 300],
  ['cycle', 2400, 20, 120],
  ['walk', 3600, 6, 600],
])('calculates a %s pace', (_, durationSeconds, distanceKm, expected) => {
  expect(calculateAveragePaceSecondsPerKm(durationSeconds, distanceKm)).toBe(expected);
});

test.each([
  ['zero duration', 0, 5],
  ['zero distance', 1000, 0],
  ['negative duration', -100, 5],
  ['negative distance', 1000, -5],
  ['NaN duration', Number.NaN, 5],
  ['NaN distance', 1000, Number.NaN],
  ['infinite duration', Number.POSITIVE_INFINITY, 5],
  ['infinite distance', 1000, Number.POSITIVE_INFINITY],
  ['string duration', '1000', 5],
  ['string distance', 1000, '5'],
  ['null duration', null, 5],
  ['undefined distance', 1000, undefined],
  ['boolean duration', true, 5],
  ['object distance', 1000, {}],
])('rejects %s', (_, durationSeconds, distanceKm) => {
  expect(() => calculateAveragePaceSecondsPerKm(durationSeconds, distanceKm))
    .toThrow(ActivityValidationError);
});

test('rejects an extremely small distance that produces a non-finite pace', () => {
  expect(() => calculateAveragePaceSecondsPerKm(1, Number.MIN_VALUE))
    .toThrow(ActivityValidationError);
});

test('rejects a finite division whose rounded value overflows', () => {
  expect(() => calculateAveragePaceSecondsPerKm(Number.MAX_VALUE, 2))
    .toThrow(ActivityValidationError);
});

const validActivity = {
  sport: 'run',
  distanceKm: 5.2,
  durationSeconds: 1800,
  startedAt: new Date('2026-12-01T10:00:00.000Z'),
};

test('full validation returns a new object with default private visibility', () => {
  const input = { ...validActivity };
  const result = validateActivityInput(input);

  expect(result).toEqual({ ...validActivity, visibility: 'private' });
  expect(result).not.toBe(input);
  expect(input).toEqual(validActivity);
});

test('full validation keeps explicit visibility and allows future dates', () => {
  const startedAt = new Date('2027-01-15T08:00:00.000Z');
  const result = validateActivityInput({
    ...validActivity,
    startedAt,
    visibility: 'public',
  });

  expect(result).toEqual({
    ...validActivity,
    startedAt,
    visibility: 'public',
  });
});

test.each(['sport', 'distanceKm', 'durationSeconds', 'startedAt'])(
  'full validation rejects missing %s',
  (field) => {
    const input = { ...validActivity };
    delete input[field];
    expect(() => validateActivityInput(input)).toThrow(ActivityValidationError);
  }
);

test.each([
  ['sport', 'swim'],
  ['distanceKm', 0],
  ['distanceKm', -1],
  ['distanceKm', Number.NaN],
  ['distanceKm', Number.POSITIVE_INFINITY],
  ['distanceKm', '5'],
  ['durationSeconds', 0],
  ['durationSeconds', -10],
  ['durationSeconds', 12.5],
  ['durationSeconds', '1800'],
  ['durationSeconds', 2147483648],
  ['startedAt', '2026-12-01T10:00:00.000Z'],
  ['startedAt', new Date('nope')],
  ['visibility', 'friends'],
  ['visibility', null],
  ['distanceKm', null],
  ['durationSeconds', null],
  ['startedAt', null],
  ['sport', null],
])('full validation rejects invalid %s: %p', (field, value) => {
  expect(() => validateActivityInput({ ...validActivity, [field]: value }))
    .toThrow(ActivityValidationError);
});

test('full validation rejects input that would produce a non-finite pace', () => {
  expect(() => validateActivityInput({
    ...validActivity,
    durationSeconds: 2147483647,
    distanceKm: Number.MIN_VALUE,
  })).toThrow(ActivityValidationError);
});

test.each([
  ['null', null],
  ['array', []],
  ['string', 'activity'],
  ['number', 42],
])('validation rejects %s input', (_, input) => {
  expect(() => validateActivityInput(input)).toThrow(ActivityValidationError);
});

test('full validation rejects unknown fields', () => {
  expect(() => validateActivityInput({ ...validActivity, userId: 7 }))
    .toThrow('Unknown activity field: userId.');
});

test('partial validation returns only the supplied field without default visibility', () => {
  const partial = { distanceKm: 10 };
  const result = validateActivityInput(partial, { partial: true });

  expect(result).toEqual({ distanceKm: 10 });
  expect(result).not.toBe(partial);
  expect(partial).toEqual({ distanceKm: 10 });
});

test('partial validation accepts explicit visibility', () => {
  expect(validateActivityInput({ visibility: 'public' }, { partial: true }))
    .toEqual({ visibility: 'public' });
});

test.each([
  ['empty input', {}],
  ['sport missing value', { sport: undefined }],
  ['distance null', { distanceKm: null }],
  ['duration null', { durationSeconds: null }],
  ['start date null', { startedAt: null }],
  ['visibility null', { visibility: null }],
  ['invalid sport', { sport: 'swim' }],
  ['invalid duration', { durationSeconds: 0 }],
  ['duration overflow', { durationSeconds: 2147483648 }],
  ['invalid date', { startedAt: new Date('nope') }],
  ['invalid visibility', { visibility: 'friends' }],
])('partial validation rejects %s', (_, input) => {
  expect(() => validateActivityInput(input, { partial: true }))
    .toThrow(ActivityValidationError);
});

test.each([
  ['userId', 7],
  ['id', 1],
  ['createdAt', new Date()],
  ['updatedAt', new Date()],
  ['averagePaceSecondsPerKm', 300],
  ['unknownField', 'value'],
])('partial validation rejects disallowed field %s', (field, value) => {
  expect(() => validateActivityInput({ [field]: value }, { partial: true }))
    .toThrow(ActivityValidationError);
});

test('partial validation checks pace when both distance and duration are supplied', () => {
  expect(() => validateActivityInput(
    { durationSeconds: 2147483647, distanceKm: Number.MIN_VALUE },
    { partial: true }
  )).toThrow(ActivityValidationError);
});

test('partial validation defers pace checks when the other value is omitted', () => {
  expect(validateActivityInput(
    { distanceKm: Number.MIN_VALUE },
    { partial: true }
  )).toEqual({ distanceKm: Number.MIN_VALUE });
});

test('partial validation preserves supplied fields and does not mutate input', () => {
  const startedAt = new Date('2026-12-05T09:30:00.000Z');
  const input = { durationSeconds: 1200, startedAt };
  const result = validateActivityInput(input, { partial: true });

  expect(result).toEqual({ durationSeconds: 1200, startedAt });
  expect(input).toEqual({ durationSeconds: 1200, startedAt });
});

test('createActivity creates one activity with userId and default private visibility', async () => {
  const created = { id: 10, ...validActivity, visibility: 'private', userId: 7 };
  activityCreate.mockResolvedValue(created);
  const input = { ...validActivity };

  const result = await createActivity(7, input);

  expect(result).toBe(created);
  expect(activityCreate).toHaveBeenCalledTimes(1);
  expect(activityCreate).toHaveBeenCalledWith({
    ...validActivity,
    visibility: 'private',
    userId: 7,
  });
  expect(input).toEqual(validActivity);
  expect(Object.keys(input)).toEqual(Object.keys(validActivity));
  expect(Object.keys(activityCreate.mock.calls[0][0]).sort()).toEqual([
    'distanceKm',
    'durationSeconds',
    'sport',
    'startedAt',
    'userId',
    'visibility',
  ]);
});

test('createActivity keeps explicit public visibility and returns the instance', async () => {
  const created = { id: 11 };
  activityCreate.mockResolvedValue(created);
  const input = { ...validActivity, visibility: 'public' };

  const result = await createActivity(7, input);

  expect(result).toBe(created);
  expect(activityCreate).toHaveBeenCalledWith({
    ...validActivity,
    visibility: 'public',
    userId: 7,
  });
  expect(input).toEqual({ ...validActivity, visibility: 'public' });
});

test.each([
  ['invalid sport', { ...validActivity, sport: 'swim' }],
  ['zero distance', { ...validActivity, distanceKm: 0 }],
  ['negative duration', { ...validActivity, durationSeconds: -1 }],
  ['invalid date', { ...validActivity, startedAt: '2026-12-01T00:00:00.000Z' }],
  ['supplied userId', { ...validActivity, userId: 99 }],
  ['unknown field', { ...validActivity, createdAt: new Date() }],
])('createActivity rejects %s without calling Activity.create', async (_, input) => {
  await expect(createActivity(7, input)).rejects.toThrow(ActivityValidationError);
  expect(activityCreate).not.toHaveBeenCalled();
});

test.each([0, -1, 1.5, '7', null, undefined])(
  'createActivity rejects invalid userId %p',
  async (userId) => {
    await expect(createActivity(userId, { ...validActivity }))
      .rejects.toThrow(ActivityValidationError);
    expect(activityCreate).not.toHaveBeenCalled();
  }
);

test('createActivity propagates database errors', async () => {
  const databaseError = new Error('Database failure');
  activityCreate.mockRejectedValue(databaseError);

  await expect(createActivity(7, { ...validActivity }))
    .rejects.toBe(databaseError);
  expect(activityCreate).toHaveBeenCalledTimes(1);
});

import { expect, test } from '@jest/globals';
import { ActivityValidationError, calculateAveragePaceSecondsPerKm } from '../../src/services/activityService.js';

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

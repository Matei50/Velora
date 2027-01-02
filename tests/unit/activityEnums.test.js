import { expect, test } from '@jest/globals';
import { GraphQLError } from 'graphql';
import SportType from '../../src/graphql/types/sportType.js';
import VisibilityType from '../../src/graphql/types/visibilityType.js';

test('enums expose the expected GraphQL names', () => {
  expect(SportType.name).toBe('SportType');
  expect(VisibilityType.name).toBe('VisibilityType');
});

test.each([
  ['RUN', 'run'],
  ['CYCLE', 'cycle'],
  ['WALK', 'walk'],
])('SportType maps %s to %s and serializes back', (name, value) => {
  expect(SportType.parseValue(name)).toBe(value);
  expect(SportType.serialize(value)).toBe(name);
});

test.each([
  ['PUBLIC', 'public'],
  ['PRIVATE', 'private'],
])('VisibilityType maps %s to %s and serializes back', (name, value) => {
  expect(VisibilityType.parseValue(name)).toBe(value);
  expect(VisibilityType.serialize(value)).toBe(name);
});

test.each([
  ['SportType parseValue', () => SportType.parseValue('SWIM')],
  ['SportType serialize', () => SportType.serialize('swim')],
  ['VisibilityType parseValue', () => VisibilityType.parseValue('FRIENDS')],
  ['VisibilityType serialize', () => VisibilityType.serialize('friends')],
])('%s rejects unsupported values', (_, run) => {
  expect(run).toThrow(GraphQLError);
});

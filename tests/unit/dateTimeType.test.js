import { expect, test } from '@jest/globals';
import { GraphQLError, Kind } from 'graphql';
import DateTimeType from '../../src/graphql/types/dateTimeType.js';
import { validateActivityInput } from '../../src/services/activityService.js';

const stringLiteral = (value) => ({ kind: Kind.STRING, value });

test('exposes the DateTime scalar name', () => {
  expect(DateTimeType.name).toBe('DateTime');
});

test('parseValue accepts ISO UTC strings with and without milliseconds', () => {
  expect(DateTimeType.parseValue('2026-12-31T10:00:00.000Z').toISOString())
    .toBe('2026-12-31T10:00:00.000Z');
  expect(DateTimeType.parseValue('2026-12-31T10:00:00Z').toISOString())
    .toBe('2026-12-31T10:00:00.000Z');
});

test('parseValue allows future dates', () => {
  expect(DateTimeType.parseValue('2030-01-01T00:00:00.000Z').toISOString())
    .toBe('2030-01-01T00:00:00.000Z');
});

test.each(['2024-02-29T00:00:00Z', '2000-02-29T00:00:00Z'])(
  'parseValue accepts leap day %s',
  (value) => {
    expect(DateTimeType.parseValue(value)).toBeInstanceOf(Date);
  }
);

test.each([
  '2026-02-29T00:00:00Z',
  '1900-02-29T00:00:00Z',
  '2026-02-30T00:00:00Z',
  '2026-04-31T00:00:00Z',
  '2026-13-01T00:00:00Z',
  '2026-01-00T00:00:00Z',
  '2026-01-01T24:00:00Z',
  '2026-01-01T00:60:00Z',
  '2026-01-01T00:00:60Z',
  '0000-01-01T00:00:00Z',
])('parseValue rejects invalid calendar date %s', (value) => {
  expect(() => DateTimeType.parseValue(value)).toThrow(GraphQLError);
});

test.each([
  '2026-12-31',
  '2026-12-31T10:00Z',
  '2026-12-31T10:00:00+00:00',
  '2026-12-31T10:00:00+02:00',
  '2026-12-31T10:00:00.000',
  '2026-12-31T10:00:00.00Z',
  '2026-12-31 10:00:00Z',
])('parseValue rejects invalid format %s', (value) => {
  expect(() => DateTimeType.parseValue(value)).toThrow(GraphQLError);
});

test.each([
  ['null', null],
  ['undefined', undefined],
  ['number', 1700000000000],
  ['Date instance', new Date('2026-12-31T10:00:00.000Z')],
  ['boolean', true],
  ['object', {}],
  ['array', []],
])('parseValue rejects non-string input %s', (_, value) => {
  expect(() => DateTimeType.parseValue(value)).toThrow(GraphQLError);
});

test('parseLiteral accepts a valid string literal', () => {
  expect(DateTimeType.parseLiteral(stringLiteral('2030-05-20T12:30:00.000Z')).toISOString())
    .toBe('2030-05-20T12:30:00.000Z');
});

test('parseLiteral rejects an invalid calendar date string literal', () => {
  expect(() => DateTimeType.parseLiteral(stringLiteral('2026-02-30T00:00:00Z')))
    .toThrow(GraphQLError);
});

test.each([
  ['int', { kind: Kind.INT, value: '123' }],
  ['float', { kind: Kind.FLOAT, value: '1.5' }],
  ['boolean', { kind: Kind.BOOLEAN, value: true }],
  ['null', { kind: Kind.NULL }],
  ['object', { kind: Kind.OBJECT, fields: [] }],
])('parseLiteral rejects non-string %s literal', (_, ast) => {
  expect(() => DateTimeType.parseLiteral(ast)).toThrow(GraphQLError);
});

test('serialize returns an ISO UTC string', () => {
  expect(DateTimeType.serialize(new Date('2026-12-31T10:00:00Z')))
    .toBe('2026-12-31T10:00:00.000Z');
  expect(DateTimeType.serialize(new Date('2030-01-01T00:00:00Z')))
    .toBe('2030-01-01T00:00:00.000Z');
});

test('serialize and parseValue round trip the same instant', () => {
  const iso = DateTimeType.serialize(new Date('2026-12-31T10:00:00.000Z'));
  expect(DateTimeType.parseValue(iso).toISOString()).toBe(iso);
  expect(DateTimeType.serialize(DateTimeType.parseValue('2026-12-31T10:00:00Z')))
    .toBe('2026-12-31T10:00:00.000Z');
});

test.each([
  ['invalid Date', new Date('nope')],
  ['string', '2026-12-31T10:00:00.000Z'],
  ['number', 1700000000000],
  ['null', null],
  ['undefined', undefined],
])('serialize rejects %s', (_, value) => {
  expect(() => DateTimeType.serialize(value)).toThrow(GraphQLError);
});

test('parsed startedAt works with validateActivityInput', () => {
  const startedAt = DateTimeType.parseValue('2027-01-15T08:30:00.000Z');
  const result = validateActivityInput({
    sport: 'run',
    distanceKm: 5,
    durationSeconds: 1500,
    startedAt,
  });

  expect(result.startedAt).toBe(startedAt);
  expect(result.visibility).toBe('private');
});

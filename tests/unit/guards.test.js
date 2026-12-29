import { expect, test } from '@jest/globals';
import { GraphQLError } from 'graphql';
import { requireAuth, requireRole, requireOwner } from '../../src/auth/guards.js';

const user = { id: 7, email: 'alex@example.test', role: 'user' };
const admin = { id: 9, email: 'admin@example.test', role: 'admin' };

function expectGuardError(runGuard, code, message) {
  expect(runGuard).toThrow(GraphQLError);
  expect(runGuard).toThrow(expect.objectContaining({
    message,
    extensions: expect.objectContaining({ code }),
  }));
}

test('requireAuth returns the authenticated user', () => {
  expect(requireAuth({ currentUser: user })).toBe(user);
});

test.each([
  ['requireAuth', () => requireAuth({ currentUser: null })],
  ['requireRole', () => requireRole({ currentUser: null }, 'admin')],
  ['requireOwner', () => requireOwner({ currentUser: null }, user.id)],
])('%s rejects an unauthenticated request', (_, runGuard) => {
  expectGuardError(runGuard, 'UNAUTHENTICATED', 'You must be logged in.');
});

test.each([user, admin])('requireRole accepts the $role role when required', currentUser => {
  expect(requireRole({ currentUser }, currentUser.role)).toBe(currentUser);
});

test('requireRole rejects a regular user when admin is required', () => {
  expectGuardError(
    () => requireRole({ currentUser: user }, 'admin'),
    'FORBIDDEN',
    'You do not have permission to perform this action.',
  );
});

test('requireOwner returns the owner of the resource', () => {
  expect(requireOwner({ currentUser: user }, user.id)).toBe(user);
});

test.each([user, admin])('requireOwner rejects a $role who is not the owner', currentUser => {
  expectGuardError(
    () => requireOwner({ currentUser }, 42),
    'FORBIDDEN',
    'You do not own this resource.',
  );
});
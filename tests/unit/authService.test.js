import { beforeEach, expect, jest, test } from '@jest/globals';

const transaction = jest.fn();
const createUser = jest.fn();
const createProfile = jest.fn();
const findUser = jest.fn();
const hash = jest.fn();
const compare = jest.fn();
const generateToken = jest.fn();

jest.unstable_mockModule('../../src/db/models/index.js', () => ({
  sequelize: { transaction },
  User: { create: createUser, findOne: findUser },
  UserProfile: { create: createProfile },
}));

jest.unstable_mockModule('../../src/auth/jwt.js', () => ({ generateToken }));
jest.mock('bcrypt', () => ({ hash, compare }));

const {
  register,
  login,
  InvalidRegistrationError,
  InvalidCredentialsError,
} = await import('../../src/services/authService.js');

const input = {
  email: '  ALEX@example.test  ',
  password: 'VeloraTestV08!',
  displayName: '  Alex  ',
};

const user = {
  id: 7,
  email: 'alex@example.test',
  role: 'user',
  passwordHash: 'fake-hash',
};

const tx = {};

beforeEach(() => {
  jest.resetAllMocks();
  transaction.mockImplementation(callback => callback(tx));
  hash.mockResolvedValue(user.passwordHash);
  createUser.mockResolvedValue(user);
  createProfile.mockResolvedValue({});
  findUser.mockResolvedValue(user);
  compare.mockResolvedValue(true);
  generateToken.mockReturnValue('fake-token');
});

test('Register normalizes input and creates both records in the same transaction', async () => {
  const result = await register(input);

  expect(hash).toHaveBeenCalledWith(input.password, 10);
  expect(transaction).toHaveBeenCalledTimes(1);
  expect(createUser).toHaveBeenCalledWith(
    { email: user.email, passwordHash: user.passwordHash },
    { transaction: tx },
  );
  expect(createProfile).toHaveBeenCalledWith(
    { userId: user.id, displayName: 'Alex' },
    { transaction: tx },
  );
  expect(createUser.mock.calls[0][1].transaction).toBe(tx);
  expect(createProfile.mock.calls[0][1].transaction).toBe(tx);
  expect(result).toEqual({ id: user.id, email: user.email, role: 'user' });
});

test('Register propagates a profile creation failure', async () => {
  const error = new Error('Profile creation failed');
  createProfile.mockRejectedValueOnce(error);

  await expect(register(input)).rejects.toBe(error);

  expect(transaction).toHaveBeenCalledTimes(1);
  expect(createUser).toHaveBeenCalledTimes(1);
  expect(createProfile).toHaveBeenCalledWith(
    { userId: user.id, displayName: 'Alex' },
    { transaction: tx },
  );
});

test('Register rejects a short password before hashing or writing', async () => {
  await expect(register({ ...input, password: 'short' }))
    .rejects.toBeInstanceOf(InvalidRegistrationError);

  expect(hash).not.toHaveBeenCalled();
  expect(transaction).not.toHaveBeenCalled();
  expect(createUser).not.toHaveBeenCalled();
  expect(createProfile).not.toHaveBeenCalled();
});

test('Login returns a token for the verified user', async () => {
  await expect(login(input)).resolves.toEqual({ token: 'fake-token' });

  expect(findUser).toHaveBeenCalledWith({ where: { email: user.email } });
  expect(compare).toHaveBeenCalledWith(input.password, user.passwordHash);
  expect(generateToken).toHaveBeenCalledWith(user.id);
});

test('Login rejects an unknown email without checking a password', async () => {
  findUser.mockResolvedValueOnce(null);

  await expect(login(input)).rejects.toBeInstanceOf(InvalidCredentialsError);

  expect(compare).not.toHaveBeenCalled();
  expect(generateToken).not.toHaveBeenCalled();
});

test('Login rejects a wrong password without generating a token', async () => {
  compare.mockResolvedValueOnce(false);

  await expect(login(input)).rejects.toBeInstanceOf(InvalidCredentialsError);

  expect(compare).toHaveBeenCalledWith(input.password, user.passwordHash);
  expect(generateToken).not.toHaveBeenCalled();
});

test('Login rejects a password exceeding 72 bytes before bcrypt.compare', async () => {
  const password = 'é'.repeat(37);

  await expect(login({ ...input, password }))
    .rejects.toBeInstanceOf(InvalidCredentialsError);

  expect(compare).not.toHaveBeenCalled();
  expect(generateToken).not.toHaveBeenCalled();
});
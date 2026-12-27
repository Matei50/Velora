import bcrypt from 'bcrypt';
import { sequelize, User, UserProfile } from '../db/models/index.js';
import { generateToken } from '../auth/jwt.js';

export class InvalidCredentialsError extends Error {}
export class InvalidRegistrationError extends Error {}

export async function register({ email, password, displayName }) {
  email = email.trim().toLowerCase();
  displayName = displayName.trim();

  if (!email || !displayName) {
    throw new InvalidRegistrationError('Email and display name are required.');
  }

  if (password.length < 10 || Buffer.byteLength(password) > 72) {
    throw new InvalidRegistrationError('Password must be at least 10 characters and at most 72 bytes.');
  }

  const passwordHash = await bcrypt.hash(password, 10);

  // create account
  return sequelize.transaction(async (transaction) => {
    const user = await User.create({ email, passwordHash }, { transaction });

    await UserProfile.create({ userId: user.id, displayName }, { transaction });

    return { id: user.id, email: user.email, role: user.role };
  });
}


export async function login({ email, password }) {
  email = email.trim().toLowerCase();

  const user = await User.findOne({ where: { email } });

  if (!user || Buffer.byteLength(password) > 72) {
    throw new InvalidCredentialsError('Invalid email or password.');  
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);

  if (!passwordMatches) {
    throw new InvalidCredentialsError('Invalid email or password.');  
  }

  return { token: generateToken(user.id) };
}
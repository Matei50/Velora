import { UserProfile } from '../db/models/index.js';

export function searchUser(userId) {
  return UserProfile.findOne({ where: { userId } });
}
import { UserProfile } from '../db/models/index.js';

export function searchUser(userId) {
  return UserProfile.findOne({ where: { userId } });
}


export async function updateMyProfile(userId, input) {
  const profile = await searchUser(userId);
  if (!profile) return null;

  const changes = { ...input };
  if ('displayName' in changes) {
    changes.displayName = changes.displayName.trim();
  }

  return profile.update(changes);
}
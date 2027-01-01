import DataLoader from 'dataloader';
import { Op } from 'sequelize';
import { UserProfile, User } from '../../db/models/index.js';

export function createLoaders() {
  const profileByUserIdLoader = new DataLoader(async (userIds) => {
    const profiles = await UserProfile.findAll({
      where: { userId: { [Op.in]: userIds } },
    });

    const byUserId = new Map(
      profiles.map((profile) => [profile.userId, profile])
    );

    return userIds.map((id) => byUserId.get(id) ?? null);
  });

  const userByIdLoader = new DataLoader(async (userIds) => {
    const normalizedIds = userIds.map(Number);
    const users = await User.findAll({
      where: { id: { [Op.in]: normalizedIds } },
      attributes: ['id'],
    });

    const byId = new Map(users.map((user) => [user.id, user]));

    return normalizedIds.map((id) => byId.get(id) ?? null);
  });

  return { profileByUserIdLoader, userByIdLoader };
}
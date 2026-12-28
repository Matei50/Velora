import DataLoader from 'dataloader';
import { Op } from 'sequelize';
import { UserProfile } from '../../db/models/index.js';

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

  return { profileByUserIdLoader };
}
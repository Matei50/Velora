import { GraphQLError, GraphQLID, GraphQLNonNull } from 'graphql';
import UserProfileType from '../types/userProfileType.js';
import { searchUser } from '../../services/profileService.js';

const userProfileQuery = {
  type: new GraphQLNonNull(UserProfileType),
  args: {
    userId: { type: new GraphQLNonNull(GraphQLID) },
  },
  resolve: async (_, { userId }) => {
    const id = Number(userId);

    if (!/^[1-9]\d*$/.test(userId) || !Number.isSafeInteger(id)) {
        throw new GraphQLError('Invalid user ID.', {
            extensions: { code: 'BAD_USER_INPUT' },
        });
    }

    const profile = await searchUser(id);

    if (!profile) {
        throw new GraphQLError('Profile not found.', {
            extensions: { code: 'NOT_FOUND' },
        });
    }

    return profile;
    
    },
};

export default userProfileQuery;
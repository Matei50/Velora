import {
  GraphQLBoolean,
  GraphQLError,
  GraphQLID,
  GraphQLNonNull,
} from 'graphql';
import { requireAuth } from '../../auth/guards.js';
import { unfollowUser } from '../../services/followService.js';

const unfollowUserMutation = {
  type: new GraphQLNonNull(GraphQLBoolean),
  args: {
    targetUserId: { type: new GraphQLNonNull(GraphQLID) }
  },
  resolve: async (_, { targetUserId }, context) => {
    const user = requireAuth(context);
    const id = Number(targetUserId);

    if (!/^[1-9]\d*$/.test(targetUserId) || !Number.isSafeInteger(id)) {
      throw new GraphQLError('Invalid user ID.', {
        extensions: { code: 'BAD_USER_INPUT' },
      });
    }

    try{
        return await unfollowUser(user.id, id);
    }
    catch (error) {
      if (error instanceof GraphQLError) {
        throw error;
    }

    console.error('Unfollow failed:', error.name);
    throw new GraphQLError('Unable to unfollow.', {
        extensions: { code: 'INTERNAL_SERVER_ERROR' },
      });
    }
  },
};

export default unfollowUserMutation;
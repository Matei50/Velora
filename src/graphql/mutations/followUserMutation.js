import {
  GraphQLBoolean,
  GraphQLError,
  GraphQLID,
  GraphQLNonNull,
} from 'graphql';
import { requireAuth } from '../../auth/guards.js';
import { followUser } from '../../services/followService.js';

const followUserMutation = {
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
        return await followUser(user.id, id);
    }
    catch (error) {
      if (error instanceof GraphQLError) {
        throw error;
    }

    console.error('Follow failed:', error.name);
    throw new GraphQLError('Unable to follow.', {
        extensions: { code: 'INTERNAL_SERVER_ERROR' },
      });
    }
  },
};

export default followUserMutation;
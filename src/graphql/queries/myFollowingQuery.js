import { GraphQLList, GraphQLNonNull } from 'graphql';
import { requireAuth } from '../../auth/guards.js';
import { getFollowing } from '../../services/followService.js';
import PublicUserType from '../types/publicUserType.js';

const myFollowingQuery = {
  type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(PublicUserType))),
  resolve: (_, args, context) => {
    const user = requireAuth(context);
    return getFollowing(user);
  },
};

export default myFollowingQuery;
import { GraphQLList, GraphQLNonNull } from 'graphql';
import { requireAuth } from '../../auth/guards.js';
import { getFollowers } from '../../services/followService.js';
import PublicUserType from '../types/publicUserType.js';

const myFollowersQuery = {
  type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(PublicUserType))),
  resolve: (_, args, context) => {
    const user = requireAuth(context);
    return getFollowers(user);
  },
};

export default myFollowersQuery;
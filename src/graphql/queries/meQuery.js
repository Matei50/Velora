import { GraphQLNonNull } from 'graphql';
import UserType from '../types/userType.js';
import { requireAuth } from '../../auth/guards.js';

const meQuery = {
  type: new GraphQLNonNull(UserType),
  resolve: (_, args, context) => requireAuth(context),
};

export default meQuery;
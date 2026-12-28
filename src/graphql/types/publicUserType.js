import { GraphQLObjectType, GraphQLID, GraphQLNonNull } from 'graphql';
import UserProfileType from './userProfileType.js';


const PublicUserType = new GraphQLObjectType({
  name: "PublicUser",
  fields: {
    id: { type: new GraphQLNonNull(GraphQLID) },
    profile: {
      type: UserProfileType,
      resolve: (user, _, context) =>
        context.loaders.profileByUserIdLoader.load(user.id),
    },
  },
});

export default PublicUserType;

import {
  GraphQLObjectType,
  GraphQLID,
  GraphQLNonNull,
  GraphQLString,
} from 'graphql';
import UserProfileType from './userProfileType.js';


const UserType = new GraphQLObjectType({
  name: "User",
  fields: {
    id: { type: new GraphQLNonNull(GraphQLID) },
    email: { type: new GraphQLNonNull(GraphQLString) },
    role: {  type: new GraphQLNonNull(GraphQLString) },
    profile: {
      type: UserProfileType,
      resolve: (user, _, context) =>
        context.loaders.profileByUserIdLoader.load(user.id),
    },
  },
});

export default UserType;

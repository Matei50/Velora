import {
  GraphQLObjectType,
  GraphQLNonNull,
  GraphQLString,
} from 'graphql';


const UserProfileType = new GraphQLObjectType({
  name: "UserProfile",
  fields: {
    displayName: { type: new GraphQLNonNull(GraphQLString) },
    bio: { type: GraphQLString },
    imageUrl: { type: GraphQLString },
    city: { type: GraphQLString },
  },
});

export default UserProfileType;

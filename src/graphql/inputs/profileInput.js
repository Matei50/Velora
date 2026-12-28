import {
  GraphQLInputObjectType,
  GraphQLInt,
  GraphQLNonNull,
  GraphQLString,
} from 'graphql';

const profileInput = new GraphQLInputObjectType({
  name: "ProfileInput",
  fields: {
    displayName: {  type: GraphQLString },
    age: { type: GraphQLInt },
    bio: { type: GraphQLString },
    imageUrl: {  type: GraphQLString },
    city: {  type: GraphQLString }
  },
});

export default profileInput;
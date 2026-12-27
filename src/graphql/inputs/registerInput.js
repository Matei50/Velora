import {
  GraphQLInputObjectType,
  GraphQLNonNull,
  GraphQLString,
} from 'graphql';

const registerInput = new GraphQLInputObjectType({
  name: "RegisterInput",
  fields: {
    email: { type: new GraphQLNonNull(GraphQLString) },
    password: { type: new GraphQLNonNull(GraphQLString) },
    displayName: {  type: new GraphQLNonNull(GraphQLString) }
  },
});

export default registerInput;
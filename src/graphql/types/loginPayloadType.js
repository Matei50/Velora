import {
  GraphQLObjectType,
  GraphQLNonNull,
  GraphQLString,
} from 'graphql';

const LoginPayloadType = new GraphQLObjectType({
  name: 'LoginPayload',
  fields: {
    token: { type: new GraphQLNonNull(GraphQLString) },
  },
});

export default LoginPayloadType;
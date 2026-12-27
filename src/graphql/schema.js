import {
    GraphQLSchema,
    GraphQLObjectType,
    GraphQLString
} from 'graphql';
import registerMutation from './mutations/registerMutation.js';
import loginMutation from './mutations/loginMutation.js';


const QueryType = new GraphQLObjectType({
    name: 'Query',
    fields: {
        health: {
            type: GraphQLString,
            resolve: () => 'OK'
        }
    }
});


const MutationType = new GraphQLObjectType({
  name: 'Mutation',
  fields: {
    register: registerMutation,
    login: loginMutation,
  },
});


export const schema = new GraphQLSchema({
    query: QueryType,
    mutation: MutationType
});
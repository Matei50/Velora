import {
    GraphQLSchema,
    GraphQLObjectType,
    GraphQLString
} from 'graphql';
import registerMutation from './mutations/registerMutation.js';
import loginMutation from './mutations/loginMutation.js';
import meQuery from './queries/meQuery.js';
import userProfileQuery from './queries/userProfileQuery.js';
import updateMyProfileMutation from './mutations/updateMyProfileMutation.js';
import followUserMutation from './mutations/followUserMutation.js';
import unfollowUserMutation from './mutations/unfollowUserMutation.js';
import myFollowingQuery from './queries/myFollowingQuery.js';
import myFollowersQuery from './queries/myFollowersQuery.js';

const QueryType = new GraphQLObjectType({
    name: 'Query',
    fields: {
        health: {
            type: GraphQLString,
            resolve: () => 'OK'
        },
        me: meQuery,
        userProfile: userProfileQuery,
        myFollowing: myFollowingQuery,
        myFollowers: myFollowersQuery
    }
});


const MutationType = new GraphQLObjectType({
  name: 'Mutation',
  fields: {
    register: registerMutation,
    login: loginMutation,
    updateMyProfile: updateMyProfileMutation,
    followUser: followUserMutation,
    unfollowUser: unfollowUserMutation,
  }
});


export const schema = new GraphQLSchema({
    query: QueryType,
    mutation: MutationType
});
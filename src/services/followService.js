import { GraphQLError } from 'graphql';
import { UniqueConstraintError } from 'sequelize';
import { Follow, User } from '../db/models/index.js';

export async function followUser(followerId, targetUserId){
    if (followerId === targetUserId){
        throw new GraphQLError('You can not follow yourself.', {
            extensions: { code: 'BAD_USER_INPUT' },
        });
    }

     const targetUser = await User.findByPk(targetUserId, {
        attributes: ['id'],
    });

    if (!targetUser) {
        throw new GraphQLError('User not found.', {
            extensions: { code: 'NOT_FOUND' },
        });
    }

    try{
        await Follow.create({ followerId, followedId: targetUserId });
        return true;
    }
    catch(error){
        if (error instanceof UniqueConstraintError) {
            throw new GraphQLError('You already follow this user.', {
                extensions: { code: 'BAD_USER_INPUT' },
            });
        }

        throw error;
    }
}


export async function unfollowUser(followerId, targetUserId){
    const deleted = await Follow.destroy({
        where: { followerId, followedId: targetUserId },
    });

    if (deleted === 0) {
        throw new GraphQLError('You do not follow this user.', {
            extensions: { code: 'NOT_FOUND' },
        });
    }

    return true;
}


export function getFollowing(user) {
  return user.getFollowing({
    attributes: ['id'],
    joinTableAttributes: [],
  });
}


export function getFollowers(user) {
  return user.getFollowers({
    attributes: ['id'],
    joinTableAttributes: [],
  });
}
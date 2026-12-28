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
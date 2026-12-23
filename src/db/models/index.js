import { sequelize } from '../sequelize.js';
import User from './User.js';
import UserProfile from './UserProfile.js';
import Follow from './Follow.js';

// Define associations

User.hasOne(UserProfile, { 
    foreignKey: 'userId', 
    as: 'profile' 
});

UserProfile.belongsTo(User, { 
    foreignKey: 'userId', 
    as: 'user' 
});

User.belongsToMany(User, {
    through: Follow,
    foreignKey: 'followerId',
    otherKey: 'followedId',
    as: 'following'
});

User.belongsToMany(User, {
    through: Follow,
    foreignKey: 'followedId',
    otherKey: 'followerId',
    as: 'followers'
});

export { sequelize, User, UserProfile, Follow };
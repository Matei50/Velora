import { sequelize } from '../sequelize.js';
import User from './User.js';
import UserProfile from './UserProfile.js';
import Follow from './Follow.js';
import Activity from './Activity.js';
import Goal from './Goal.js';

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

User.hasMany(Activity, {
    foreignKey: 'userId',
    as: 'activities'
});

Activity.belongsTo(User, {
    foreignKey: 'userId',
    as: 'author'
});

User.hasMany(Goal, {
    foreignKey: 'userId',
    as: 'goals'
});

Goal.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user'
});

export { sequelize, User, UserProfile, Follow, Activity, Goal };
import { DataTypes } from 'sequelize';
import { sequelize } from '../sequelize.js';

const Follow = sequelize.define('Follow', 
{
  // PK
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,       
    autoIncrement: true,
  },
  // FK
  followerId: {
    type: DataTypes.INTEGER,  
    allowNull: false,     
    references: {
        model: 'users',
        key: 'id'
    },
    onDelete: 'CASCADE'
  },
   // FK
  followedId: {
    type: DataTypes.INTEGER,  
    allowNull: false,     
    references: {
        model: 'users',
        key: 'id'
    },
    onDelete: 'CASCADE'
  }
},
{
  tableName: 'follows',
  timestamps: true,
  updatedAt: false,
  indexes: [
        {
            // you can not follow a person 2 times
            unique: true,
            fields: ['followerId', 'followedId']
        },
        {
            // for search
            fields: ['followedId']
        }
    ]
});

export default Follow;
import { DataTypes } from 'sequelize';
import { sequelize } from '../sequelize.js';

// info in the app
const UserProfile = sequelize.define('UserProfile', 
{
  // PK
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,       
    autoIncrement: true,
  },
  // FK
  userId: {
    type: DataTypes.INTEGER,  
    allowNull: false,     
    unique: true,
    references: {
        model: 'users',
        key: 'id'
    },
    onDelete: 'CASCADE'
  },
  displayName: {
    type: DataTypes.STRING,
    allowNull: false, 
  },
  age: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
        min: 0
    }
  },
   bio: {
    type: DataTypes.TEXT,
    allowNull: true, 
  },
   imageUrl: {
    type: DataTypes.STRING,
    allowNull: true, 
  },
   city: {
    type: DataTypes.STRING,
    allowNull: true, 
  },
},
{
  tableName: 'user_profiles',
  timestamps: true,
});

export default UserProfile;
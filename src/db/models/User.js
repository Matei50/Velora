import { DataTypes } from 'sequelize';
import { sequelize } from '../sequelize.js';

// the account
const User = sequelize.define('User', 
{
  // PK
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,       
    autoIncrement: true,
  },
  // Unique
  email:  {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,  
    validate: {
        isEmail: true
    }
  },
  passwordHash: {
    type: DataTypes.STRING,
    allowNull: false, 
  },
  // user/admin
  role: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'user',
    validate: {
        isIn: [['user', 'admin']]
    }
  }
},
{
  tableName: 'users',
  timestamps: true,      // createdAt + updatedAt
});

export default User;
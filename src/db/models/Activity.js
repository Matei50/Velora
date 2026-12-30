import { DataTypes } from 'sequelize';
import { sequelize } from '../sequelize.js';

const Activity = sequelize.define('Activity',
{
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id',
    },
    onDelete: 'CASCADE',
  },
  sport: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isIn: [['run', 'cycle', 'walk']],
    },
  },
  distanceKm: {
    type: DataTypes.FLOAT,
    allowNull: false,
    validate: {
      isPositive(value) {
        if (!(Number.isFinite(value) && value > 0)) {
          throw new Error('distanceKm must be greater than 0.');
        }
      },
    },
  },
  durationSeconds: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      isPositiveInteger(value) {
        if (!(Number.isInteger(value) && value > 0)) {
          throw new Error('durationSeconds must be a positive integer.');
        }
      },
    },
  },
  startedAt: {
    type: DataTypes.DATE,
    allowNull: false,
    validate: {
      isValidDate(value) {
        if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
          throw new Error('startedAt must be a valid date.');
        }
      },
    },
  },
  visibility: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'private',
    validate: {
      isIn: [['public', 'private']],
    },
  },
},
{
  tableName: 'activities',
  timestamps: true,
  indexes: [
    { fields: ['userId', 'startedAt'] },
    { fields: ['visibility', 'startedAt'] },
  ],
});

export default Activity;

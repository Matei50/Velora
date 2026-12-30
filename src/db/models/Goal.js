import { DataTypes } from 'sequelize';
import { sequelize } from '../sequelize.js';

const Goal = sequelize.define('Goal',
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
  targetKm: {
    type: DataTypes.FLOAT,
    allowNull: false,
    validate: {
      isPositive(value) {
        if (!(Number.isFinite(value) && value > 0)) {
          throw new Error('targetKm must be greater than 0.');
        }
      },
    },
  },
  periodStart: {
    type: DataTypes.DATE,
    allowNull: false,
    validate: {
      isValidDate(value) {
        if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
          throw new Error('periodStart must be a valid date.');
        }
      },
    },
  },
  periodEnd: {
    type: DataTypes.DATE,
    allowNull: false,
    validate: {
      isValidDate(value) {
        if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
          throw new Error('periodEnd must be a valid date.');
        }
      },
    },
  },
},
{
  tableName: 'goals',
  timestamps: true,
  indexes: [
    { fields: ['userId', 'periodStart'] },
  ],
});

export default Goal;

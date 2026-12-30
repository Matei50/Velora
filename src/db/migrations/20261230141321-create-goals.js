'use strict';
const { DataTypes } = require('sequelize');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.createTable('goals', {
        id: {
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
          type: DataTypes.INTEGER
        },
        userId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: 'users',
            key: 'id'
          },
          onDelete: 'CASCADE'
        },
        targetKm: {
          type: DataTypes.FLOAT,
          allowNull: false
        },
        periodStart: {
          type: DataTypes.DATE,
          allowNull: false
        },
        periodEnd: {
          type: DataTypes.DATE,
          allowNull: false
        },
        createdAt: {
          allowNull: false,
          type: DataTypes.DATE
        },
        updatedAt: {
          allowNull: false,
          type: DataTypes.DATE
        }
      }, { transaction });

      await queryInterface.addIndex(
        'goals',
        ['userId', 'periodStart'],
        { transaction }
      );
    });
  },

  async down (queryInterface) {
    await queryInterface.dropTable('goals');
  }
};

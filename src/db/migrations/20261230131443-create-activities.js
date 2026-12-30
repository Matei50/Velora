'use strict';
const { DataTypes } = require('sequelize');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.createTable('activities', {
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
        sport: {
          type: DataTypes.STRING,
          allowNull: false
        },
        distanceKm: {
          type: DataTypes.FLOAT,
          allowNull: false
        },
        durationSeconds: {
          type: DataTypes.INTEGER,
          allowNull: false
        },
        startedAt: {
          type: DataTypes.DATE,
          allowNull: false
        },
        visibility: {
          type: DataTypes.STRING,
          allowNull: false,
          defaultValue: 'private'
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
        'activities',
        ['userId', 'startedAt'],
        { transaction }
      );

      await queryInterface.addIndex(
        'activities',
        ['visibility', 'startedAt'],
        { transaction }
      );
    });
  },

  async down (queryInterface) {
    await queryInterface.dropTable('activities');
  }
};

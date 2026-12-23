'use strict';
const { DataTypes } = require('sequelize');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface) {
    await queryInterface.createTable('follows', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: DataTypes.INTEGER
      },
      
      followerId: {
        type: DataTypes.INTEGER,  
        allowNull: false,     
        references: {
            model: 'users',
            key: 'id'
        },
        onDelete: 'CASCADE'
      },
      followedId: {
        type: DataTypes.INTEGER,  
        allowNull: false,     
        references: {
            model: 'users',
            key: 'id'
        },
        onDelete: 'CASCADE'
      },
      createdAt: {
        allowNull: false,
        type: DataTypes.DATE
      },
    });

    await queryInterface.addIndex(
        'follows',
        ['followerId', 'followedId'],
        { unique: true }
    );

    await queryInterface.addIndex(
        'follows',
        ['followedId']
    );
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('follows');
  }
};

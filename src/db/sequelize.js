import { Sequelize } from 'sequelize';
import dbConfig from './config.cjs';
import { config } from '../config/env.js';

export const sequelize = new Sequelize(
    dbConfig[config.nodeEnv]
);
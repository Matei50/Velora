import { Sequelize } from 'sequelize';
import dbConfig from './config.cjs';
import env from '../config/env.cjs';

const { config } = env;

export const sequelize = new Sequelize(
    dbConfig[config.nodeEnv]
);
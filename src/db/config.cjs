const { config } = require('../config/env.cjs');

module.exports = {
    development: {
        dialect: 'sqlite',
        storage: config.dbStorage,
        logging: false
    },
    test: {
        dialect: 'sqlite',
        storage: config.dbTestStorage,
        logging: false
    },
    production: {
        dialect: 'sqlite',
        storage: config.dbStorage,
        logging: false
    }
};
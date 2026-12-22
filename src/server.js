import app from './app.js';
import { config } from './config/env.js';
import { sequelize } from './db/sequelize.js';

try {
    await sequelize.authenticate();
    console.log('Database connected successfully');

    app.listen(config.port, () => {
        console.log(`Velora API running on port ${config.port}`);
    });
} catch (error) {
    console.error('Server startup failed:', error);
    process.exit(1);
}
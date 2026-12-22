import app from './app.js';
import { config } from './config/env.js';

app.listen(config.port, () => {
    console.log(`Velora API running on port ${config.port}`);
});
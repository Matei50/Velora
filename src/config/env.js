import 'dotenv/config';

const requiredVariables = [
    'PORT',
    'NODE_ENV',
    'CORS_ORIGIN',
    'DB_STORAGE',
    'DB_TEST_STORAGE'
];

for (const variable of requiredVariables) {
    if (!process.env[variable]?.trim()) {
        throw new Error(`Missing environment variable: ${variable}`);
    }
}

const port = Number(process.env.PORT);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Invalid PORT');
}

if (!['development', 'test', 'production'].includes(process.env.NODE_ENV)) {
    throw new Error('Invalid NODE_ENV');
}

export const config = {
    port,
    nodeEnv: process.env.NODE_ENV,
    corsOrigin: process.env.CORS_ORIGIN,
    dbStorage: process.env.DB_STORAGE,
    dbTestStorage: process.env.DB_TEST_STORAGE
};
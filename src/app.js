import express from 'express';
import cors from 'cors';
import { createHandler } from 'graphql-http/lib/use/express';
import { schema } from './graphql/schema.js';
import { config } from './config/env.js';

const app = express();

app.use(cors({
    origin: config.corsOrigin
}));

app.all('/graphql', createHandler({
    schema
}));

export default app;
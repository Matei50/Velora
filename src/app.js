import express from 'express';
import cors from 'cors';
import { createHandler } from 'graphql-http/lib/use/express';
import { schema } from './graphql/schema.js';
import { config } from './config/env.js';
import { getUserFromRequest } from './auth/context.js';
import { createLoaders } from './graphql/loaders/index.js';

const app = express();

app.use(cors({
    origin: config.corsOrigin
}));

app.all('/graphql', createHandler({
    schema,
    context: async (req) => ({
        currentUser: await getUserFromRequest(req.raw),
        loaders: createLoaders(),
    }),
}));

export default app;
import { afterAll, expect, test } from '@jest/globals';
import request from 'supertest';
import app from '../../src/app.js';
import { sequelize } from '../../src/db/models/index.js';

afterAll(async () => {
  await sequelize.close();
});

test('Health returns OK without authentication', async () => {
  const response = await request(app)
    .post('/graphql')
    .send({ query: 'query Health { health }' })
    .expect(200);

  expect(response.body).toEqual({ data: { health: 'OK' } });
});
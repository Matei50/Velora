import { execSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { resolve } from 'node:path';
import dbConfig from './config.cjs';

const [flag, env] = process.argv.slice(2);

if (flag !== '--env' || !['test', 'development'].includes(env) ||
    process.env.NODE_ENV === 'production') {
  throw new Error('Use --env test or --env development.');
}

const file = env === 'test' ? 'data/test.sqlite' : 'data/velora.sqlite';

if (resolve(dbConfig[env].storage) !== resolve(file)) {
  throw new Error('Unexpected database path.');
}

rmSync(file, { force: true });
execSync(`npm run db:migrate -- --env ${env}`, { stdio: 'inherit' });
execSync(`npm run db:seed -- --env ${env}`, { stdio: 'inherit' });
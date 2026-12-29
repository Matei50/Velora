process.env.NODE_ENV = 'test';

const minimumCoverage = { lines: 70 };

export default {
  testEnvironment: 'node',
  transform: {},

  collectCoverage: true,
  collectCoverageFrom: ['src/**/*.{js,cjs,mjs}'],

  coverageThreshold: {
    './src/services/': minimumCoverage,
    './src/graphql/mutations/': minimumCoverage,
    './src/graphql/queries/': minimumCoverage,
    './src/graphql/types/publicUserType.js': minimumCoverage,
    './src/graphql/types/userType.js': minimumCoverage,
    './src/graphql/schema.js': minimumCoverage,
  },
};
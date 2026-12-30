import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const repositoryRoot = fileURLToPath(new URL('..', import.meta.url));

export default defineConfig(({ mode }) => {
  // Use the same PORT as the Express server (root .env)
  const { PORT = '3000' } = loadEnv(mode, repositoryRoot, 'PORT');

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/graphql': `http://localhost:${PORT}`,
      },
    },
  };
});

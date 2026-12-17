import { defineConfig } from 'drizzle-kit';

try {
  process.loadEnvFile('.env');
} catch {
  // Ignore when .env is absent
}

try {
  process.loadEnvFile('.env.local');
} catch {
  // Ignore when env vars are injected directly by host environment
}

export default defineConfig({
  schema: './src/db/schema.js',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
});

import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'drizzle-kit';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Load .env from this package (Node 20.11+) so DATABASE_URL is set when running db:migrate
if (typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(path.resolve(__dirname, '.env'));
}

export default defineConfig({
  schema: './src/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});

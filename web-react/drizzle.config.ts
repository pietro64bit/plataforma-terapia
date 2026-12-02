import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { config as loadEnv } from 'dotenv'
import { defineConfig } from 'drizzle-kit'

const currentDir = dirname(fileURLToPath(import.meta.url))

// Load environment variables in priority order (local overrides base, web-react overrides repo root).
for (const envPath of [
  resolve(currentDir, '.env.local'),
  resolve(currentDir, '.env'),
  resolve(currentDir, '../.env.local'),
  resolve(currentDir, '../.env'),
]) {
  loadEnv({ path: envPath })
}

export default defineConfig({
  dialect: 'postgresql',
  schema: './api/_lib/schema.ts',
  out: './drizzle',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
})

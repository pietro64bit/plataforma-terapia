import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { NeonHttpDatabase } from 'drizzle-orm/neon-http'
import { migrate as migrateNeonHttp } from 'drizzle-orm/neon-http/migrator'
import { migrate as migrateNodePg } from 'drizzle-orm/node-postgres/migrator'
import { createDb, loadLocalEnv } from '../api/_lib/db.ts'
import type { schema } from '../api/_lib/schema.ts'

const scriptsDir = dirname(fileURLToPath(import.meta.url))
const defaultMigrationsFolder = resolve(scriptsDir, '../drizzle')

/**
 * Resolves the PostgreSQL connection string for schema migrations, preferring
 * an explicit URL, then `DATABASE_URL_UNPOOLED`, and finally `DATABASE_URL`.
 * Blank or whitespace-only values are ignored.
 */
export function resolveMigrationDatabaseUrl(
  explicitUrl?: string,
  env: NodeJS.ProcessEnv = process.env,
): string | undefined {
  const candidates = [explicitUrl, env.DATABASE_URL_UNPOOLED, env.DATABASE_URL]
  for (const candidate of candidates) {
    const trimmed = candidate?.trim()
    if (trimmed) {
      return trimmed
    }
  }
  return undefined
}

/**
 * Applies pending SQL migrations from `web-react/drizzle/` using the active database driver.
 */
export async function runMigrations(
  url?: string,
  envDriver?: string,
  migrationsFolder = defaultMigrationsFolder,
): Promise<void> {
  loadLocalEnv()

  const connectionUrl = resolveMigrationDatabaseUrl(url)
  const connection = createDb(connectionUrl, envDriver)
  try {
    if (connection.driver === 'local') {
      await migrateNodePg(connection.db, { migrationsFolder })
    } else {
      await migrateNeonHttp(connection.db as unknown as NeonHttpDatabase<typeof schema>, {
        migrationsFolder,
      })
    }
  } finally {
    await connection.close()
  }
}

const isEntrypoint =
  process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isEntrypoint) {
  runMigrations()
    .then(() => {
      console.log('Database migrations applied successfully.')
      process.exit(0)
    })
    .catch((error: unknown) => {
      const message = error instanceof Error ? error.message : 'Unknown migration error'
      console.error(`Failed to apply database migrations: ${message}`)
      process.exit(1)
    })
}

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { neon } from '@neondatabase/serverless'
import { sql } from 'drizzle-orm'
import { drizzle as drizzleNeonHttp } from 'drizzle-orm/neon-http'
import { drizzle as drizzleNodePg, type NodePgDatabase } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { schema } from './schema.ts'

/** Supported PostgreSQL driver backends. */
export type DbDriver = 'local' | 'neon'

/** Unified Drizzle database type compatible with both local pg and Neon HTTP drivers. */
export type AppDatabase = NodePgDatabase<typeof schema>

/** Database handle pairing a Drizzle instance with its driver metadata and cleanup hook. */
export interface DbConnection {
  db: AppDatabase
  driver: DbDriver
  pool: Pool | null
  close: () => Promise<void>
}

const LOCAL_DB_HOSTS = new Set(['localhost', '127.0.0.1', '::1', 'postgres-dev', 'postgres-test'])

let envLoaded = false
let defaultConnection: DbConnection | null = null

/**
 * Parses a `.env`-formatted file and populates `process.env` without overwriting
 * variables that are already defined in the environment.
 */
function parseAndApplyEnvFile(filePath: string): void {
  if (!existsSync(filePath)) return

  const content = readFileSync(filePath, 'utf8')
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue

    const normalized = line.startsWith('export ') ? line.slice('export '.length).trim() : line
    const separatorIndex = normalized.indexOf('=')
    if (separatorIndex <= 0) continue

    const key = normalized.slice(0, separatorIndex).trim()
    if (!key || process.env[key] !== undefined) continue

    let value = normalized.slice(separatorIndex + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }

    process.env[key] = value
  }
}

/**
 * Loads `.env.local` and `.env` files from `web-react/` and the repository root
 * when running outside Vercel's managed runtime.
 */
export function loadLocalEnv(): void {
  if (envLoaded || process.env.VERCEL) return
  envLoaded = true

  const libDir = dirname(fileURLToPath(import.meta.url))
  const webReactDir = resolve(libDir, '../..')
  const repoRootDir = resolve(webReactDir, '..')

  const candidatePaths = [
    resolve(webReactDir, '.env.local'),
    resolve(webReactDir, '.env'),
    resolve(repoRootDir, '.env.local'),
    resolve(repoRootDir, '.env'),
  ]

  for (const envPath of candidatePaths) {
    parseAndApplyEnvFile(envPath)
  }
}

/**
 * Determines whether to use the local `node-postgres` pool or the Neon HTTP driver.
 */
export function resolveDbDriver(url?: string, envDriver?: string): DbDriver {
  const explicit = (envDriver ?? process.env.DB_DRIVER)?.trim().toLowerCase()
  if (explicit === 'neon') return 'neon'
  if (explicit === 'local') return 'local'

  if (url) {
    try {
      const parsed = new URL(url)
      const hostname = parsed.hostname.replace(/^\[|\]$/g, '').toLowerCase()
      if (LOCAL_DB_HOSTS.has(hostname)) {
        return 'local'
      }
    } catch {
      // Fall through to the default remote driver when the URL cannot be parsed.
    }
  }

  return 'neon'
}

/**
 * Creates a standalone Drizzle database connection using the resolved driver.
 */
export function createDb(url?: string, envDriver?: string): DbConnection {
  loadLocalEnv()

  const connectionString = url ?? process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is not set.')
  }

  const driver = resolveDbDriver(connectionString, envDriver)

  if (driver === 'local') {
    const pool = new Pool({ connectionString })
    const database = drizzleNodePg(pool, { schema })
    return {
      db: database,
      driver,
      pool,
      close: async () => {
        await pool.end()
      },
    }
  }

  const client = neon(connectionString)
  const database = drizzleNeonHttp(client, { schema }) as unknown as AppDatabase
  return {
    db: database,
    driver,
    pool: null,
    close: async () => {},
  }
}

/**
 * Returns the lazily initialized default Drizzle database instance.
 */
export function getDb(): AppDatabase {
  if (!defaultConnection) {
    defaultConnection = createDb()
  }
  return defaultConnection.db
}

/**
 * Closes the default database connection pool (if active) and resets the singleton.
 */
export async function closeDb(): Promise<void> {
  if (!defaultConnection) return
  const connection = defaultConnection
  defaultConnection = null
  await connection.close()
}

/**
 * Lazily initialized default database proxy so importing this module does not
 * require `DATABASE_URL` to be present until a query is actually executed.
 */
export const db: AppDatabase = new Proxy({} as AppDatabase, {
  get(_target, prop, receiver) {
    const instance = getDb()
    const value = Reflect.get(instance, prop, receiver)
    return typeof value === 'function' ? value.bind(instance) : value
  },
  has(_target, prop) {
    return Reflect.has(getDb(), prop)
  },
  ownKeys() {
    return Reflect.ownKeys(getDb())
  },
  getOwnPropertyDescriptor(_target, prop) {
    return Reflect.getOwnPropertyDescriptor(getDb(), prop)
  },
})

/**
 * Checks database connectivity by executing `SELECT 1`.
 * Returns `false` on any error without exposing connection credentials.
 */
export async function checkDatabaseHealth(database?: AppDatabase): Promise<boolean> {
  try {
    const target = database ?? getDb()
    await target.execute(sql`SELECT 1`)
    return true
  } catch {
    return false
  }
}

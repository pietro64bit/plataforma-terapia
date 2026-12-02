import { spawnSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { closeDb } from '../api/_lib/db.ts'
import { resolveMigrationDatabaseUrl, runMigrations } from './migrate.ts'
import { seedProfissionais } from './seed.ts'

/** Injectable step runners used by the Vercel build orchestrator. */
export interface VercelBuildDeps {
  migrate: () => Promise<void>
  seed: () => Promise<void>
  build: () => Promise<void>
}

/** Options for configuring the Vercel build orchestrator. */
export interface VercelBuildOptions {
  env?: NodeJS.ProcessEnv
  deps?: Partial<VercelBuildDeps>
}

const scriptsDir = dirname(fileURLToPath(import.meta.url))
const webReactDir = resolve(scriptsDir, '..')

/**
 * Executes a command synchronously inside `web-react/` with inherited stdio.
 * Throws an error if the process fails to spawn or exits with a non-zero code.
 */
async function runCommand(command: string, args: string[]): Promise<void> {
  const result = spawnSync(command, args, {
    cwd: webReactDir,
    stdio: 'inherit',
    env: process.env,
  })

  if (result.error) {
    throw result.error
  }

  if (result.status !== 0) {
    const exitCode = result.status ?? 1
    throw new Error(`Command "${command} ${args.join(' ')}" failed with exit code ${exitCode}.`)
  }
}

/**
 * Orchestrates the Vercel build lifecycle:
 * - Runs Drizzle migrations on `production` and `preview` when a database URL is available.
 * - Runs idempotent base seeding on `production` when a database URL is available.
 * - Executes the frontend build (`npm run build`).
 *
 * Any failure in migration or seeding aborts the build immediately (fail-fast).
 */
export async function runVercelBuild(options: VercelBuildOptions = {}): Promise<void> {
  const env = options.env ?? process.env
  const deps: VercelBuildDeps = {
    migrate: () => runMigrations(),
    seed: async () => {
      try {
        await seedProfissionais()
      } finally {
        await closeDb()
      }
    },
    build: () => runCommand('npm', ['run', 'build']),
    ...options.deps,
  }

  const vercelEnv = env.VERCEL_ENV?.trim().toLowerCase()
  const hasDbUrl = Boolean(resolveMigrationDatabaseUrl(undefined, env))

  if ((vercelEnv === 'production' || vercelEnv === 'preview') && hasDbUrl) {
    await deps.migrate()
  }

  if (vercelEnv === 'production' && hasDbUrl) {
    await deps.seed()
  }

  await deps.build()
}

const isEntrypoint =
  process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isEntrypoint) {
  runVercelBuild()
    .then(() => {
      process.exit(0)
    })
    .catch((error: unknown) => {
      const message = error instanceof Error ? error.message : 'Unknown Vercel build error'
      const sanitizedMessage = message.replace(
        /postgres(?:ql)?:\/\/[^\s'"]+/gi,
        '[REDACTED_DATABASE_URL]',
      )
      console.error(`Vercel build pipeline failed: ${sanitizedMessage}`)
      process.exit(1)
    })
}

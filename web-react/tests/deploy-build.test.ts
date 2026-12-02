import { describe, expect, it, vi } from 'vitest'
import { resolveMigrationDatabaseUrl } from '../scripts/migrate.ts'
import { runVercelBuild } from '../scripts/vercel-build.ts'

describe('resolveMigrationDatabaseUrl', () => {
  it('prioritizes explicitUrl over DATABASE_URL_UNPOOLED and DATABASE_URL', () => {
    const result = resolveMigrationDatabaseUrl('postgresql://explicit-host/db', {
      DATABASE_URL_UNPOOLED: 'postgresql://unpooled-host/db',
      DATABASE_URL: 'postgresql://pooled-host/db',
    })

    expect(result).toBe('postgresql://explicit-host/db')
  })

  it('prioritizes DATABASE_URL_UNPOOLED over DATABASE_URL when explicitUrl is not provided', () => {
    const result = resolveMigrationDatabaseUrl(undefined, {
      DATABASE_URL_UNPOOLED: 'postgresql://unpooled-host/db',
      DATABASE_URL: 'postgresql://pooled-host/db',
    })

    expect(result).toBe('postgresql://unpooled-host/db')
  })

  it('falls back to DATABASE_URL when DATABASE_URL_UNPOOLED is missing or blank', () => {
    const missingUnpooled = resolveMigrationDatabaseUrl(undefined, {
      DATABASE_URL: 'postgresql://pooled-host/db',
    })
    const blankUnpooled = resolveMigrationDatabaseUrl(undefined, {
      DATABASE_URL_UNPOOLED: '   ',
      DATABASE_URL: 'postgresql://pooled-host/db',
    })

    expect(missingUnpooled).toBe('postgresql://pooled-host/db')
    expect(blankUnpooled).toBe('postgresql://pooled-host/db')
  })

  it('returns undefined when no valid database URL is present', () => {
    expect(resolveMigrationDatabaseUrl(undefined, {})).toBeUndefined()
    expect(
      resolveMigrationDatabaseUrl('   ', {
        DATABASE_URL_UNPOOLED: '',
        DATABASE_URL: ' \t\n ',
      }),
    ).toBeUndefined()
  })
})

describe('runVercelBuild', () => {
  it('runs migrate -> seed -> build in order when VERCEL_ENV is production and DATABASE_URL is set', async () => {
    const executionOrder: string[] = []
    const migrate = vi.fn(async () => {
      executionOrder.push('migrate')
    })
    const seed = vi.fn(async () => {
      executionOrder.push('seed')
    })
    const build = vi.fn(async () => {
      executionOrder.push('build')
    })

    await runVercelBuild({
      env: {
        VERCEL_ENV: 'production',
        DATABASE_URL: 'postgresql://prod-host/db',
      },
      deps: { migrate, seed, build },
    })

    expect(executionOrder).toEqual(['migrate', 'seed', 'build'])
    expect(migrate).toHaveBeenCalledTimes(1)
    expect(seed).toHaveBeenCalledTimes(1)
    expect(build).toHaveBeenCalledTimes(1)
  })

  it('runs migrate -> build without seed when VERCEL_ENV is preview and DATABASE_URL_UNPOOLED is set', async () => {
    const executionOrder: string[] = []
    const migrate = vi.fn(async () => {
      executionOrder.push('migrate')
    })
    const seed = vi.fn(async () => {
      executionOrder.push('seed')
    })
    const build = vi.fn(async () => {
      executionOrder.push('build')
    })

    await runVercelBuild({
      env: {
        VERCEL_ENV: 'preview',
        DATABASE_URL_UNPOOLED: 'postgresql://preview-unpooled-host/db',
      },
      deps: { migrate, seed, build },
    })

    expect(executionOrder).toEqual(['migrate', 'build'])
    expect(migrate).toHaveBeenCalledTimes(1)
    expect(seed).not.toHaveBeenCalled()
    expect(build).toHaveBeenCalledTimes(1)
  })

  it('runs only build when VERCEL_ENV is not set (local build)', async () => {
    const migrate = vi.fn(async () => {})
    const seed = vi.fn(async () => {})
    const build = vi.fn(async () => {})

    await runVercelBuild({
      env: {
        DATABASE_URL: 'postgresql://local-host/db',
      },
      deps: { migrate, seed, build },
    })

    expect(migrate).not.toHaveBeenCalled()
    expect(seed).not.toHaveBeenCalled()
    expect(build).toHaveBeenCalledTimes(1)
  })

  it.each(['production', 'preview'] as const)(
    'fails fast when migrate throws in %s without running seed or build',
    async (vercelEnv) => {
      const migrationError = new Error('Migration failed: invalid SQL')
      const migrate = vi.fn(async () => {
        throw migrationError
      })
      const seed = vi.fn(async () => {})
      const build = vi.fn(async () => {})

      await expect(
        runVercelBuild({
          env: {
            VERCEL_ENV: vercelEnv,
            DATABASE_URL: 'postgresql://db-host/app',
          },
          deps: { migrate, seed, build },
        }),
      ).rejects.toThrow(migrationError)

      expect(migrate).toHaveBeenCalledTimes(1)
      expect(seed).not.toHaveBeenCalled()
      expect(build).not.toHaveBeenCalled()
    },
  )

  it('fails fast when seed throws in production without running build', async () => {
    const seedError = new Error('Seed failed: unique constraint violation')
    const migrate = vi.fn(async () => {})
    const seed = vi.fn(async () => {
      throw seedError
    })
    const build = vi.fn(async () => {})

    await expect(
      runVercelBuild({
        env: {
          VERCEL_ENV: 'production',
          DATABASE_URL: 'postgresql://prod-host/db',
        },
        deps: { migrate, seed, build },
      }),
    ).rejects.toThrow(seedError)

    expect(migrate).toHaveBeenCalledTimes(1)
    expect(seed).toHaveBeenCalledTimes(1)
    expect(build).not.toHaveBeenCalled()
  })
})

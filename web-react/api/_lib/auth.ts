import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { getDb, loadLocalEnv, type AppDatabase } from './db.ts'
import { schema } from './schema.ts'

const DEV_FALLBACK_SECRET = 'dev-only-better-auth-secret-change-in-production-32chars'

/**
 * Normalizes a host or URL string into an origin URL with an explicit scheme.
 */
function toOriginUrl(value: string): string {
  const trimmed = value.trim().replace(/\/+$/, '')
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed
  }
  return `https://${trimmed}`
}

/**
 * Resolves the canonical Better Auth base URL from environment variables.
 */
function resolveBaseUrl(): string {
  if (process.env.BETTER_AUTH_URL) {
    return process.env.BETTER_AUTH_URL
  }
  if (process.env.VERCEL_URL) {
    return toOriginUrl(process.env.VERCEL_URL)
  }
  return 'http://localhost:3000'
}

/**
 * Resolves the list of trusted origins for Better Auth CSRF and origin checks.
 */
function resolveTrustedOrigins(baseURL: string): string[] {
  const origins = new Set<string>([
    toOriginUrl(baseURL),
    'http://localhost:5173',
    'http://localhost:3000',
  ])

  if (process.env.VERCEL_URL) {
    origins.add(toOriginUrl(process.env.VERCEL_URL))
  }

  if (process.env.VERCEL_BRANCH_URL) {
    origins.add(toOriginUrl(process.env.VERCEL_BRANCH_URL))
  }

  return Array.from(origins)
}

/**
 * Creates a configured Better Auth instance backed by Drizzle and PostgreSQL.
 * Accepts an optional database instance so tests can inject an isolated database.
 */
export function createAuth(database?: AppDatabase) {
  loadLocalEnv()

  const baseURL = resolveBaseUrl()
  const secret =
    process.env.BETTER_AUTH_SECRET ||
    (process.env.NODE_ENV !== 'production' ? DEV_FALLBACK_SECRET : undefined)

  return betterAuth({
    database: drizzleAdapter(database ?? getDb(), {
      provider: 'pg',
      schema,
    }),
    basePath: '/api/auth',
    baseURL,
    secret,
    trustedOrigins: resolveTrustedOrigins(baseURL),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      async sendResetPassword({ user, url }) {
        console.info(`[BetterAuth][DevReset] Reset link for ${user.email}: ${url}`)
      },
    },
  })
}

/** Better Auth instance type produced by `createAuth`. */
export type AuthInstance = ReturnType<typeof createAuth>

/** Authenticated session payload returned by Better Auth `api.getSession`. */
export type AuthenticatedSession = NonNullable<
  Awaited<ReturnType<AuthInstance['api']['getSession']>>
>

let defaultAuth: AuthInstance | null = null

/**
 * Returns the lazily initialized default Better Auth singleton instance.
 */
export function getAuth(): AuthInstance {
  if (!defaultAuth) {
    defaultAuth = createAuth()
  }
  return defaultAuth
}

/**
 * Resets the cached Better Auth singleton instance (intended for tests).
 */
export function resetAuth(): void {
  defaultAuth = null
}

/**
 * Safely resolves the authenticated Better Auth session from an incoming Web Request.
 * Returns `{ user, session }` when authenticated, or `null` when unauthenticated or on error.
 */
export async function getAuthenticatedSession(
  request: Request,
  authInstance?: AuthInstance,
): Promise<AuthenticatedSession | null> {
  try {
    const auth = authInstance ?? getAuth()
    const result = await auth.api.getSession({ headers: request.headers })
    if (!result || !result.user || !result.session) {
      return null
    }
    return result
  } catch {
    return null
  }
}

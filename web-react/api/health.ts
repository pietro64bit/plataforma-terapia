import { checkDatabaseHealth, type AppDatabase } from './_lib/db.ts'

/**
 * Verifies database connectivity and returns a sanitized JSON health status response.
 * Accepts an optional database instance so tests can inject an isolated database.
 */
export async function handleHealthCheck(database?: AppDatabase): Promise<Response> {
  try {
    const isHealthy = await checkDatabaseHealth(database)
    if (isHealthy) {
      return Response.json(
        { status: 'ok', database: 'connected' },
        { status: 200 },
      )
    }

    return Response.json(
      { error: 'Database unavailable' },
      { status: 503 },
    )
  } catch {
    return Response.json(
      { error: 'Database unavailable' },
      { status: 503 },
    )
  }
}

/**
 * Handles GET requests to `/api/health`.
 */
export async function GET(): Promise<Response> {
  return handleHealthCheck()
}

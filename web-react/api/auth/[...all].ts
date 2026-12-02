import { getAuth } from '../_lib/auth.js'

/**
 * Delegates incoming authentication requests to Better Auth while ensuring
 * unexpected errors return a sanitized 500 JSON response without leaking internals.
 */
async function handleAuthRequest(request: Request): Promise<Response> {
  try {
    return await getAuth().handler(request)
  } catch {
    return Response.json(
      { error: 'Internal authentication error' },
      { status: 500 },
    )
  }
}

/**
 * Handles GET requests under `/api/auth/*`.
 */
export async function GET(request: Request): Promise<Response> {
  return handleAuthRequest(request)
}

/**
 * Handles POST requests under `/api/auth/*`.
 */
export async function POST(request: Request): Promise<Response> {
  return handleAuthRequest(request)
}

/**
 * Handles CORS preflight OPTIONS requests under `/api/auth/*`.
 */
export async function OPTIONS(request: Request): Promise<Response> {
  return handleAuthRequest(request)
}

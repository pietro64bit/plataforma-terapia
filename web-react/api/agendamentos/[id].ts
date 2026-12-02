import { and, eq } from 'drizzle-orm'
import { getAuthenticatedSession, type AuthInstance } from '../_lib/auth.ts'
import { getDb, type AppDatabase } from '../_lib/db.ts'
import { agendamentos } from '../_lib/schema.ts'

/** Optional dependencies injected for isolated testing of appointment item handlers. */
export interface AgendamentoItemHandlerDeps {
  database?: AppDatabase
  auth?: AuthInstance
}

/**
 * Extracts the appointment identifier from the last path segment of the request URL.
 */
function extractIdFromRequest(request: Request): string {
  try {
    const pathname = new URL(request.url).pathname
    const lastSegment = pathname.split('/').pop() ?? ''
    return decodeURIComponent(lastSegment).trim()
  } catch {
    return ''
  }
}

/**
 * Deletes an existing appointment owned by the authenticated user.
 * Returns 401 when unauthenticated, 400 when `id` is empty, 404 when not found,
 * 403 when owned by another user, and 204 when successfully deleted.
 */
export async function handleDeleteAgendamento(
  request: Request,
  id: string,
  deps?: AgendamentoItemHandlerDeps,
): Promise<Response> {
  try {
    const session = await getAuthenticatedSession(request, deps?.auth)
    if (!session) {
      return Response.json({ error: 'Authentication required' }, { status: 401 })
    }

    const normalizedId = id.trim()
    if (!normalizedId) {
      return Response.json({ error: 'Appointment id is required' }, { status: 400 })
    }

    const database = deps?.database ?? getDb()
    const [existing] = await database
      .select()
      .from(agendamentos)
      .where(eq(agendamentos.id, normalizedId))
      .limit(1)

    if (!existing) {
      return Response.json({ error: 'Appointment not found' }, { status: 404 })
    }

    if (existing.userId !== session.user.id) {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    await database
      .delete(agendamentos)
      .where(and(eq(agendamentos.id, normalizedId), eq(agendamentos.userId, session.user.id)))

    return new Response(null, { status: 204 })
  } catch {
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}

/**
 * Handles DELETE requests to `/api/agendamentos/:id`.
 */
export async function DELETE(request: Request): Promise<Response> {
  const id = extractIdFromRequest(request)
  return handleDeleteAgendamento(request, id)
}

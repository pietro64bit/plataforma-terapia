import { randomUUID } from 'node:crypto'
import { desc, eq } from 'drizzle-orm'
import { getAuthenticatedSession, type AuthInstance } from '../_lib/auth.js'
import { getDb, type AppDatabase } from '../_lib/db.js'
import { agendamentos } from '../_lib/schema.js'

/** Optional dependencies injected for isolated testing of appointment handlers. */
export interface AgendamentosHandlerDeps {
  database?: AppDatabase
  auth?: AuthInstance
}

/** Expected JSON body shape for creating a new appointment. */
interface CreateAgendamentoBody {
  nome?: unknown
  email?: unknown
  terapiaTipo?: unknown
  profissionalId?: unknown
  profissionalNome?: unknown
  relato?: unknown
  humorDoDia?: unknown
}

/**
 * Normalizes an unknown value into a trimmed non-empty string or `null`.
 */
function toOptionalTrimmedString(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

/**
 * Lists appointments belonging exclusively to the authenticated user,
 * ordered from newest to oldest.
 */
export async function handleListAgendamentos(
  request: Request,
  deps?: AgendamentosHandlerDeps,
): Promise<Response> {
  try {
    const session = await getAuthenticatedSession(request, deps?.auth)
    if (!session) {
      return Response.json({ error: 'Authentication required' }, { status: 401 })
    }

    const database = deps?.database ?? getDb()
    const records = await database
      .select()
      .from(agendamentos)
      .where(eq(agendamentos.userId, session.user.id))
      .orderBy(desc(agendamentos.createdAt))

    return Response.json(records, { status: 200 })
  } catch {
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}

/**
 * Creates a new therapy appointment bound to the authenticated user.
 * Any `userId` supplied in the request body is ignored in favor of `session.user.id`.
 */
export async function handleCreateAgendamento(
  request: Request,
  deps?: AgendamentosHandlerDeps,
): Promise<Response> {
  try {
    const session = await getAuthenticatedSession(request, deps?.auth)
    if (!session) {
      return Response.json({ error: 'Authentication required' }, { status: 401 })
    }

    let rawBody: unknown
    try {
      rawBody = await request.json()
    } catch {
      return Response.json({ error: 'Invalid JSON body' }, { status: 400 })
    }

    if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
      return Response.json({ error: 'Invalid JSON body' }, { status: 400 })
    }

    const body = rawBody as CreateAgendamentoBody
    const terapiaTipo = toOptionalTrimmedString(body.terapiaTipo)
    if (!terapiaTipo) {
      return Response.json({ error: 'terapiaTipo is required' }, { status: 400 })
    }

    const nome = toOptionalTrimmedString(body.nome) ?? (session.user.name?.trim() || 'Paciente')
    const email = toOptionalTrimmedString(body.email) ?? session.user.email

    const database = deps?.database ?? getDb()
    const [created] = await database
      .insert(agendamentos)
      .values({
        id: randomUUID(),
        userId: session.user.id,
        profissionalId: toOptionalTrimmedString(body.profissionalId),
        profissionalNome: toOptionalTrimmedString(body.profissionalNome),
        nome,
        email,
        terapiaTipo,
        relato: toOptionalTrimmedString(body.relato),
        humorDoDia: toOptionalTrimmedString(body.humorDoDia),
        status: 'agendado',
      })
      .returning()

    return Response.json(created, { status: 201 })
  } catch {
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}

/**
 * Handles GET requests to `/api/agendamentos`.
 */
export async function GET(request: Request): Promise<Response> {
  return handleListAgendamentos(request)
}

/**
 * Handles POST requests to `/api/agendamentos`.
 */
export async function POST(request: Request): Promise<Response> {
  return handleCreateAgendamento(request)
}

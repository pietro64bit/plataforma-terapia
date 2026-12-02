import { desc, eq } from 'drizzle-orm'
import { getAuthenticatedSession, type AuthInstance } from '../_lib/auth.js'
import { getDb, type AppDatabase } from '../_lib/db.js'
import { profissionais } from '../_lib/schema.js'

const PG_UNIQUE_VIOLATION_CODE = '23505'

/** Dependencies injectable into `handleCreateProfissional` for testing. */
export interface CreateProfissionalDeps {
  database?: AppDatabase
  auth?: AuthInstance
}

/** Validated payload for creating a professional profile. */
interface ValidatedProfissionalPayload {
  nome: string
  crpCrm: string
  especialidades: string[]
  modalidade: string
  bio: string | null
}

/** Validation result discriminated union for incoming professional payloads. */
type ValidationResult =
  | { ok: true; data: ValidatedProfissionalPayload }
  | { ok: false; error: string }

/**
 * Checks whether an unknown error (or its nested `cause` chain) represents
 * a PostgreSQL unique constraint violation (`23505`).
 */
function isUniqueViolationError(error: unknown): boolean {
  let current: unknown = error
  for (let depth = 0; depth < 5 && current && typeof current === 'object'; depth += 1) {
    const candidate = current as { code?: unknown; cause?: unknown }
    if (candidate.code === PG_UNIQUE_VIOLATION_CODE) {
      return true
    }
    current = candidate.cause
  }
  return false
}

/**
 * Validates and normalizes the request payload for creating a professional profile.
 */
function validateCreateProfissionalPayload(body: unknown): ValidationResult {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Request body must be a JSON object' }
  }

  const record = body as Record<string, unknown>

  if (typeof record.nome !== 'string' || record.nome.trim().length === 0) {
    return { ok: false, error: 'Field "nome" is required and must be a non-empty string' }
  }

  if (typeof record.crpCrm !== 'string' || record.crpCrm.trim().length === 0) {
    return { ok: false, error: 'Field "crpCrm" is required and must be a non-empty string' }
  }

  if (
    !Array.isArray(record.especialidades) ||
    record.especialidades.length === 0 ||
    !record.especialidades.every((item) => typeof item === 'string' && item.trim().length > 0)
  ) {
    return {
      ok: false,
      error: 'Field "especialidades" is required and must be a non-empty array of strings',
    }
  }

  if (typeof record.modalidade !== 'string' || record.modalidade.trim().length === 0) {
    return { ok: false, error: 'Field "modalidade" is required and must be a non-empty string' }
  }

  if (record.bio !== undefined && record.bio !== null && typeof record.bio !== 'string') {
    return { ok: false, error: 'Field "bio" must be a string when provided' }
  }

  const normalizedBio =
    typeof record.bio === 'string' && record.bio.trim().length > 0 ? record.bio.trim() : null

  return {
    ok: true,
    data: {
      nome: record.nome.trim(),
      crpCrm: record.crpCrm.trim(),
      especialidades: (record.especialidades as string[]).map((item) => item.trim()),
      modalidade: record.modalidade.trim(),
      bio: normalizedBio,
    },
  }
}

/**
 * Lists all active professionals ordered by creation timestamp descending.
 * Accepts an optional database instance for testability.
 */
export async function handleListProfissionais(database?: AppDatabase): Promise<Response> {
  try {
    const db = database ?? getDb()
    const rows = await db
      .select({
        id: profissionais.id,
        nome: profissionais.nome,
        crpCrm: profissionais.crpCrm,
        especialidades: profissionais.especialidades,
        modalidade: profissionais.modalidade,
        bio: profissionais.bio,
        ativo: profissionais.ativo,
        createdAt: profissionais.createdAt,
      })
      .from(profissionais)
      .where(eq(profissionais.ativo, true))
      .orderBy(desc(profissionais.createdAt))

    return Response.json(rows, { status: 200 })
  } catch {
    return Response.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}

/**
 * Creates a professional profile linked to the authenticated user's account.
 * Accepts optional database and auth instances for testability.
 */
export async function handleCreateProfissional(
  request: Request,
  deps?: CreateProfissionalDeps,
): Promise<Response> {
  const session = await getAuthenticatedSession(request, deps?.auth)
  if (!session) {
    return Response.json(
      { error: 'Authentication required' },
      { status: 401 },
    )
  }

  let rawBody: unknown
  try {
    rawBody = await request.json()
  } catch {
    return Response.json(
      { error: 'Invalid JSON payload' },
      { status: 400 },
    )
  }

  const validation = validateCreateProfissionalPayload(rawBody)
  if ('error' in validation) {
    return Response.json(
      { error: validation.error },
      { status: 400 },
    )
  }

  try {
    const db = deps?.database ?? getDb()
    const [created] = await db
      .insert(profissionais)
      .values({
        id: crypto.randomUUID(),
        userId: session.user.id,
        nome: validation.data.nome,
        crpCrm: validation.data.crpCrm,
        especialidades: validation.data.especialidades,
        modalidade: validation.data.modalidade,
        bio: validation.data.bio,
        ativo: true,
      })
      .returning()

    return Response.json(created, { status: 201 })
  } catch (error) {
    if (isUniqueViolationError(error)) {
      return Response.json(
        { error: 'Professional profile already exists for this account' },
        { status: 409 },
      )
    }

    return Response.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}

/**
 * Handles GET requests to `/api/profissionais`.
 */
export async function GET(): Promise<Response> {
  return handleListProfissionais()
}

/**
 * Handles POST requests to `/api/profissionais`.
 */
export async function POST(request: Request): Promise<Response> {
  return handleCreateProfissional(request)
}

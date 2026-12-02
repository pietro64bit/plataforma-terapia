import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { eq, sql } from 'drizzle-orm'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { createAuth, type AuthInstance } from '../api/_lib/auth.ts'
import {
  checkDatabaseHealth,
  createDb,
  resolveDbDriver,
  type DbConnection,
} from '../api/_lib/db.ts'
import { agendamentos, profissionais, session as sessionTable, user as userTable } from '../api/_lib/schema.ts'
import { handleDeleteAgendamento } from '../api/agendamentos/[id].ts'
import { handleCreateAgendamento, handleListAgendamentos } from '../api/agendamentos/index.ts'
import { handleHealthCheck } from '../api/health.ts'
import { handleCreateProfissional, handleListProfissionais } from '../api/profissionais/index.ts'
import { runMigrations } from '../scripts/migrate.ts'
import { seedProfissionais } from '../scripts/seed.ts'

const TEST_ORIGIN = 'http://localhost:3000'
const DEFAULT_TEST_DATABASE_URL =
  'postgresql://postgres:postgres@localhost:5433/plataforma_terapia_test'
const TEST_DATABASE_URL = process.env.DATABASE_URL_TEST ?? DEFAULT_TEST_DATABASE_URL

const TESTS_DIR = dirname(fileURLToPath(import.meta.url))
const WEB_REACT_DIR = resolve(TESTS_DIR, '..')

const EXCLUDED_DIRS = new Set(['node_modules', 'dist', 'tests', '.git'])
const EXCLUDED_FILES = new Set(['package-lock.json'])
const BINARY_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',
  '.ico',
  '.woff',
  '.woff2',
  '.ttf',
  '.eot',
  '.pdf',
  '.zip',
])

/**
 * Recursively collects text files under a directory while respecting exclusions.
 */
function collectScannableFiles(dirPath: string): string[] {
  const results: string[] = []
  const entries = readdirSync(dirPath, { withFileTypes: true })

  for (const entry of entries) {
    const fullPath = join(dirPath, entry.name)
    if (entry.isDirectory()) {
      if (EXCLUDED_DIRS.has(entry.name)) continue
      results.push(...collectScannableFiles(fullPath))
      continue
    }

    if (EXCLUDED_FILES.has(entry.name)) continue
    if (BINARY_EXTENSIONS.has(extname(entry.name).toLowerCase())) continue
    results.push(fullPath)
  }

  return results
}

/**
 * Extracts `name=value` cookie pairs from `Set-Cookie` headers on a Web Response.
 */
function extractCookieHeader(response: Response): string {
  const setCookies =
    typeof response.headers.getSetCookie === 'function' ? response.headers.getSetCookie() : []

  if (setCookies.length > 0) {
    return setCookies.map((cookie) => cookie.split(';')[0]!.trim()).join('; ')
  }

  const single = response.headers.get('set-cookie')
  if (!single) return ''
  return single
    .split(/,(?=\s*[^;=]+=[^;]+)/)
    .map((cookie) => cookie.split(';')[0]!.trim())
    .join('; ')
}

/**
 * Builds a JSON Web Request targeting the local test origin with optional session cookies.
 */
function createJsonRequest(
  path: string,
  method: string,
  body?: unknown,
  cookie?: string,
): Request {
  const headers = new Headers({
    origin: TEST_ORIGIN,
  })
  if (body !== undefined) {
    headers.set('content-type', 'application/json')
  }
  if (cookie) {
    headers.set('cookie', cookie)
  }

  return new Request(`${TEST_ORIGIN}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
}

/**
 * Registers a user through Better Auth and returns the resulting user info and session cookie.
 */
async function signUpTestUser(
  auth: AuthInstance,
  params: { name: string; email: string; password: string },
): Promise<{ userId: string; email: string; cookie: string }> {
  const signUpReq = createJsonRequest('/api/auth/sign-up/email', 'POST', params)
  const signUpRes = await auth.handler(signUpReq)
  expect(signUpRes.status).toBe(200)

  const payload = (await signUpRes.json()) as {
    user?: { id: string; email: string }
  }
  const cookie = extractCookieHeader(signUpRes)
  expect(cookie.length).toBeGreaterThan(0)
  expect(payload.user?.id).toBeTruthy()

  return {
    userId: payload.user!.id,
    email: payload.user!.email,
    cookie,
  }
}

describe('Database-independent acceptance & unit checks', () => {
  it('Scenario 7: GET /api/health returns 503 without leaking credentials or stack traces when DB is unavailable', async () => {
    const invalidUrl = 'postgresql://postgres:postgres@127.0.0.1:1/inexistente'
    const brokenConn = createDb(invalidUrl, 'local')

    try {
      const response = await handleHealthCheck(brokenConn.db)
      expect(response.status).toBe(503)

      const body = (await response.json()) as Record<string, unknown>
      expect(body).toEqual({ error: 'Database unavailable' })

      const serialized = JSON.stringify(body)
      expect(serialized).not.toContain('postgresql://')
      expect(serialized).not.toContain('postgres')
      expect(serialized).not.toContain('127.0.0.1')
      expect(serialized).not.toContain('inexistente')
      expect(serialized).not.toContain('ECONNREFUSED')
      expect(serialized).not.toContain('at ')
    } finally {
      await brokenConn.close()
    }
  })

  it('Scenario 8: Zero Firebase/Firestore references remain in web-react/', () => {
    const files = collectScannableFiles(WEB_REACT_DIR)
    const matches: string[] = []

    for (const filePath of files) {
      const content = readFileSync(filePath, 'utf8')
      if (/firebase|firestore/i.test(content)) {
        matches.push(filePath)
      }
    }

    expect(matches).toEqual([])
    expect(existsSync(resolve(WEB_REACT_DIR, 'src/firebase.ts'))).toBe(false)
    expect(existsSync(resolve(WEB_REACT_DIR, 'firebase.json'))).toBe(false)
    expect(existsSync(resolve(WEB_REACT_DIR, 'src/Plataforma Terapia.tsx'))).toBe(false)

    const packageJson = JSON.parse(
      readFileSync(resolve(WEB_REACT_DIR, 'package.json'), 'utf8'),
    ) as {
      dependencies?: Record<string, string>
      devDependencies?: Record<string, string>
    }
    expect(packageJson.dependencies?.firebase).toBeUndefined()
    expect(packageJson.devDependencies?.firebase).toBeUndefined()
  })

  it('Unit: resolveDbDriver selects local for local hosts/overrides and neon for Neon hosts/overrides', () => {
    const originalDbDriver = process.env.DB_DRIVER
    try {
      delete process.env.DB_DRIVER

      expect(resolveDbDriver('postgresql://postgres:postgres@localhost:5432/db')).toBe('local')
      expect(resolveDbDriver('postgresql://postgres:postgres@127.0.0.1:5432/db')).toBe('local')
      expect(resolveDbDriver('postgresql://postgres:postgres@postgres-dev:5432/db')).toBe('local')
      expect(resolveDbDriver('postgresql://postgres:postgres@postgres-test:5432/db')).toBe('local')
      expect(
        resolveDbDriver(
          'postgresql://user:pass@ep-cool-forest-123456.us-east-2.aws.neon.tech/neondb?sslmode=require',
        ),
      ).toBe('neon')

      expect(
        resolveDbDriver('postgresql://user:pass@ep-cool-forest.neon.tech/neondb', 'local'),
      ).toBe('local')
      expect(resolveDbDriver('postgresql://postgres:postgres@localhost:5432/db', 'neon')).toBe(
        'neon',
      )

      process.env.DB_DRIVER = 'local'
      expect(resolveDbDriver('postgresql://user:pass@ep-cool-forest.neon.tech/neondb')).toBe(
        'local',
      )

      process.env.DB_DRIVER = 'neon'
      expect(resolveDbDriver('postgresql://postgres:postgres@localhost:5432/db')).toBe('neon')
    } finally {
      if (originalDbDriver === undefined) {
        delete process.env.DB_DRIVER
      } else {
        process.env.DB_DRIVER = originalDbDriver
      }
    }
  })
})

describe('PostgreSQL Docker integration acceptance tests (Scenarios 1-6)', () => {
  let testConn: DbConnection | null = null
  let auth: AuthInstance | null = null

  beforeAll(async () => {
    const conn = createDb(TEST_DATABASE_URL, 'local')
    const isReachable = await checkDatabaseHealth(conn.db)

    if (!isReachable) {
      await conn.close()
      throw new Error(
        `Test PostgreSQL database is unreachable at ${TEST_DATABASE_URL}. Start it with: docker compose up -d --wait postgres-test`,
      )
    }

    await runMigrations(TEST_DATABASE_URL, 'local')
    testConn = conn
    auth = createAuth(conn.db)
  })

  beforeEach(async () => {
    if (!testConn) {
      throw new Error('Test database connection was not initialized')
    }

    await testConn.db.execute(
      sql`TRUNCATE TABLE agendamentos, profissionais, session, account, verification, "user" RESTART IDENTITY CASCADE`,
    )
  })

  afterAll(async () => {
    if (testConn) {
      await testConn.close()
      testConn = null
    }
    auth = null
  })

  it('Scenario 1: GET /api/health returns 200 OK with connected database status', async () => {
    const response = await handleHealthCheck(testConn!.db)
    expect(response.status).toBe(200)

    const body = (await response.json()) as Record<string, unknown>
    expect(body).toEqual({ status: 'ok', database: 'connected' })
  })

  it('Scenario 2: Better Auth sign-up, password length validation, sign-in and session persistence', async () => {
    const weakPasswordRes = await auth!.handler(
      createJsonRequest('/api/auth/sign-up/email', 'POST', {
        name: 'Senha Curta',
        email: 'curta@example.com',
        password: '1234567',
      }),
    )
    expect(weakPasswordRes.status).toBeGreaterThanOrEqual(400)
    expect(weakPasswordRes.status).toBeLessThan(500)

    const usersAfterWeak = await testConn!.db.select().from(userTable)
    expect(usersAfterWeak).toHaveLength(0)

    const signUpRes = await auth!.handler(
      createJsonRequest('/api/auth/sign-up/email', 'POST', {
        name: 'Ana Paciente',
        email: 'ana@example.com',
        password: 'password123',
      }),
    )
    expect(signUpRes.status).toBe(200)

    const signInRes = await auth!.handler(
      createJsonRequest('/api/auth/sign-in/email', 'POST', {
        email: 'ana@example.com',
        password: 'password123',
      }),
    )
    expect(signInRes.status).toBe(200)

    const rawSetCookies =
      typeof signInRes.headers.getSetCookie === 'function'
        ? signInRes.headers.getSetCookie()
        : [signInRes.headers.get('set-cookie') ?? '']
    expect(rawSetCookies.some((cookie) => /httponly/i.test(cookie))).toBe(true)

    const cookieHeader = extractCookieHeader(signInRes)
    expect(cookieHeader.length).toBeGreaterThan(0)

    const getSessionRes = await auth!.handler(
      createJsonRequest('/api/auth/get-session', 'GET', undefined, cookieHeader),
    )
    expect(getSessionRes.status).toBe(200)

    const sessionPayload = (await getSessionRes.json()) as {
      user: { id: string; email: string; name: string }
      session: { id: string; userId: string }
    } | null
    expect(sessionPayload).not.toBeNull()
    expect(sessionPayload!.user.email).toBe('ana@example.com')
    expect(sessionPayload!.user.name).toBe('Ana Paciente')
    expect(sessionPayload!.session.userId).toBe(sessionPayload!.user.id)

    const persistedUsers = await testConn!.db
      .select()
      .from(userTable)
      .where(eq(userTable.email, 'ana@example.com'))
    expect(persistedUsers).toHaveLength(1)

    const persistedSessions = await testConn!.db
      .select()
      .from(sessionTable)
      .where(eq(sessionTable.userId, persistedUsers[0]!.id))
    expect(persistedSessions.length).toBeGreaterThanOrEqual(1)
  })

  it('Scenario 3: Seed is idempotent and authenticated professional creation appears in public listing', async () => {
    await seedProfissionais(testConn!.db)
    await seedProfissionais(testConn!.db)

    const seededRows = await testConn!.db.select().from(profissionais)
    expect(seededRows).toHaveLength(3)

    const initialListRes = await handleListProfissionais(testConn!.db)
    expect(initialListRes.status).toBe(200)
    const initialList = (await initialListRes.json()) as Array<{ id: string; nome: string }>
    expect(initialList).toHaveLength(3)

    const therapist = await signUpTestUser(auth!, {
      name: 'Dr. Carlos Mendes',
      email: 'carlos.prof@example.com',
      password: 'password123',
    })

    const createRes = await handleCreateProfissional(
      createJsonRequest(
        '/api/profissionais',
        'POST',
        {
          nome: 'Dr. Carlos Mendes',
          crpCrm: 'CRP 06/999999',
          especialidades: ['Ansiedade e Estresse', 'Autoconhecimento'],
          modalidade: 'Online',
          bio: 'Psicólogo clínico especializado em terapia cognitiva.',
        },
        therapist.cookie,
      ),
      { database: testConn!.db, auth: auth! },
    )
    expect(createRes.status).toBe(201)

    const createdProf = (await createRes.json()) as {
      id: string
      userId: string
      nome: string
    }
    expect(createdProf.userId).toBe(therapist.userId)
    expect(createdProf.nome).toBe('Dr. Carlos Mendes')

    const updatedListRes = await handleListProfissionais(testConn!.db)
    expect(updatedListRes.status).toBe(200)
    const updatedList = (await updatedListRes.json()) as Array<{ id: string; nome: string }>
    expect(updatedList).toHaveLength(4)
    expect(updatedList.some((item) => item.id === createdProf.id)).toBe(true)
  })

  it('Scenario 4: Authenticated patient creates, lists, and deletes own appointment', async () => {
    const patient = await signUpTestUser(auth!, {
      name: 'Maria Silva',
      email: 'maria@example.com',
      password: 'password123',
    })

    const createRes = await handleCreateAgendamento(
      createJsonRequest(
        '/api/agendamentos',
        'POST',
        {
          terapiaTipo: 'Ansiedade e Estresse',
          relato: 'Busco apoio para lidar com ansiedade semanal.',
          humorDoDia: 'Ansioso',
        },
        patient.cookie,
      ),
      { database: testConn!.db, auth: auth! },
    )
    expect(createRes.status).toBe(201)

    const created = (await createRes.json()) as {
      id: string
      userId: string
      terapiaTipo: string
      status: string
    }
    expect(created.userId).toBe(patient.userId)
    expect(created.terapiaTipo).toBe('Ansiedade e Estresse')
    expect(created.status).toBe('agendado')

    const listRes = await handleListAgendamentos(
      createJsonRequest('/api/agendamentos', 'GET', undefined, patient.cookie),
      { database: testConn!.db, auth: auth! },
    )
    expect(listRes.status).toBe(200)

    const listed = (await listRes.json()) as Array<{ id: string }>
    expect(listed).toHaveLength(1)
    expect(listed[0]!.id).toBe(created.id)

    const deleteRes = await handleDeleteAgendamento(
      createJsonRequest(`/api/agendamentos/${created.id}`, 'DELETE', undefined, patient.cookie),
      created.id,
      { database: testConn!.db, auth: auth! },
    )
    expect(deleteRes.status).toBe(204)

    const remainingRows = await testConn!.db.select().from(agendamentos)
    expect(remainingRows).toHaveLength(0)
  })

  it('Scenario 5: Unauthenticated requests return 401 and cross-user deletion returns 403', async () => {
    const unauthListRes = await handleListAgendamentos(
      createJsonRequest('/api/agendamentos', 'GET'),
      { database: testConn!.db, auth: auth! },
    )
    expect(unauthListRes.status).toBe(401)

    const unauthCreateRes = await handleCreateAgendamento(
      createJsonRequest('/api/agendamentos', 'POST', {
        terapiaTipo: 'Autoconhecimento',
      }),
      { database: testConn!.db, auth: auth! },
    )
    expect(unauthCreateRes.status).toBe(401)

    const owner = await signUpTestUser(auth!, {
      name: 'Usuario A',
      email: 'usuario.a@example.com',
      password: 'password123',
    })
    const intruder = await signUpTestUser(auth!, {
      name: 'Usuario B',
      email: 'usuario.b@example.com',
      password: 'password123',
    })

    const createRes = await handleCreateAgendamento(
      createJsonRequest(
        '/api/agendamentos',
        'POST',
        { terapiaTipo: 'Autoconhecimento' },
        owner.cookie,
      ),
      { database: testConn!.db, auth: auth! },
    )
    expect(createRes.status).toBe(201)
    const created = (await createRes.json()) as { id: string }

    const forbiddenDeleteRes = await handleDeleteAgendamento(
      createJsonRequest(`/api/agendamentos/${created.id}`, 'DELETE', undefined, intruder.cookie),
      created.id,
      { database: testConn!.db, auth: auth! },
    )
    expect(forbiddenDeleteRes.status).toBe(403)

    const intactRows = await testConn!.db
      .select()
      .from(agendamentos)
      .where(eq(agendamentos.id, created.id))
    expect(intactRows).toHaveLength(1)
  })

  it('Scenario 6: Missing terapiaTipo returns 400 Bad Request and inserts no record', async () => {
    const patient = await signUpTestUser(auth!, {
      name: 'Joao Teste',
      email: 'joao@example.com',
      password: 'password123',
    })

    const invalidRes = await handleCreateAgendamento(
      createJsonRequest(
        '/api/agendamentos',
        'POST',
        { relato: 'Sem tipo de terapia informado' },
        patient.cookie,
      ),
      { database: testConn!.db, auth: auth! },
    )
    expect(invalidRes.status).toBe(400)

    const body = (await invalidRes.json()) as { error?: string }
    expect(typeof body.error).toBe('string')
    expect(body.error!.length).toBeGreaterThan(0)

    const rows = await testConn!.db.select().from(agendamentos)
    expect(rows).toHaveLength(0)
  })
})

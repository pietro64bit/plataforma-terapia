/**
 * Data transfer object representing a registered professional returned by `/api/profissionais`.
 */
export interface ProfissionalDTO {
  id: string
  nome: string
  crpCrm: string
  especialidades: string[]
  modalidade: string
  bio: string | null
  ativo: boolean
  createdAt: string
}

/**
 * Input payload for registering a new professional via `POST /api/profissionais`.
 */
export interface CreateProfissionalInput {
  nome: string
  crpCrm: string
  especialidades: string[]
  modalidade: string
  bio?: string | null
}

/**
 * Data transfer object representing a therapy appointment returned by `/api/agendamentos`.
 */
export interface AgendamentoDTO {
  id: string
  userId: string
  profissionalId: string | null
  profissionalNome: string | null
  nome: string
  email: string
  terapiaTipo: string
  relato: string | null
  humorDoDia: string | null
  status: string
  createdAt: string
}

/**
 * Input payload for creating a new therapy appointment via `POST /api/agendamentos`.
 */
export interface CreateAgendamentoInput {
  terapiaTipo: string
  nome?: string
  email?: string
  profissionalId?: string | null
  profissionalNome?: string | null
  relato?: string | null
  humorDoDia?: string | null
}

/**
 * Error thrown by HTTP API client helpers with the originating HTTP status code
 * and a localized Brazilian Portuguese error message.
 */
export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

/**
 * Maps common HTTP error status codes to clear Brazilian Portuguese messages.
 */
const HTTP_ERROR_MESSAGES: Record<number, string> = {
  400: 'Dados inválidos. Verifique os campos informados e tente novamente.',
  401: 'Você precisa estar autenticado para realizar esta ação. Faça login e tente novamente.',
  403: 'Você não tem permissão para realizar esta ação.',
  404: 'O registro solicitado não foi encontrado.',
  409: 'Já existe um cadastro registrado para esta conta.',
  500: 'Erro interno no servidor. Tente novamente em instantes.',
  503: 'Serviço temporariamente indisponível. Tente novamente em instantes.',
}

/**
 * Translates an HTTP status code into a user-friendly Brazilian Portuguese message.
 *
 * @param status - HTTP response status code.
 * @returns Localized Brazilian Portuguese error message.
 */
function translateHttpError(status: number): string {
  return (
    HTTP_ERROR_MESSAGES[status] ??
    'Ocorreu um erro inesperado ao comunicar com o servidor. Tente novamente.'
  )
}

/**
 * Executes a JSON API request with credentials included and throws an `ApiError`
 * on non-2xx responses.
 *
 * @param url - Relative API route path.
 * @param init - Optional Fetch API request options.
 * @returns Parsed JSON response payload, or `undefined` for `204 No Content`.
 */
async function apiFetch<T>(url: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  let response: Response
  try {
    response = await fetch(url, {
      ...init,
      credentials: 'include',
      headers,
    })
  } catch {
    throw new ApiError(
      'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.',
      503,
    )
  }

  if (!response.ok) {
    throw new ApiError(translateHttpError(response.status), response.status)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}

/**
 * Fetches the list of active professionals from `GET /api/profissionais`.
 */
export async function listarProfissionais(): Promise<ProfissionalDTO[]> {
  return apiFetch<ProfissionalDTO[]>('/api/profissionais', {
    method: 'GET',
  })
}

/**
 * Registers a professional profile for the authenticated user via `POST /api/profissionais`.
 *
 * @param input - Professional registration payload.
 */
export async function criarProfissional(
  input: CreateProfissionalInput,
): Promise<ProfissionalDTO> {
  return apiFetch<ProfissionalDTO>('/api/profissionais', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

/**
 * Lists appointments belonging to the authenticated user via `GET /api/agendamentos`.
 */
export async function listarAgendamentos(): Promise<AgendamentoDTO[]> {
  return apiFetch<AgendamentoDTO[]>('/api/agendamentos', {
    method: 'GET',
  })
}

/**
 * Creates a new appointment for the authenticated user via `POST /api/agendamentos`.
 *
 * @param input - Appointment creation payload.
 */
export async function criarAgendamento(
  input: CreateAgendamentoInput,
): Promise<AgendamentoDTO> {
  return apiFetch<AgendamentoDTO>('/api/agendamentos', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

/**
 * Deletes an appointment owned by the authenticated user via `DELETE /api/agendamentos/:id`.
 *
 * @param id - Unique identifier of the appointment to delete.
 */
export async function excluirAgendamento(id: string): Promise<void> {
  await apiFetch<void>(`/api/agendamentos/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}

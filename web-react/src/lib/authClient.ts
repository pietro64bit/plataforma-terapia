import { createAuthClient } from 'better-auth/react'

/**
 * Better Auth React client configured for same-origin API requests at `/api/auth`.
 */
export const authClient = createAuthClient({
  baseURL: typeof window !== 'undefined' ? window.location.origin : '',
  basePath: '/api/auth',
})

/**
 * Destructured Better Auth React helpers for session state and authentication flows.
 */
export const { useSession, signIn, signUp, signOut } = authClient

/**
 * Minimal error shape returned by Better Auth client operations.
 */
export interface AuthErrorLike {
  code?: string
  message?: string
}

/**
 * Default fallback message when an authentication error cannot be mapped.
 */
const DEFAULT_AUTH_ERROR_MESSAGE =
  'Não foi possível concluir a autenticação. Tente novamente em instantes.'

/**
 * Mapping from Better Auth error codes to user-friendly Brazilian Portuguese messages.
 */
const AUTH_ERROR_MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: 'E-mail ou senha incorretos. Verifique seus dados e tente novamente.',
  INVALID_PASSWORD: 'Senha incorreta. Tente novamente.',
  INVALID_EMAIL: 'Informe um endereço de e-mail válido.',
  USER_ALREADY_EXISTS: 'Este e-mail já está cadastrado. Tente fazer login ou recuperar sua senha.',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    'Este e-mail já está cadastrado. Use outro e-mail ou faça login.',
  PASSWORD_TOO_SHORT: 'A senha é muito curta. Utilize pelo menos 8 caracteres.',
  PASSWORD_TOO_LONG: 'A senha excede o limite máximo de caracteres permitido.',
  USER_NOT_FOUND: 'Nenhuma conta foi encontrada com este e-mail.',
  USER_EMAIL_NOT_FOUND: 'Não encontramos um e-mail associado a esta conta.',
  EMAIL_NOT_VERIFIED: 'Seu e-mail ainda não foi verificado. Verifique sua caixa de entrada.',
  INVALID_TOKEN: 'O link ou código informado é inválido.',
  TOKEN_EXPIRED: 'O link ou código expirou. Solicite um novo.',
  SESSION_EXPIRED: 'Sua sessão expirou. Faça login novamente para continuar.',
  SESSION_NOT_FRESH: 'Por segurança, faça login novamente para realizar esta ação.',
  FAILED_TO_CREATE_USER: 'Não foi possível criar sua conta agora. Tente novamente.',
  FAILED_TO_CREATE_SESSION: 'Não foi possível iniciar sua sessão. Tente novamente.',
  FAILED_TO_GET_SESSION: 'Não foi possível verificar sua sessão atual.',
  CREDENTIAL_ACCOUNT_NOT_FOUND: 'Nenhuma conta com e-mail e senha foi encontrada.',
  ACCOUNT_NOT_FOUND: 'Conta não encontrada.',
  TOO_MANY_REQUESTS: 'Muitas tentativas em sequência. Aguarde alguns instantes e tente novamente.',
  VALIDATION_ERROR: 'Dados inválidos. Verifique os campos preenchidos e tente novamente.',
  MISSING_FIELD: 'Preencha todos os campos obrigatórios.',
}

/**
 * Requests a password reset email through the Better Auth endpoint.
 *
 * @param email - Target account email address.
 * @param redirectTo - Optional URL to redirect the user to when opening the reset link.
 * @returns The typed Better Auth client response.
 */
export async function requestPasswordReset(email: string, redirectTo?: string) {
  const payload = redirectTo ? { email, redirectTo } : { email }
  return authClient.requestPasswordReset(payload)
}

/**
 * Translates a Better Auth error object into a user-friendly Brazilian Portuguese message.
 *
 * @param error - Error object returned by Better Auth client methods.
 * @returns Localized Brazilian Portuguese message suitable for UI display.
 */
export function translateAuthError(error: AuthErrorLike | null | undefined): string {
  if (!error) {
    return DEFAULT_AUTH_ERROR_MESSAGE
  }

  if (error.code) {
    const normalizedCode = error.code.trim().toUpperCase()
    const translated = AUTH_ERROR_MESSAGES[normalizedCode]
    if (translated) {
      return translated
    }
  }

  const message = error.message?.trim()
  if (message) {
    const lowerMessage = message.toLowerCase()
    if (lowerMessage.includes('invalid email or password')) {
      return AUTH_ERROR_MESSAGES.INVALID_EMAIL_OR_PASSWORD
    }
    if (lowerMessage.includes('user already exists')) {
      return AUTH_ERROR_MESSAGES.USER_ALREADY_EXISTS
    }
    if (lowerMessage.includes('password too short') || lowerMessage.includes('at least')) {
      return AUTH_ERROR_MESSAGES.PASSWORD_TOO_SHORT
    }
    if (lowerMessage.includes('invalid email')) {
      return AUTH_ERROR_MESSAGES.INVALID_EMAIL
    }
    if (lowerMessage.includes('session expired')) {
      return AUTH_ERROR_MESSAGES.SESSION_EXPIRED
    }
    if (lowerMessage.includes('too many requests')) {
      return AUTH_ERROR_MESSAGES.TOO_MANY_REQUESTS
    }
  }

  return DEFAULT_AUTH_ERROR_MESSAGE
}

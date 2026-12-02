import { boolean, jsonb, pgTable, text, timestamp } from 'drizzle-orm/pg-core'

/**
 * Better Auth v1.x core user table.
 */
export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

/**
 * Better Auth v1.x session table.
 */
export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
})

/**
 * Better Auth v1.x account table for credentials and OAuth providers.
 */
export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at', { withTimezone: true }),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at', { withTimezone: true }),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

/**
 * Better Auth v1.x verification table for email verification and password reset tokens.
 */
export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
})

/**
 * Registered therapists/professionals available on the platform.
 * `userId` is nullable to allow seeded base professionals without a linked user account,
 * while remaining unique whenever linked to an authenticated user.
 */
export const profissionais = pgTable('profissionais', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .unique()
    .references(() => user.id, { onDelete: 'set null' }),
  nome: text('nome').notNull(),
  crpCrm: text('crp_crm').notNull(),
  especialidades: jsonb('especialidades').$type<string[]>().notNull(),
  modalidade: text('modalidade').notNull(),
  bio: text('bio'),
  ativo: boolean('ativo').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

/**
 * Therapy appointments created by authenticated users.
 */
export const agendamentos = pgTable('agendamentos', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  profissionalId: text('profissional_id').references(() => profissionais.id, {
    onDelete: 'set null',
  }),
  profissionalNome: text('profissional_nome'),
  nome: text('nome').notNull(),
  email: text('email').notNull(),
  terapiaTipo: text('terapia_tipo').notNull(),
  relato: text('relato'),
  humorDoDia: text('humor_do_dia'),
  status: text('status').notNull().default('agendado'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

/** Select model for a row in the `profissionais` table. */
export type ProfissionalRow = typeof profissionais.$inferSelect

/** Insert model for a new row in the `profissionais` table. */
export type NewProfissionalRow = typeof profissionais.$inferInsert

/** Select model for a row in the `agendamentos` table. */
export type AgendamentoRow = typeof agendamentos.$inferSelect

/** Insert model for a new row in the `agendamentos` table. */
export type NewAgendamentoRow = typeof agendamentos.$inferInsert

/**
 * Aggregated schema map for Drizzle ORM and Better Auth adapter configuration.
 */
export const schema = {
  user,
  session,
  account,
  verification,
  profissionais,
  agendamentos,
}

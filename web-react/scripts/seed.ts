import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { closeDb, getDb, loadLocalEnv, type AppDatabase } from '../api/_lib/db.ts'
import { profissionais, type NewProfissionalRow } from '../api/_lib/schema.ts'

/**
 * Default platform professionals seeded idempotently into the `profissionais` table.
 */
export const PROFISSIONAIS_SEED: NewProfissionalRow[] = [
  {
    id: 'padrao-1',
    nome: 'Dra. Helena Vasconcelos',
    crpCrm: 'CRP 06/142890',
    especialidades: ['Ansiedade e Estresse', 'Autoconhecimento'],
    modalidade: 'Online',
    bio: 'Psicóloga clínica com foco em Terapia Cognitivo-Comportamental e regulação emocional.',
    ativo: true,
  },
  {
    id: 'padrao-2',
    nome: 'Dr. Tiago Mendonça',
    crpCrm: 'CRP 05/88312',
    especialidades: ['Produtividade e Foco nos Estudos', 'Apoio Emocional Geral'],
    modalidade: 'Híbrido',
    bio: 'Psicólogo e psicanalista focado em rotina saudável, carreira e equilíbrio mental.',
    ativo: true,
  },
  {
    id: 'padrao-3',
    nome: 'Dra. Beatriz Nogueira',
    crpCrm: 'CRM 194520-SP',
    especialidades: ['Ansiedade e Estresse', 'Apoio Emocional Geral'],
    modalidade: 'Online',
    bio: 'Atendimento humanizado integrativo para acolhimento de crises, sono e bem-estar.',
    ativo: true,
  },
]

/**
 * Inserts the base professionals using `ON CONFLICT DO NOTHING` so repeated runs are idempotent.
 */
export async function seedProfissionais(database?: AppDatabase): Promise<void> {
  loadLocalEnv()

  const targetDb = database ?? getDb()
  await targetDb
    .insert(profissionais)
    .values(PROFISSIONAIS_SEED)
    .onConflictDoNothing({ target: profissionais.id })
}

const isEntrypoint =
  process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isEntrypoint) {
  seedProfissionais()
    .then(async () => {
      await closeDb()
      console.log('Base professionals seeded successfully.')
      process.exit(0)
    })
    .catch(async (error: unknown) => {
      await closeDb()
      const message = error instanceof Error ? error.message : 'Unknown seed error'
      console.error(`Failed to seed base professionals: ${message}`)
      process.exit(1)
    })
}

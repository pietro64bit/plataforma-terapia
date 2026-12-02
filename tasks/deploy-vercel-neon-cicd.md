# Deploy Automatizado na Vercel (`main` = Produção), Neon Marketplace e Envio de Variáveis `.env` - Plano Técnico de Tarefas

- **Especificação:** `specs/deploy-vercel-neon-cicd.md`
- **Status Geral:** `pending`

## Grafo de Dependências

```mermaid
graph TD
    TASK-01["TASK-01: DATABASE_URL_UNPOOLED e vercel-build"] --> TASK-03["TASK-03: Testes de vercel-build e fail-fast"]
    TASK-02["TASK-02: GitHub Actions CI (.github/workflows/ci.yml)"] --> TASK-04["TASK-04: Validar conta Vercel e vincular projeto"]
    TASK-03 --> TASK-04
    TASK-04 --> TASK-05["TASK-05: Provisionar Neon Marketplace e enviar .env"]
    TASK-05 --> TASK-06["TASK-06: Merge main, validar CI/Deploy e Smoke Test"]
```

---

## Tarefas de Engenharia

### [TASK-01] Suportar `DATABASE_URL_UNPOOLED` em `migrate.ts` e criar script `vercel-build`
- **Camada:** `service`
- **Status:** `approved`
- **Depende de:** `Nenhuma`
- **Definição de Conclusão (DoD):**
  - Arquivo `web-react/scripts/migrate.ts` atualizado:
    - Exporta função `resolveMigrationDatabaseUrl(explicitUrl?: string, env?: NodeJS.ProcessEnv): string | undefined` que prioriza `explicitUrl`, depois `env.DATABASE_URL_UNPOOLED`, depois `env.DATABASE_URL`. (**RN-05**)
    - `runMigrations()` utiliza `resolveMigrationDatabaseUrl()` garantindo conexão direta DDL no Neon e mantendo `DATABASE_URL` no Docker local. (**RN-05**)
  - Arquivo `web-react/scripts/vercel-build.ts` criado:
    - Exporta função testável `runVercelBuild(options)` que:
      1. Quando `VERCEL_ENV === 'production'` ou `VERCEL_ENV === 'preview'` e existe URL de banco configurada (`DATABASE_URL_UNPOOLED` ou `DATABASE_URL`): executa `runMigrations()`. (**RN-06**)
      2. Quando `VERCEL_ENV === 'production'`: executa `seedProfissionais()` (idempotente via `onConflictDoNothing`). (**RN-06**)
      3. Executa o build da aplicação (`npm run build`). (**RN-06**)
      4. Se `runMigrations()` ou `seedProfissionais()` falhar, aborta imediatamente com código de saída diferente de `0` sem executar o build (*fail-fast*). (**RN-06**, **Cenário 4**)
  - `web-react/package.json` atualizado com script `"vercel-build": "tsx scripts/vercel-build.ts"`. (**RN-06**)
  - `web-react/vercel.json` atualizado com `"buildCommand": "npm run vercel-build"`. (**RN-06**)
  - `cd web-react && npx tsc -p tsconfig.node.json --noEmit` passa sem erros.
- **Notas de Revisão:** Nenhuma

---

### [TASK-02] Criar workflow de CI no GitHub Actions (`.github/workflows/ci.yml`)
- **Camada:** `config`
- **Status:** `approved`
- **Depende de:** `Nenhuma`
- **Definição de Conclusão (DoD):**
  - Arquivo `.github/workflows/ci.yml` criado na raiz do repositório:
    - Disparado em `push` para `main` e `pull_request` direcionado a `main`. (**RN-07**)
    - Define serviço `postgres-test` com imagem `postgres:17-alpine`, porta `5433:5432`, `POSTGRES_DB: plataforma_terapia_test`, `POSTGRES_USER: postgres`, `POSTGRES_PASSWORD: postgres` e healthcheck `pg_isready`. (**RN-07**)
    - Configura Node 24 com cache de `npm` apontando para `web-react/package-lock.json`.
    - Executa com `working-directory: web-react`:
      1. `npm ci`
      2. `npx tsc -b --noEmit`
      3. `npx eslint api scripts src/lib src/App.tsx src/components/ModalCadastroProfissional.tsx tests vitest.config.ts`
      4. `npm run build`
      5. `npm test` com `DATABASE_URL_TEST=postgresql://postgres:postgres@localhost:5433/plataforma_terapia_test` e `DB_DRIVER=local`. (**RN-07**, **Cenário 1**, **Cenário 2**, **Cenário 5**)
  - Sintaxe YAML validada sem erros.
- **Notas de Revisão:** Nenhuma

---

### [TASK-03] Criar testes automatizados para `DATABASE_URL_UNPOOLED` e `vercel-build` (fail-fast)
- **Camada:** `test`
- **Status:** `approved`
- **Depende de:** `TASK-01`
- **Definição de Conclusão (DoD):**
  - Arquivo `web-react/tests/deploy-build.test.ts` criado com Vitest validando:
    - `resolveMigrationDatabaseUrl` prioriza `DATABASE_URL_UNPOOLED` sobre `DATABASE_URL` e respeita override explícito. (**RN-05**)
    - `runVercelBuild` em `VERCEL_ENV=production` chama `migrate` → `seed` → `build` nessa ordem. (**RN-06**)
    - `runVercelBuild` em `VERCEL_ENV=preview` chama `migrate` → `build` (sem chamar `seed`). (**RN-06**)
    - `runVercelBuild` sem `VERCEL_ENV` (build local) executa apenas `build`. (**RN-06**)
    - **Cenário 4 (fail-fast):** quando `migrate` lança erro, `runVercelBuild` propaga a falha e **não** executa `seed` nem `build`. (**RN-06**, **Cenário 4**)
  - `cd web-react && npx eslint tests/deploy-build.test.ts scripts/vercel-build.ts scripts/migrate.ts` e `npx tsc -p tsconfig.node.json --noEmit` passam sem erros.
  - `cd web-react && npx vitest run tests/deploy-build.test.ts` passa 100%.
- **Notas de Revisão:** Nenhuma

---

### [TASK-04] Validar conta Vercel (`vercel whoami`) e vincular projeto ao GitHub (`main` = Produção)
- **Camada:** `config`
- **Status:** `approved`
- **Depende de:** `TASK-02`, `TASK-03`
- **Definição de Conclusão (DoD):**
  - Executar `vercel whoami` e confirmar que a conta ativa é a conta autorizada pelo usuário (**não** `giovannarochasantana4-3300`); se ainda não estiver na conta correta, interromper e solicitar `vercel login`. (**RN-01**, **Cenário 6**)
  - Vincular o projeto em `web-react/` via `vercel link` / Git integration ao repositório `pietro64bit/plataforma-terapia` com:
    - **Root Directory:** `web-react`
    - **Framework Preset:** `Vite`
    - **Production Branch:** `main` (**RN-01**, **RN-02**)
  - Confirmar que `.vercel/` continua ignorado pelo `.gitignore` (não rastreado no Git). (**RN-04**)
- **Notas de Revisão:** Nenhuma

---

### [TASK-05] Provisionar Neon Postgres via Vercel Marketplace e enviar variáveis `.env` com segurança
- **Camada:** `config`
- **Status:** `approved`
- **Depende de:** `TASK-04`
- **Definição de Conclusão (DoD):**
  - Integração **Neon Postgres** instalada pelo Vercel Marketplace (`vercel install neon` ou dashboard) e conectada ao projeto para os ambientes `production` e `preview`, com *database branching* habilitado para Preview Deployments. (**RN-03**, **Cenário 2**)
  - Variáveis de aplicação enviadas para a Vercel via `vercel env add` (sem interação manual desnecessária):
    - `BETTER_AUTH_SECRET` como tipo **Secret** para `production` e `preview` (valores criptograficamente aleatórios distintos ≥ 32 bytes, diferentes do `.env.local`). (**RN-04**, **Cenário 3**)
    - `DB_DRIVER=neon` como tipo **Config** para `production` e `preview`. (**RN-04**, **Cenário 3**)
    - `BETTER_AUTH_URL` como tipo **Config** em `production` apontando para `https://<dominio-producao>` (não fixar em `preview`, preservando resolução dinâmica via `VERCEL_URL`). (**RN-04**)
  - Verificação via `vercel env ls` confirmando:
    - `DATABASE_URL` e `DATABASE_URL_UNPOOLED` presentes via Neon Marketplace (nunca `localhost`). (**RN-03**, **RN-04**, **Cenário 3**)
    - `BETTER_AUTH_SECRET` mascarado como Secret. (**Cenário 3**)
  - `git status` confirma que nenhum `.env.local` ou segredo foi adicionado ao Git. (**RN-04**, **Cenário 3**)
- **Notas de Revisão:** Nenhuma

---

### [TASK-06] Mesclar na `main`, validar CI/Deploy de Produção e executar *Smoke Test*
- **Camada:** `test`
- **Status:** `in_progress`
- **Depende de:** `TASK-05`
- **Definição de Conclusão (DoD):**
  - Código aprovado mesclado na branch `main` e enviado para `origin/main` (`git push origin main`). (**RN-02**, **Cenário 1**)
  - Workflow `.github/workflows/ci.yml` no GitHub Actions conclui com sucesso (`tsc`, `eslint`, `build`, 9+ testes BDD verdes). (**RN-07**, **Cenário 1**)
  - Production Deployment automático na Vercel conclui com status `READY`, comprovando nos logs de build a execução de `db:migrate`, `db:seed` e `vite build`. (**RN-06**, **Cenário 1**)
  - *Smoke test* executado contra a URL de produção (`https://<prod-domain>`):
    - `GET /` retorna `200 OK` com headers `Content-Security-Policy` e `X-Frame-Options: DENY`. (**RN-08**)
    - `GET /api/health` retorna `200 OK` com `{"status":"ok","database":"connected"}`. (**RN-08**, **Cenário 1**)
    - `GET /api/profissionais` retorna `200 OK` com os 3 profissionais base seeded no Neon. (**RN-08**)
  - Comando de rollback (`vercel rollback <deployment-id>`) verificado e documentado para reversão imediata se necessário. (**RN-09**)
- **Notas de Revisão:** Nenhuma

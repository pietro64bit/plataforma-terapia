# Deploy Automatizado na Vercel (`main` = Produção), Neon Marketplace e Envio de Variáveis `.env` - Especificação de Funcionalidade

## 1. História de Usuário Refinada

**Como** mantenedor da plataforma **Master Mind (Plataforma Terapia)**,  
**Quero** automatizar o pipeline de CI/CD e deploy na **Vercel** usando a branch `main` como ambiente de **Produção** (e Pull Requests como **Preview**), com banco **Neon Postgres** provisionado via Vercel Marketplace, migrações Drizzle + seed idempotente no build e variáveis de ambiente (`.env`) configuradas com segurança na Vercel,  
**Para que** cada merge na `main` seja validado por testes automatizados e publicado em produção de forma confiável, reproduzível e sem passos manuais propensos a erro.

---

## 2. Dependências

- **Especificação pré-requisito:** [`specs/migracao-vercel-neon-docker.md`](migracao-vercel-neon-docker.md) (11/11 tarefas aprovadas na branch `migracao-vercel-neon-docker`, devendo ser mesclada em `main` para o primeiro deploy de produção).
- **Repositório GitHub:** `pietro64bit/plataforma-terapia`.
- **Autenticação na Vercel:** O usuário deve realizar `vercel login` na conta/team Vercel de destino antes da execução das tarefas de vínculo, provisionamento do Neon e envio de variáveis de ambiente (não reutilizar a conta `giovannarochasantana4-3300` previamente logada no CLI).

---

## 3. Regras de Negócio e Casos de Borda

### Conta Vercel, Projeto e Integração Git

- **[RN-01] Validação de conta Vercel e vínculo do projeto:**
  - Antes de vincular o projeto ou enviar variáveis, verificar a identidade ativa via `vercel whoami` e confirmar que corresponde à conta Vercel autorizada pelo usuário.
  - Configurar o projeto Vercel conectado ao repositório `pietro64bit/plataforma-terapia` com:
    - **Root Directory:** `web-react`
    - **Framework Preset:** `Vite`
    - **Production Branch:** `main`

- **[RN-02] Integração nativa GitHub ↔ Vercel (`main` = Prod, PRs = Preview):**
  - Todo `push` ou merge na branch `main` dispara automaticamente um **Production Deployment** na Vercel.
  - Todo Pull Request ou `push` em branches diferentes de `main` dispara automaticamente um **Preview Deployment** isolado com URL temporária.

### Provisionamento do Neon Postgres via Marketplace

- **[RN-03] Neon Postgres pelo Vercel Marketplace:**
  - Provisionar o banco **Neon Postgres** diretamente pelo Vercel Marketplace (`vercel install neon` ou via Dashboard da Vercel) e conectá-lo ao projeto nos ambientes **Production** e **Preview**.
  - Utilizar as variáveis injetadas automaticamente pela integração Neon:
    - `DATABASE_URL` (endpoint *pooled* `-pooler`) para o runtime das Vercel Functions (`/api/*`).
    - `DATABASE_URL_UNPOOLED` (endpoint direto, quando disponível) para execução de migrações DDL do Drizzle.
  - Habilitar *database branching* por Preview Deployment para que PRs rodem em branches isolados do banco sem impactar dados de produção.

### Gestão e Envio Seguro de Variáveis de Ambiente (`.env` → Vercel)

- **[RN-04] Envio padronizado de variáveis de ambiente na Vercel:**
  - Configurar na Vercel (via `vercel env add` ou API/Dashboard) as variáveis de aplicação separadas por ambiente e tipo (`Secret` vs. `Config`):
    - `BETTER_AUTH_SECRET` — Tipo: **Secret**; escopos: `production` e `preview` (valores criptograficamente aleatórios distintos de ≥ 32 bytes / 64 chars hex, nunca reutilizando o segredo local de `.env.local`).
    - `DB_DRIVER` — Tipo: **Config**; valor: `neon`; escopos: `production` e `preview`.
    - `BETTER_AUTH_URL` — Tipo: **Config**; escopo: `production` apontando para a URL canônica de produção (`https://<dominio-producao>`). Em `preview`, **não** fixar URL de produção — deixar o `api/_lib/auth.ts` resolver dinamicamente via `VERCEL_URL` / `VERCEL_BRANCH_URL`.
  - **Restrições estritas de segurança:**
    - Nunca enviar `DATABASE_URL` local (`localhost:5432`) ou `.env.local` bruto para a Vercel.
    - Nunca commitar arquivos `.env.local`, segredos ou tokens no repositório Git.
    - Nunca expor credenciais de banco ou `BETTER_AUTH_SECRET` com prefixo `VITE_`.

### Migrações Drizzle e Seed Automático no Build

- **[RN-05] Suporte a `DATABASE_URL_UNPOOLED` em `scripts/migrate.ts`:**
  - Atualizar `web-react/scripts/migrate.ts` para priorizar `process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL` ao rodar migrações, garantindo compatibilidade ideal com o Neon em produção/preview enquanto mantém `DATABASE_URL` no Docker local.

- **[RN-06] Script de build automatizado na Vercel (`vercel-build`):**
  - Configurar o build da Vercel (`vercel.json` / `package.json`) para executar um script `vercel-build` que:
    1. Em ambientes `VERCEL_ENV=production` ou `VERCEL_ENV=preview` (quando `DATABASE_URL` ou `DATABASE_URL_UNPOOLED` estiver definida): executa `npm run db:migrate` antes do build.
    2. Em `VERCEL_ENV=production`: executa também `npm run db:seed` (100% idempotente via `onConflictDoNothing`), garantindo que os profissionais base existam sem duplicar registros em deploys subsequentes.
    3. Executa `npm run build` (`tsc -b && vite build`).
  - **Fail-fast:** Se `db:migrate` ou `db:seed` falhar, o comando encerra com código de saída diferente de `0`, abortando o deployment antes de promover código incompatível com o banco.

### CI no GitHub Actions e Validação Pós-Deploy

- **[RN-07] Workflow de CI no GitHub Actions (`.github/workflows/ci.yml`):**
  - Disparado em `push` para `main` e `pull_request` direcionado a `main`.
  - Provisiona um serviço `postgres:17-alpine` no runner (porta `5433`, banco `plataforma_terapia_test`, healthcheck `pg_isready`).
  - Executa dentro de `web-react/`:
    1. `npm ci`
    2. `npx tsc -b --noEmit`
    3. `npx eslint api scripts src/lib src/App.tsx src/components/ModalCadastroProfissional.tsx tests vitest.config.ts`
    4. `npm run build`
    5. `npm test` (suíte completa de 9 testes BDD contra o Postgres de serviço)
  - Qualquer falha marca o check do commit/PR como reprovado.

- **[RN-08] Teste de Fumaça (*Smoke Test*) pós-deploy em produção:**
  - Após o Production Deployment da `main` ficar `READY`, validar:
    - `GET https://<prod-domain>/` → `200 OK` (SPA renderizada com headers de segurança `Content-Security-Policy` e `X-Frame-Options: DENY`).
    - `GET https://<prod-domain>/api/health` → `200 OK` com `{ "status": "ok", "database": "connected" }`.
    - `GET https://<prod-domain>/api/profissionais` → `200 OK` retornando os profissionais base persistidos no Neon.

- **[RN-09] Rollback seguro:**
  - Caso o *smoke test* falhe ou ocorra regressão em produção, deve ser possível reverter instantaneamente para o deployment anterior via `vercel rollback <deployment-id>`.

---

## 4. Critérios de Aceite (BDD / Gherkin)

### Cenário 1 — Caminho Feliz: Merge na `main` dispara CI + Production Deploy com Neon
- **Dado** que o projeto está vinculado na conta Vercel correta, o Neon Marketplace está conectado e as variáveis de ambiente estão configuradas
- **Quando** a branch de funcionalidade é mesclada em `main` e enviada ao GitHub
- **Então** o GitHub Actions passa em `tsc`, `eslint`, `build` e nos 9 testes BDD, a Vercel executa `db:migrate` + `db:seed` + `build` e publica em produção, e `GET /api/health` retorna `200 OK` com `{ "status": "ok", "database": "connected" }`.

### Cenário 2 — Caminho Feliz: Pull Request gera Preview Deployment isolado
- **Dado** que o desenvolvedor abre um Pull Request contra `main`
- **Quando** o push é recebido no GitHub
- **Então** o GitHub Actions executa a suíte de CI e a Vercel cria um Preview Deployment conectado a um branch isolado do Neon sem alterar registros do banco de produção.

### Cenário 3 — Segurança: Variáveis de ambiente enviadas corretamente sem vazamento
- **Dado** o envio automatizado das variáveis de ambiente para a Vercel
- **Quando** inspecionadas via `vercel env ls` e verificado o repositório Git
- **Então** `BETTER_AUTH_SECRET` existe como **Secret** (valor não legível), `DB_DRIVER=neon` está configurado para `production` e `preview`, `DATABASE_URL` provém do Neon Marketplace (nunca `localhost`), e nenhum arquivo `.env.local` está rastreado pelo Git.

### Cenário 4 — Tratamento de Erro: Falha de migração aborta o deploy
- **Dado** uma migração SQL inválida ou falha de conexão com o Neon durante o `vercel-build`
- **Quando** a Vercel executa a etapa de build
- **Então** o processo encerra com código de saída diferente de `0` e o deployment falha sem substituir a versão estável atual de produção.

### Cenário 5 — Tratamento de Erro: Falha no CI bloqueia aprovação do PR
- **Dado** um commit em Pull Request que quebra um teste BDD ou o build TypeScript
- **Quando** o workflow `.github/workflows/ci.yml` executa
- **Então** o check do GitHub Actions falha exibindo o log exato do erro antes do merge em `main`.

### Cenário 6 — Governança: Bloqueio de conta Vercel incorreta
- **Dado** que o Vercel CLI local está logado em uma conta diferente da autorizada pelo usuário
- **Quando** se inicia o setup do projeto ou o envio de variáveis de ambiente
- **Então** o processo é interrompido solicitando `vercel login` na conta correta antes de criar projetos ou enviar segredos.

---

## 5. Fora de Escopo (Non-goals)

- **Compra ou apontamento DNS de domínio customizado** (a aplicação usará o domínio `*.vercel.app` nesta entrega).
- **Configuração de provedor de e-mail transacional** (Resend/Postmark) para envio real de links de recuperação de senha.
- **Ferramentas externas de observabilidade/alertas** (Sentry, Datadog) — utiliza logs nativos da Vercel.
- **Migração de dados antigos do Firebase** para o Neon.
- **Alterações funcionais de UI ou novas regras de agendamento** (cobertas em outras specs).

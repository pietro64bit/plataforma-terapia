# Migração Full Vercel (Neon Postgres, Better Auth, Vercel Functions e Docker Local) - Plano Técnico de Tarefas

- **Especificação:** `specs/migracao-vercel-neon-docker.md`
- **Status Geral:** `pending`

## Grafo de Dependências

```mermaid
graph TD
    TASK-01["TASK-01: Docker Compose Postgres e .env.example"] --> TASK-03["TASK-03: Schema Drizzle e Migration Inicial"]
    TASK-02["TASK-02: Deps, Drizzle Config, vercel.json e CSP"] --> TASK-03
    TASK-03 --> TASK-04["TASK-04: Driver DB Local/Neon e Seed Idempotente"]
    TASK-04 --> TASK-05["TASK-05: Better Auth Server e /api/auth"]
    TASK-05 --> TASK-06["TASK-06: API /api/health e /api/profissionais"]
    TASK-05 --> TASK-07["TASK-07: API /api/agendamentos e [id]"]
    TASK-06 --> TASK-08["TASK-08: Clientes Frontend (Auth e HTTP API)"]
    TASK-07 --> TASK-08
    TASK-08 --> TASK-09["TASK-09: Migrar App.tsx e ModalCadastroProfissional"]
    TASK-09 --> TASK-10["TASK-10: Remover Firebase e Validar Build"]
    TASK-10 --> TASK-11["TASK-11: Testes de Aceitação BDD com Docker"]
```

---

## Tarefas de Engenharia

### [TASK-01] Configurar ambiente Docker local (`postgres:17-alpine`), `.env.example` e `.gitignore`
- **Camada:** `config`
- **Status:** `approved`
- **Depende de:** `Nenhuma`
- **Definição de Conclusão (DoD):**
  - Arquivo `docker-compose.yml` criado na raiz do repositório com:
    - Serviço `postgres-dev` usando imagem `postgres:17-alpine`, porta `5432:5432`, banco `plataforma_terapia_dev`, volume persistente e `healthcheck` via `pg_isready`.
    - Serviço `postgres-test` usando imagem `postgres:17-alpine`, porta `5433:5432`, banco `plataforma_terapia_test`, `tmpfs` (ou volume efêmero) e `healthcheck` via `pg_isready` para testes isolados. (**RN-02**)
  - Arquivo `.env.example` criado na raiz (e/ou `web-react/.env.example`) documentando `DATABASE_URL`, `DATABASE_URL_TEST`, `DB_DRIVER` (`local` ou `neon`), `BETTER_AUTH_SECRET` e `BETTER_AUTH_URL`. (**RN-02**)
  - Arquivo `.gitignore` na raiz atualizado para ignorar `.env`, `.env.local`, `.env.*.local` e `.vercel`. (**RN-02**)
  - Comando `docker compose config` valida o YAML sem erros.
- **Notas de Revisão:** Nenhuma

---

### [TASK-02] Instalar dependências server-side, configurar Drizzle Kit, rewrites da Vercel e limpar CSP
- **Camada:** `config`
- **Status:** `approved`
- **Depende de:** `Nenhuma`
- **Definição de Conclusão (DoD):**
  - Dependências instaladas em `web-react/package.json`:
    - Produção: `drizzle-orm`, `@neondatabase/serverless`, `pg`, `better-auth`.
    - Desenvolvimento: `drizzle-kit`, `@types/pg`, `tsx`, `vitest`, `dotenv`.
  - Scripts adicionados em `web-react/package.json`: `db:generate`, `db:migrate`, `db:seed`, `test`. (**RN-04**)
  - Arquivo `web-react/drizzle.config.ts` criado apontando para `api/_lib/schema.ts` e diretório `drizzle/` de migrações SQL com dialect `postgresql`. (**RN-04**)
  - Arquivo `web-react/vercel.json` atualizado:
    - Rewrite SPA ajustado para não interceptar `/api/*` (ex.: `source: "/((?!api/).*)"`, `destination: "/index.html"`). (**RN-08**)
    - Diretiva `Content-Security-Policy` atualizada removendo `*.firebaseio.com`, `*.firebaseapp.com`, `*.firebasestorage.app` e `wss://*.firebaseio.com`. (**RN-01**)
  - Diretivas CSP em `web-react/vite.config.ts` e `web-react/public/_headers` igualmente limpas de domínios Firebase. (**RN-01**)
- **Notas de Revisão:** Nenhuma

---

### [TASK-03] Definir schema relacional Drizzle e gerar migração SQL inicial
- **Camada:** `data_model`
- **Status:** `approved`
- **Depende de:** `TASK-01`, `TASK-02`
- **Definição de Conclusão (DoD):**
  - Arquivo `web-react/api/_lib/schema.ts` criado contendo:
    - Tabelas oficiais do Better Auth para PostgreSQL: `user`, `session`, `account`, `verification`. (**RN-05**, **RN-06**)
    - Tabela `profissionais` com colunas `id` (text PK), `user_id` (text FK -> `user.id`, unique, nullable apenas para registros de seed caso não vinculados ou FK obrigatória com usuário seed), `nome` (text, notNull), `crp_crm` (text, notNull), `especialidades` (jsonb/text[], notNull), `modalidade` (text, notNull), `bio` (text), `ativo` (boolean, default `true`, notNull), `created_at` (timestamp with timezone, defaultNow). (**RN-05**)
    - Tabela `agendamentos` com colunas `id` (text PK), `user_id` (text FK -> `user.id`, notNull), `profissional_id` (text FK -> `profissionais.id`, nullable), `profissional_nome` (text), `nome` (text, notNull), `email` (text, notNull), `terapia_tipo` (text, notNull), `relato` (text), `humor_do_dia` (text), `status` (text, default `"agendado"`, notNull), `created_at` (timestamp with timezone, defaultNow). (**RN-05**)
  - Migração SQL inicial gerada via `npm run db:generate` em `web-react/drizzle/`. (**RN-04**)
  - `tsc --noEmit` compila sem erros.
- **Notas de Revisão:** Nenhuma

---

### [TASK-04] Implementar abstração de banco (Docker Local vs. Neon) e script de seed idempotente
- **Camada:** `service`
- **Status:** `approved`
- **Depende de:** `TASK-03`
- **Definição de Conclusão (DoD):**
  - Arquivo `web-react/api/_lib/db.ts` criado contendo:
    - Seleção transparente do driver Drizzle baseada em `DB_DRIVER` (ou detecção de `localhost`/`127.0.0.1` na `DATABASE_URL`):
      - Local/testes: `drizzle-orm/node-postgres` com `pg.Pool`.
      - Preview/Produção (Neon): `drizzle-orm/neon-http` (ou `drizzle-orm/neon-serverless`) com `@neondatabase/serverless`. (**RN-03**)
    - Exportação de `db` tipado com o `schema` de `TASK-03` e função utilitária `checkDatabaseHealth()` que executa `SELECT 1`. (**RN-03**, **RN-07**)
  - Arquivo `web-react/scripts/seed.ts` criado e executável via `npm run db:seed`:
    - Insere os 3 profissionais base da plataforma (`Dra. Helena Vasconcelos`, `Dr. Tiago Mendonça`, `Dra. Beatriz Nogueira`) de forma **idempotente** (`onConflictDoNothing`), sem duplicar registros em múltiplas execuções. (**RN-04**)
  - Arquivo `web-react/scripts/migrate.ts` (ou comando `drizzle-kit migrate`) validado contra o Postgres local. (**RN-04**)
- **Notas de Revisão:** Nenhuma

---

### [TASK-05] Configurar Better Auth server-side e expor handler `/api/auth/[...all]`
- **Camada:** `service`
- **Status:** `approved`
- **Depende de:** `TASK-04`
- **Definição de Conclusão (DoD):**
  - Arquivo `web-react/api/_lib/auth.ts` criado contendo:
    - Instância `betterAuth(...)` usando `drizzleAdapter(db, { provider: 'pg', schema })`. (**RN-06**)
    - `emailAndPassword` habilitado com `minPasswordLength: 8` e callback `sendResetPassword` que registra o link de reset no log do servidor em ambiente local sem expor erro ao cliente. (**RN-06**)
    - `secret` lido de `process.env.BETTER_AUTH_SECRET` e `baseURL` de `process.env.BETTER_AUTH_URL` (com fallback para `VERCEL_URL`).
  - Helper `getAuthenticatedSession(request: Request)` exportado em `web-react/api/_lib/auth.ts` para reutilização nos endpoints protegidos. (**RN-06**, **RN-07**)
  - Arquivo `web-react/api/auth/[...all].ts` criado delegando `GET` e `POST` (ou handler universal Web Standard) para `auth.handler(request)`. (**RN-06**)
  - Compila sem erros TypeScript.
- **Notas de Revisão:** Nenhuma

---

### [TASK-06] Implementar Vercel Functions `/api/health` e `/api/profissionais`
- **Camada:** `api_contract`
- **Status:** `approved`
- **Depende de:** `TASK-05`
- **Definição de Conclusão (DoD):**
  - Arquivo `web-react/api/health.ts` criado:
    - `GET`: executa `checkDatabaseHealth()`; retorna `200 OK` com `{ status: "ok", database: "connected" }` ou `503 Service Unavailable` com `{ error: "Database unavailable" }` sem vazar stack trace ou credenciais. (**RN-07**, **RN-09**, **Cenário 1**, **Cenário 7**)
  - Arquivo `web-react/api/profissionais/index.ts` criado:
    - `GET`: consulta profissionais onde `ativo = true` ordenados por `created_at` descendente; retorna `200 OK` com lista JSON (acesso público). (**RN-07**, **Cenário 3**)
    - `POST`: exige sessão autenticada via `getAuthenticatedSession()` (`401 Unauthorized` se ausente); valida campos obrigatórios `nome`, `crpCrm`, `especialidades` (array não vazio) e `modalidade` (`400 Bad Request` se inválido); insere na tabela `profissionais` vinculado ao `session.user.id` e retorna `201 Created` com o registro criado. (**RN-07**, **RN-09**, **Cenário 3**)
  - Respostas de erro inesperadas padronizadas em JSON (`{ error: string }`) com status `500`. (**RN-09**)
- **Notas de Revisão:** Nenhuma

---

### [TASK-07] Implementar Vercel Functions `/api/agendamentos` e `/api/agendamentos/[id]`
- **Camada:** `api_contract`
- **Status:** `approved`
- **Depende de:** `TASK-05`
- **Definição de Conclusão (DoD):**
  - Arquivo `web-react/api/agendamentos/index.ts` criado:
    - `GET`: exige sessão autenticada (`401 Unauthorized` se ausente); retorna apenas agendamentos onde `user_id = session.user.id` ordenados por `created_at` descendente (`200 OK`). (**RN-07**, **Cenário 4**, **Cenário 5**)
    - `POST`: exige sessão autenticada (`401 Unauthorized` se ausente); valida `terapiaTipo` obrigatório (`400 Bad Request` se ausente/vazio); força `user_id = session.user.id` (ignorando qualquer `userId` no body); insere na tabela `agendamentos` e retorna `201 Created`. (**RN-07**, **Cenário 4**, **Cenário 5**, **Cenário 6**)
  - Arquivo `web-react/api/agendamentos/[id].ts` criado:
    - `DELETE`: exige sessão autenticada (`401 Unauthorized` se ausente); busca o agendamento pelo `id` (`404 Not Found` se não existir); verifica `agendamento.user_id === session.user.id` (`403 Forbidden` se pertencer a outro usuário); remove o registro e retorna `204 No Content`. (**RN-07**, **Cenário 4**, **Cenário 5**)
  - Tratamento padronizado de erros (`{ error: string }`) sem vazamento de detalhes internos. (**RN-09**)
- **Notas de Revisão:** Nenhuma

---

### [TASK-08] Criar clientes frontend de autenticação (`authClient.ts`) e HTTP API (`apiClient.ts`)
- **Camada:** `ui`
- **Status:** `approved`
- **Depende de:** `TASK-06`, `TASK-07`
- **Definição de Conclusão (DoD):**
  - Arquivo `web-react/src/lib/authClient.ts` criado usando `createAuthClient` de `better-auth/react` apontando para `/api/auth` (mesma origem) e exportando `useSession`, `signIn`, `signUp`, `signOut`, `requestPasswordReset` (ou método equivalente da versão instalada do Better Auth). (**RN-06**)
  - Arquivo `web-react/src/lib/apiClient.ts` criado com tipos TypeScript compartilhados (`ProfissionalDTO`, `AgendamentoDTO`, `CreateAgendamentoInput`, `CreateProfissionalInput`) e funções tipadas (`listarProfissionais`, `criarProfissional`, `listarAgendamentos`, `criarAgendamento`, `excluirAgendamento`) usando `fetch` com `credentials: 'include'` e tradução de erros HTTP para mensagens amigáveis em português. (**RN-07**, **RN-09**)
  - Nenhum arquivo em `web-react/src/` importa `api/_lib/db.ts` ou acessa `DATABASE_URL`. (**RN-03**)
  - Compila sem erros com `tsc --noEmit`.
- **Notas de Revisão:** Nenhuma

---

### [TASK-09] Migrar `App.tsx` e `ModalCadastroProfissional.tsx` para Better Auth e API Vercel
- **Camada:** `ui`
- **Status:** `approved`
- **Depende de:** `TASK-08`
- **Definição de Conclusão (DoD):**
  - `web-react/src/App.tsx` refatorado:
    - Remove todos os imports de `./firebase`, `firebase/auth` e `firebase/firestore`.
    - Usa `useSession()`, `signIn.email`, `signUp.email`, `signOut` e recuperação de senha via `authClient.ts` (validação mínima de 8 caracteres para senha com mensagem clara em PT-BR). (**RN-06**, **Cenário 2**)
    - Substitui `getDocs`/`addDoc`/`deleteDoc` de `profissionais` e `agendamentos` pelas chamadas de `apiClient.ts`, preservando estados de carregamento e feedback de erro amigável. (**RN-07**, **RN-09**, **Cenário 3**, **Cenário 4**)
  - `web-react/src/components/ModalCadastroProfissional.tsx` refatorado:
    - Remove todos os imports de `../firebase`, `firebase/auth` e `firebase/firestore`.
    - Cria a conta via `authClient.signUp.email` (ou reutiliza sessão ativa) e registra o profissional via `POST /api/profissionais`, exibindo erros amigáveis em português (`400`/`409`/`500`). (**RN-06**, **RN-07**, **RN-09**, **Cenário 3**)
  - Compila sem erros com `tsc -b`.
- **Notas de Revisão:** Nenhuma

---

### [TASK-10] Remover definitivamente arquivos/dependências do Firebase e validar build/lint
- **Camada:** `config`
- **Status:** `approved`
- **Depende de:** `TASK-09`
- **Definição de Conclusão (DoD):**
  - Dependência `firebase` removida de `web-react/package.json` e `web-react/package-lock.json` atualizado. (**RN-01**)
  - Arquivos removidos do repositório:
    - `web-react/src/firebase.ts`
    - `web-react/firebase.json`
    - `web-react/src/Plataforma Terapia.tsx` (legado não importado que referenciava `./firebase`) (**RN-01**)
  - Busca recursiva (`grep -ri "firebase\|firestore" web-react/ --exclude-dir=node_modules --exclude-dir=dist`) retorna **zero** ocorrências. (**RN-01**, **Cenário 8**)
  - `npm run lint` e `npm run build` em `web-react/` executam com sucesso e zero erros. (**Cenário 8**)
- **Notas de Revisão:** Nenhuma

---

### [TASK-11] Criar e executar suíte de testes de aceitação BDD contra Postgres Docker
- **Camada:** `test`
- **Status:** `in_progress`
- **Depende de:** `TASK-10`
- **Definição de Conclusão (DoD):**
  - Suíte de testes automatizados criada em `web-react/tests/` usando `vitest` configurada para rodar contra `DATABASE_URL_TEST` (`postgres-test` no `docker-compose.yml`), aplicando migrações e limpando tabelas entre casos de teste.
  - Cobertura automatizada de todos os cenários BDD de `specs/migracao-vercel-neon-docker.md`:
    - **Cenário 1:** `GET /api/health` retorna `200 OK` com `{ status: "ok", database: "connected" }`.
    - **Cenário 2:** Cadastro, login e leitura de sessão via Better Auth persistem na tabela `user`/`session`.
    - **Cenário 3:** `GET /api/profissionais` e `POST /api/profissionais` listam e persistem profissionais no Postgres (incluindo verificação de idempotência do seed).
    - **Cenário 4:** Fluxo completo `POST` → `GET` → `DELETE` em `/api/agendamentos` para usuário autenticado.
    - **Cenário 5:** `401 Unauthorized` sem sessão e `403 Forbidden` ao tentar excluir agendamento de outro usuário.
    - **Cenário 6:** `400 Bad Request` ao omitir `terapiaTipo` em `POST /api/agendamentos`.
    - **Cenário 7:** `503 Service Unavailable` em `GET /api/health` quando o banco está indisponível (sem vazar stack trace ou credenciais).
    - **Cenário 8:** Asserção/verificação de zero referências ao Firebase no projeto.
  - `npm test` em `web-react/` passa 100% com todos os testes verdes.
- **Notas de Revisão:**
  - **Concluído:** Suíte Vitest (`web-react/vitest.config.ts` e `web-react/tests/acceptance.bdd.test.ts`) implementada com 0 erros de `tsc`/`eslint` e build limpo. Testes offline passando (3/3: Cenário 7, Cenário 8 e unitário `resolveDbDriver`).
  - **Bloqueio de ambiente:** Docker daemon estava parado (`unix:///Users/sweden/.docker/run/docker.sock` inacessível), impedindo a execução ao vivo dos Cenários 1–6 contra `postgres-test`. Iniciar o Docker Desktop e executar `docker compose up -d --wait postgres-test && cd web-react && npm test` para concluir a aprovação.

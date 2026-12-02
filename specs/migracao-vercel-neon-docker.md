# Migração Full Vercel (Neon Postgres, Better Auth, Vercel Functions e Docker Local) - Especificação de Funcionalidade

## 1. História de Usuário Refinada

**Como** engenheiro responsável pela plataforma **Master Mind (Plataforma Terapia)**,  
**Quero** remover todas as dependências e referências do Firebase (Auth, Firestore e Hosting) migrando o projeto para uma arquitetura **100% Vercel** (Vite + React, Vercel Functions `/api/*`, Neon Postgres via Drizzle ORM e Better Auth), com um ambiente **Docker local** (`postgres:17-alpine`) para desenvolvimento e testes automatizados,  
**Para que** o ambiente de desenvolvimento local espelhe de forma fiel e offline o comportamento de produção/preview na Vercel, com tipagem segura ponta a ponta, migrações versionadas e gestão unificada na Vercel.

---

## 2. Dependências

- Nenhuma especificação anterior obrigatória como pré-requisito; esta entrega estabelece a nova fundação de infraestrutura e dados da plataforma.
- **Impacto em especificação existente:** [`specs/agendamento-com-selecao-profissional.md`](agendamento-com-selecao-profissional.md) foi originalmente escrita assumindo Firebase Auth e Firestore e deverá ser adaptada posteriormente para utilizar Postgres/Drizzle + Vercel Functions + Better Auth após esta migração.
- **Pré-requisitos de ambiente:**
  - Docker + Docker Compose instalados localmente para o banco `postgres:17-alpine`.
  - Vercel CLI (`vercel dev`, `vercel env pull`) para emular as Vercel Functions (`/api/*`) localmente e sincronizar variáveis de ambiente do Neon Marketplace.
  - Integração **Neon Postgres** provisionada via Vercel Marketplace para os ambientes de Preview e Produção.

---

## 3. Regras de Negócio e Casos de Borda

### Remoção Total do Firebase

- **[RN-01] Remoção de SDK, arquivos e configurações do Firebase:**
  - Remover o pacote `firebase` de `web-react/package.json` e atualizar o lockfile.
  - Excluir os arquivos `web-react/src/firebase.ts` e `web-react/firebase.json`.
  - Remover ou migrar o arquivo legado `web-react/src/Plataforma Terapia.tsx` caso ainda importe `./firebase`, garantindo que **zero** referências a `firebase`, `firestore`, `firebaseapp.com`, `firebaseio.com` ou `firebasestorage.app` permaneçam no código-fonte ou nas configurações.
  - Atualizar a diretiva `Content-Security-Policy` em `web-react/vercel.json` para remover os domínios do Firebase (`*.firebaseio.com`, `*.firebaseapp.com`, `*.firebasestorage.app`), mantendo apenas origens estritamente necessárias (`'self'` e eventuais provedores autorizados).

### Ambiente Docker Local e Paridade com Neon (Vercel)

- **[RN-02] Ambiente Docker local para dev e testes:**
  - Disponibilizar um `docker-compose.yml` na raiz do projeto contendo dois bancos/serviços ou bancos dedicados em `postgres:17-alpine`:
    - Banco de desenvolvimento (`plataforma_terapia_dev`) com volume persistente e `healthcheck` (`pg_isready`).
    - Banco de testes isolado (`plataforma_terapia_test`, via serviço separado ou banco dedicado) para execução de testes automatizados sem poluir dados de desenvolvimento.
  - Disponibilizar um `.env.example` documentando todas as variáveis necessárias (`DATABASE_URL`, `DATABASE_URL_TEST`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `DB_DRIVER`).
  - Garantir que `.env` e `.env.local` estejam no `.gitignore` para impedir vazamento de segredos.

- **[RN-03] Abstração de driver Postgres (Docker Local vs. Neon Serverless):**
  - A camada de banco (`web-react/api/_lib/db.ts` ou equivalente server-side) deve usar **Drizzle ORM** com seleção transparente do driver conforme o ambiente:
    - **Ambiente local / testes (`postgres:17-alpine`):** usa `drizzle-orm/node-postgres` (`pg` Pool) conectando via TCP em `localhost`.
    - **Ambiente Vercel Preview / Produção (Neon):** usa `drizzle-orm/neon-http` ou `drizzle-orm/neon-serverless` (`@neondatabase/serverless`) conectando via `DATABASE_URL` injetada automaticamente pela integração Neon do Vercel Marketplace.
  - O schema Drizzle, queries e migrações SQL geradas pelo `drizzle-kit` devem ser **100% idênticos** entre Docker local e Neon.
  - **Regra de segurança:** Nenhum código do cliente (`web-react/src/`) pode importar o cliente de banco de dados ou acessar `DATABASE_URL`.

- **[RN-04] Migrações versionadas e seed reproduzível:**
  - Todas as alterações de schema devem ser gerenciadas via `drizzle-kit` (arquivos SQL versionados em diretório de migrations).
  - Deve existir um script npm para aplicar migrações (`db:migrate`) e um script de seed idempotente (`db:seed`) que popule os profissionais iniciais no banco local/teste sem duplicar registros em execuções repetidas.

### Modelo de Dados Relacional (Postgres / Drizzle)

- **[RN-05] Tabelas de domínio e autenticação:**
  - **Tabelas do Better Auth:** `user`, `session`, `account`, `verification` geradas conforme o schema oficial do Better Auth para Drizzle/PostgreSQL.
  - **Tabela `profissionais`:**
    - `id` (UUID/text, PK)
    - `user_id` (text, FK -> `user.id`, único, obrigatório para profissionais cadastrados; permite vínculo com a conta autenticada)
    - `nome` (text, obrigatório)
    - `crp_crm` (text, obrigatório)
    - `especialidades` (text[] ou jsonb, obrigatório, mínimo 1 item)
    - `modalidade` (text, obrigatório — ex.: `"Online"`, `"Presencial"`, `"Híbrido"`)
    - `bio` (text, opcional)
    - `ativo` (boolean, padrão `true`, obrigatório)
    - `created_at` (timestamp with time zone, padrão `now()`)
  - **Tabela `agendamentos`:**
    - `id` (UUID/text, PK)
    - `user_id` (text, FK -> `user.id`, obrigatório)
    - `profissional_id` (text, FK -> `profissionais.id`, opcional para compatibilidade com registros sem seleção prévia ou obrigatório quando selecionado)
    - `profissional_nome` (text, opcional)
    - `nome` (text, obrigatório)
    - `email` (text, obrigatório)
    - `terapia_tipo` (text, obrigatório)
    - `relato` (text, opcional)
    - `humor_do_dia` (text, opcional)
    - `status` (text, padrão `"agendado"`, obrigatório)
    - `created_at` (timestamp with time zone, padrão `now()`)

### Autenticação com Better Auth

- **[RN-06] Substituição completa do Firebase Auth:**
  - Expor o handler do Better Auth em uma Vercel Function (`/api/auth/[...all]` ou catch-all suportado pelo roteamento Vercel), configurado com `emailAndPassword: { enabled: true }` e adapter Drizzle.
  - O frontend (`web-react/src/`) deve consumir o cliente oficial `better-auth/react` (`createAuthClient`) com suporte a:
    - Cadastro de paciente (`signUp.email` com nome, e-mail e senha).
    - Login (`signIn.email`).
    - Logout (`signOut`).
    - Leitura reativa da sessão autenticada (`useSession` / `getSession`), substituindo `onAuthStateChanged`.
    - Fluxo de recuperação de senha (`requestPasswordReset`) — *Hipótese:* em ambiente local sem provedor SMTP configurado, o link/token de reset é registrado no log do servidor para fins de desenvolvimento e teste, retornando resposta padronizada sem expor se o e-mail existe (`200 OK`).
  - Senhas devem ter mínimo de 8 caracteres (validação server-side e client-side); erros de credenciais inválidas retornam `401 Unauthorized` e e-mail já cadastrado retorna `409 Conflict` (ou código padronizado do Better Auth traduzido para mensagem amigável em português no frontend).

### Camada de API (Vercel Functions `/api/*`)

- **[RN-07] Endpoints REST server-side e segurança:**
  - **`GET /api/health`:** Verifica conectividade com o Postgres (`SELECT 1`). Retorna `200 OK` com `{ status: "ok", database: "connected" }` ou `503 Service Unavailable` se o banco estiver inacessível.
  - **`GET /api/profissionais`:** Lista profissionais ativos (`ativo = true`) ordenados por data de criação decrescente. Acesso público (`200 OK`).
  - **`POST /api/profissionais`:** Cadastra um novo profissional vinculado ao usuário autenticado (ou cria a conta + registro profissional de forma coordenada), validando campos obrigatórios (`nome`, `crpCrm`, `especialidades`, `modalidade`). Retorna `201 Created`, `400 Bad Request` para payload inválido ou `401 Unauthorized` se não autenticado.
  - **`GET /api/agendamentos`:** Retorna exclusivamente os agendamentos pertencentes ao usuário autenticado (`user_id = session.user.id`). Retorna `401 Unauthorized` se não autenticado.
  - **`POST /api/agendamentos`:** Cria um agendamento vinculado à sessão autenticada (`user_id = session.user.id`, ignorando qualquer `userId` enviado no corpo). Retorna `201 Created`, `400 Bad Request` se campos obrigatórios estiverem ausentes ou `401 Unauthorized` se não autenticado.
  - **`DELETE /api/agendamentos/[id]`:** Remove um agendamento apenas se `agendamento.user_id === session.user.id`. Retorna `204 No Content` em caso de sucesso, `401 Unauthorized` se não autenticado, `403 Forbidden` se pertencer a outro usuário ou `404 Not Found` se inexistente.

- **[RN-08] Roteamento SPA + API na Vercel (`vercel.json`):**
  - As regras de rewrite em `web-react/vercel.json` devem preservar todas as rotas `/api/*` para as Vercel Functions e redirecionar apenas rotas de página (não-`/api`) para `/index.html`, evitando que chamadas à API retornem HTML da SPA.

- **[RN-09] Tratamento de falhas e indisponibilidade:**
  - Falhas de conexão com o banco ou erros inesperados nas Vercel Functions devem retornar `500 Internal Server Error` ou `503 Service Unavailable` com payload JSON padronizado (`{ error: string }`), nunca expondo stack traces, queries SQL ou strings de conexão.
  - No frontend, todas as chamadas à API devem exibir estados claros de carregamento e mensagens de erro amigáveis em português.

---

## 4. Critérios de Aceite (BDD / Gherkin)

### Cenário 1 — Caminho Feliz: Ambiente Docker local sobe e responde saudável
- **Dado** que o desenvolvedor executa `docker compose up -d`, aplica as migrações (`db:migrate`) e inicia o servidor local (`vercel dev`)
- **Quando** realiza uma requisição `GET /api/health`
- **Então** a API retorna status `200 OK` com `{ "status": "ok", "database": "connected" }` conectada ao container `postgres:17-alpine` local sem exigir acesso à internet.

### Cenário 2 — Caminho Feliz: Cadastro, login e persistência de sessão com Better Auth
- **Dado** que o visitante acessa a aplicação sem sessão ativa
- **Quando** cria uma conta com nome, e-mail válido e senha (≥ 8 caracteres) pelo modal de autenticação
- **Então** o registro é persistido na tabela `user` do Postgres, a sessão autenticada é estabelecida via cookie HttpOnly e permanece ativa após recarregar a página.

### Cenário 3 — Caminho Feliz: Listagem e cadastro de profissional via API
- **Dado** que existem profissionais ativos no Postgres
- **Quando** o cliente carrega a página inicial (`GET /api/profissionais`) e um profissional autenticado envia um novo cadastro válido (`POST /api/profissionais`)
- **Então** o novo profissional é salvo na tabela `profissionais` (`201 Created`) e passa a ser retornado na listagem pública sem depender de dados hardcoded obrigatórios.

### Cenário 4 — Caminho Feliz: Criar, listar e excluir agendamento do próprio usuário
- **Dado** que o paciente está autenticado via Better Auth
- **Quando** envia um agendamento válido (`POST /api/agendamentos`), consulta sua lista (`GET /api/agendamentos`) e posteriormente exclui o registro (`DELETE /api/agendamentos/:id`)
- **Então** o agendamento é criado (`201 Created`), listado apenas para o próprio usuário (`200 OK`) e removido com sucesso (`204 No Content`).

### Cenário 5 — Segurança: Bloqueio de acesso não autenticado e isolamento entre usuários
- **Dado** que um visitante não autenticado tenta acessar `GET /api/agendamentos` ou `POST /api/agendamentos`
- **Quando** a requisição chega à Vercel Function
- **Então** a API retorna `401 Unauthorized`
- **E** quando um usuário autenticado tenta excluir (`DELETE /api/agendamentos/:id`) um agendamento pertencente a outro usuário, a API retorna `403 Forbidden` e o registro permanece intacto no banco.

### Cenário 6 — Tratamento de Erro: Payload inválido na criação de agendamento
- **Dado** que o paciente autenticado envia `POST /api/agendamentos` sem o campo obrigatório `terapiaTipo`
- **Quando** a API valida o corpo da requisição
- **Então** retorna `400 Bad Request` com mensagem JSON explicativa e nenhum registro é inserido no banco.

### Cenário 7 — Tratamento de Erro: Indisponibilidade do banco de dados
- **Dado** que o container Docker do Postgres está parado ou inacessível
- **Quando** é feita uma chamada a `GET /api/health`
- **Então** a API retorna `503 Service Unavailable` com `{ "error": "..." }` sem vazar credenciais ou stack trace.

### Cenário 8 — Limpeza de código: Zero referências ao Firebase
- **Dado** o repositório após a migração concluída
- **Quando** executada uma busca por `firebase` em `web-react/` e executado o build de produção (`npm run build`)
- **Então** não existem arquivos, imports, dependências no `package.json` ou regras de CSP referenciando o Firebase, e o build compila sem erros.

---

## 5. Fora de Escopo (Non-goals)

- **Migração de dados históricos existentes no Firestore/Firebase Auth** para o Neon Postgres (caso haja dados em produção que precisem ser exportados, será tratado em um script/spec dedicado).
- **Envio real de e-mails transacionais** (ex.: Resend/Postmark para reset de senha ou confirmação de agendamento) — nesta entrega o fluxo de reset suporta log local em dev e gancho pronto para provedor futuro.
- **Login social (OAuth Google/GitHub)** — mantido apenas e-mail e senha para paridade direta com o que existia no Firebase Auth.
- **Implementação das novas regras de agenda/slots de [`specs/agendamento-com-selecao-profissional.md`](agendamento-com-selecao-profissional.md)** — esta spec foca na migração de infraestrutura e paridade funcional do que já existe hoje.
- **Configuração de `neondatabase/neon_local` em Docker** — descartado nesta entrega em favor do `postgres:17-alpine` 100% offline.
- **Migração do frontend de Vite SPA para Next.js.**

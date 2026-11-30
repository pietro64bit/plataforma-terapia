# Agendamento com Seleção Direta de Profissional - Especificação de Funcionalidade

## 1. História de Usuário Refinada

**Como** paciente autenticado na plataforma "Equilíbrio & Mente",  
**Quero** selecionar diretamente o profissional de terapia, visualizar seus horários disponíveis e agendar uma sessão,  
**Para que** eu tenha autonomia na escolha do terapeuta e do horário que melhor se encaixa na minha rotina.

---

## 2. Dependências

- Nenhuma especificação anterior existente no projeto.
- **Firebase Auth** já implementado (login/cadastro por e-mail/senha em `App.tsx`).
- **Firebase Firestore** já implementado (coleção `agendamentos`).
- Será necessária a criação de novas coleções: `profissionais` e `horarios` (subcoleção).

---

## 3. Regras de Negócio e Casos de Borda

### Modelo de Dados

- **[RN-01] Coleção `profissionais`:** Cada documento representa um profissional e contém:
  - `nome` (string, obrigatório) — Nome completo do profissional.
  - `especialidades` (array de strings, obrigatório) — Lista de áreas de atuação. Valores válidos: `"Ansiedade e Estresse"`, `"Autoconhecimento"`, `"Produtividade e Foco nos Estudos"`, `"Apoio Emocional Geral"`.
  - `ativo` (boolean, obrigatório) — Indica se o profissional está ativo e visível para pacientes.
  - `uid` (string, obrigatório) — UID do Firebase Auth do profissional, usado para autenticá-lo no painel de gestão de agenda.

- **[RN-02] Subcoleção `profissionais/{profissionalId}/horarios`:** Cada documento representa um slot de horário:
  - `dataHora` (timestamp, obrigatório) — Data e hora exata do início da sessão.
  - `duracao` (number, obrigatório, padrão: 50) — Duração da sessão em minutos.
  - `status` (string, obrigatório) — Valores: `"disponivel"`, `"reservado"`, `"concluido"`, `"cancelado"`.
  - `pacienteUid` (string | null) — UID do paciente que reservou (preenchido ao agendar, `null` enquanto disponível).
  - `agendamentoId` (string | null) — Referência ao documento na coleção `agendamentos`.

### Fluxo do Paciente

- **[RN-03] Autenticação obrigatória:** Somente pacientes autenticados via Firebase Auth podem acessar o formulário de agendamento. Visitantes não-logados devem ver um CTA para criar conta / fazer login antes de prosseguir.

- **[RN-04] Filtro por especialidade:** O campo "Foco do Atendimento" (já existente) é mantido. Ao selecionar um foco (ex: "Ansiedade e Estresse"), a lista de profissionais é filtrada para exibir apenas aqueles cujo array `especialidades` contenha o valor selecionado. Profissionais com `ativo === false` nunca aparecem.

- **[RN-05] Exibição do profissional:** Cada card de profissional exibe apenas:
  - Nome completo (`nome`).
  - Especialidades (tags/badges).

- **[RN-06] Exibição de horários:** Ao selecionar um profissional, o sistema carrega a subcoleção `horarios` filtrando:
  - `status === "disponivel"`.
  - `dataHora > now()` (apenas horários futuros).
  - Ordenados por `dataHora` ascendente.
  - Agrupados visualmente por dia (ex: "Seg, 25 Nov" → lista de slots "09:00", "10:00", "14:00").

- **[RN-07] Bloqueio de slot (reserva atômica):** Ao confirmar o agendamento:
  1. Executar uma **transação Firestore** que:
     a. Lê o slot e verifica se `status === "disponivel"`.
     b. Atualiza o slot para `status = "reservado"`, `pacienteUid = uid_do_paciente`.
     c. Cria o documento na coleção `agendamentos` com os dados completos.
     d. Atualiza o slot com `agendamentoId` apontando para o documento criado.
  2. Se o slot já estiver reservado (condição de corrida), a transação falha e o paciente recebe mensagem: *"Este horário acabou de ser reservado. Escolha outro horário disponível."* O sistema recarrega automaticamente os slots atualizados.

- **[RN-08] Documento de agendamento:** A coleção `agendamentos` (já existente) ganha novos campos:
  - `profissionalId` (string) — ID do documento do profissional.
  - `profissionalNome` (string) — Nome desnormalizado para exibição rápida.
  - `horarioId` (string) — ID do slot de horário na subcoleção.
  - `dataHoraSessao` (timestamp) — Data/hora da sessão agendada.
  - Campos existentes mantidos: `uid`, `nome`, `email`, `terapiaTipo`, `relato`, `humorDoDia`, `dataCriacao`.

### Painel do Profissional

- **[RN-09] Acesso ao painel de gestão de agenda:** Profissionais autenticados (cujo `uid` corresponda a um documento em `profissionais`) acessam um painel dedicado onde podem:
  - **Criar slots:** Informar data, hora e duração da sessão. Validar que não haja sobreposição com outro slot existente (mesmo profissional).
  - **Remover slots disponíveis:** Apenas slots com `status === "disponivel"` podem ser removidos.
  - **Visualizar agenda:** Ver todos os seus slots (disponíveis, reservados, concluídos, cancelados) organizados em formato de calendário ou lista.
  - **Cancelar agendamento existente:** Alterar `status` do slot para `"cancelado"` e atualizar o documento correspondente em `agendamentos`. (Hipótese: notificação ao paciente via e-mail está fora de escopo desta entrega.)

- **[RN-10] Isolamento de dados do profissional:** Cada profissional vê e gerencia apenas seus próprios slots. As regras de segurança do Firestore devem garantir que `request.auth.uid === resource.data.uid` para escrita na subcoleção `horarios`.

### Validações e Limites

- **[RN-11] Slots no passado:** O sistema nunca exibe ao paciente slots cuja `dataHora` já tenha passado. O profissional pode vê-los em seu painel como histórico, mas não pode editá-los.

- **[RN-12] Limite de agendamentos simultâneos:** Um paciente pode ter no máximo **3 agendamentos** com `status === "reservado"` ao mesmo tempo. Ao atingir o limite, o botão de confirmar é desabilitado e uma mensagem orienta: *"Você já possui 3 sessões agendadas. Aguarde a conclusão ou cancele uma para agendar novamente."*

- **[RN-13] Duplicidade de profissional + horário:** O paciente não pode agendar dois slots com o mesmo profissional no mesmo dia. Validar no frontend e garantir via regras do Firestore.

---

## 4. Critérios de Aceite (BDD / Gherkin)

### Cenário 1 — Caminho Feliz: Paciente agenda sessão com profissional
- **Dado** que o paciente está autenticado e existem profissionais ativos com horários disponíveis
- **Quando** o paciente seleciona "Ansiedade e Estresse" como foco, escolhe o profissional "Dra. Ana Costa", seleciona o slot "26/11 às 10:00" e clica em "Confirmar Agendamento"
- **Então** o sistema cria o documento em `agendamentos`, atualiza o slot para `status = "reservado"` e exibe a mensagem de sucesso com os dados da sessão

### Cenário 2 — Filtro por especialidade
- **Dado** que existem 3 profissionais ativos: "Dra. Ana" (Ansiedade), "Dr. Bruno" (Autoconhecimento) e "Dra. Carla" (Ansiedade, Autoconhecimento)
- **Quando** o paciente seleciona "Ansiedade e Estresse" no campo de foco
- **Então** apenas "Dra. Ana" e "Dra. Carla" são exibidas na lista de profissionais

### Cenário 3 — Condição de corrida (slot já reservado)
- **Dado** que dois pacientes selecionam o mesmo slot do mesmo profissional simultaneamente
- **Quando** o primeiro confirma e o segundo tenta confirmar em seguida
- **Então** a transação do segundo paciente falha, exibe *"Este horário acabou de ser reservado"* e a lista de slots é recarregada automaticamente

### Cenário 4 — Visitante não-autenticado tenta agendar
- **Dado** que o visitante não está logado
- **Quando** acessa a seção de agendamento
- **Então** o formulário de seleção de profissional é substituído por um card orientando a criar conta ou fazer login, com botões diretos para o modal de autenticação

### Cenário 5 — Limite de agendamentos atingido
- **Dado** que o paciente já possui 3 sessões com `status === "reservado"`
- **Quando** tenta confirmar um novo agendamento
- **Então** o botão "Confirmar" está desabilitado e a mensagem de limite é exibida

### Cenário 6 — Profissional cria slot de horário
- **Dado** que o profissional está autenticado e acessa seu painel de agenda
- **Quando** adiciona um novo slot para "27/11 às 14:00, 50min"
- **Então** o documento é criado na subcoleção `horarios` com `status = "disponivel"` e aparece em sua lista

### Cenário 7 — Profissional cancela agendamento existente
- **Dado** que o profissional possui um slot com `status === "reservado"`
- **Quando** clica em "Cancelar" no slot reservado
- **Então** o `status` do slot muda para `"cancelado"`, o documento correspondente em `agendamentos` é atualizado e o paciente pode ver o cancelamento em sua área

### Cenário 8 — Nenhum profissional encontrado para o foco selecionado
- **Dado** que não há profissionais ativos com a especialidade "Produtividade e Foco nos Estudos"
- **Quando** o paciente seleciona esse foco
- **Então** é exibida a mensagem *"Nenhum profissional disponível para esta especialidade no momento"* com sugestão de selecionar outro foco

### Cenário 9 — Profissional sem horários disponíveis
- **Dado** que o profissional "Dr. Bruno" está ativo mas não possui nenhum slot com `status === "disponivel"` futuro
- **Quando** o paciente seleciona "Dr. Bruno"
- **Então** é exibida a mensagem *"Este profissional não possui horários disponíveis no momento. Volte mais tarde ou escolha outro profissional."*

---

## 5. Fora de Escopo (Non-goals)

- **Notificações por e-mail ou push** ao paciente/profissional sobre agendamentos, cancelamentos ou lembretes.
- **Pagamento online** integrado ao fluxo de agendamento.
- **Avaliação / review** do profissional pelo paciente.
- **Chat ou videochamada** integrados à plataforma.
- **Painel administrativo** completo (CRUD de profissionais) — nesta entrega, profissionais são cadastrados diretamente no Firestore ou via script; o painel do profissional é limitado à gestão de sua própria agenda.
- **Reagendamento automático** de sessões canceladas.
- **Foto ou bio** do profissional no card de seleção (decisão do usuário: exibir apenas nome + especialidade).
- **Fuso horário** — assume-se que todos os usuários e profissionais estão no mesmo fuso (BRT, UTC-3).

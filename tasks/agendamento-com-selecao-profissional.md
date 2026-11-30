# Agendamento com Seleção Direta de Profissional - Plano Técnico de Tarefas

- **Especificação:** `specs/agendamento-com-selecao-profissional.md`
- **Status Geral:** `pending`

## Grafo de Dependências

```mermaid
graph TD
    TASK-01["TASK-01: Tipos e interfaces TypeScript"] --> TASK-02["TASK-02: Serviço Firestore de Profissionais"]
    TASK-01 --> TASK-03["TASK-03: Serviço Firestore de Horários"]
    TASK-02 --> TASK-04["TASK-04: Serviço de Agendamento com Transação"]
    TASK-03 --> TASK-04
    TASK-01 --> TASK-05["TASK-05: Hook de detecção de papel do usuário"]
    TASK-04 --> TASK-06["TASK-06: UI - Seleção de profissional e horário"]
    TASK-05 --> TASK-06
    TASK-06 --> TASK-07["TASK-07: UI - Refatorar formulário de agendamento"]
    TASK-03 --> TASK-08["TASK-08: UI - Painel do profissional"]
    TASK-05 --> TASK-08
    TASK-07 --> TASK-09["TASK-09: Roteamento e navegação por papel"]
    TASK-08 --> TASK-09
    TASK-09 --> TASK-10["TASK-10: Regras de Segurança do Firestore"]
    TASK-10 --> TASK-11["TASK-11: Seed de dados e teste manual end-to-end"]
```

---

## Tarefas de Engenharia

### [TASK-01] Tipos e interfaces TypeScript para o domínio
- **Camada:** `data_model`
- **Status:** `pending`
- **Depende de:** `Nenhuma`
- **Definição de Conclusão (DoD):**
  - Arquivo `src/types/agendamento.ts` criado contendo:
    - Interface `Profissional` com campos: `id`, `nome`, `especialidades` (array de `EspecialidadeTerapia`), `ativo`, `uid`. (**RN-01**)
    - Interface `HorarioSlot` com campos: `id`, `dataHora` (Timestamp), `duracao`, `status` (union type `"disponivel" | "reservado" | "concluido" | "cancelado"`), `pacienteUid`, `agendamentoId`. (**RN-02**)
    - Interface `Agendamento` estendida com novos campos: `profissionalId`, `profissionalNome`, `horarioId`, `dataHoraSessao`, além dos já existentes (`uid`, `nome`, `email`, `terapiaTipo`, `relato`, `humorDoDia`, `dataCriacao`). (**RN-08**)
    - Type `EspecialidadeTerapia` = union literal dos 4 focos válidos.
    - Constante `MAX_AGENDAMENTOS_SIMULTANEOS = 3`. (**RN-12**)
  - Arquivo compila sem erros com `tsc --noEmit`.
- **Notas de Revisão:** Nenhuma

---

### [TASK-02] Serviço Firestore para listar profissionais com filtro por especialidade
- **Camada:** `service`
- **Status:** `pending`
- **Depende de:** `TASK-01`
- **Definição de Conclusão (DoD):**
  - Arquivo `src/services/profissionaisService.ts` criado contendo:
    - Função `buscarProfissionaisPorEspecialidade(especialidade: EspecialidadeTerapia): Promise<Profissional[]>` — consulta a coleção `profissionais` filtrando por `ativo === true` e `especialidades` contendo o valor informado (`array-contains`). (**RN-04**, **RN-01**)
    - Função `buscarTodosProfissionaisAtivos(): Promise<Profissional[]>` — retorna todos os profissionais com `ativo === true`. (**RN-01**)
  - Importa e usa as interfaces de `TASK-01`.
  - Compila sem erros.
- **Notas de Revisão:** Nenhuma

---

### [TASK-03] Serviço Firestore para gerenciar horários (slots)
- **Camada:** `service`
- **Status:** `pending`
- **Depende de:** `TASK-01`
- **Definição de Conclusão (DoD):**
  - Arquivo `src/services/horariosService.ts` criado contendo:
    - Função `buscarHorariosDisponiveis(profissionalId: string): Promise<HorarioSlot[]>` — consulta a subcoleção `profissionais/{id}/horarios` filtrando `status === "disponivel"` e `dataHora > now()`, ordenado por `dataHora` ascendente. (**RN-06**, **RN-11**)
    - Função `buscarTodosHorarios(profissionalId: string): Promise<HorarioSlot[]>` — retorna todos os slots (para o painel do profissional, incluindo histórico). (**RN-09**)
    - Função `criarSlot(profissionalId: string, slot: Omit<HorarioSlot, 'id' | 'status' | 'pacienteUid' | 'agendamentoId'>): Promise<string>` — cria slot com `status = "disponivel"`. Valida que não haja sobreposição (consulta slots existentes no mesmo intervalo). (**RN-09**)
    - Função `removerSlotDisponivel(profissionalId: string, slotId: string): Promise<void>` — deleta apenas se `status === "disponivel"`. (**RN-09**)
    - Função `cancelarSlotReservado(profissionalId: string, slotId: string): Promise<void>` — altera `status` para `"cancelado"` e atualiza o documento em `agendamentos` correspondente. (**RN-09**, **Cenário 7**)
  - Compila sem erros.
- **Notas de Revisão:** Nenhuma

---

### [TASK-04] Serviço de agendamento com transação atômica Firestore
- **Camada:** `service`
- **Status:** `pending`
- **Depende de:** `TASK-02`, `TASK-03`
- **Definição de Conclusão (DoD):**
  - Arquivo `src/services/agendamentoService.ts` criado contendo:
    - Função `confirmarAgendamento(params: { paciente: { uid, nome, email }, profissional: { id, nome }, slotId: string, terapiaTipo, relato, humorDoDia }): Promise<{ sucesso: boolean; mensagemErro?: string }>` que executa uma **transação Firestore** (`runTransaction`):
      1. Lê o slot e verifica `status === "disponivel"`. (**RN-07a**)
      2. Conta agendamentos do paciente com `status === "reservado"` e rejeita se ≥ 3. (**RN-12**, **Cenário 5**)
      3. Verifica se o paciente já tem agendamento com o mesmo profissional no mesmo dia. (**RN-13**)
      4. Atualiza slot para `status = "reservado"`, `pacienteUid = uid`. (**RN-07b**)
      5. Cria documento em `agendamentos` com todos os campos. (**RN-08**, **Cenário 1**)
      6. Atualiza slot com `agendamentoId`. (**RN-07d**)
    - Se transação falhar por concorrência, retorna `{ sucesso: false, mensagemErro: "Este horário acabou de ser reservado. Escolha outro horário disponível." }`. (**RN-07**, **Cenário 3**)
    - Função `contarAgendamentosAtivos(pacienteUid: string): Promise<number>` — conta agendamentos com `status === "reservado"` para o paciente. (**RN-12**)
  - Compila sem erros.
- **Notas de Revisão:** A transação deve ser feita inteiramente no lado do cliente usando o SDK Firestore Web. Considere impactos de latência em conexões lentas.

---

### [TASK-05] Hook de detecção de papel do usuário (paciente vs. profissional)
- **Camada:** `service`
- **Status:** `pending`
- **Depende de:** `TASK-01`
- **Definição de Conclusão (DoD):**
  - Arquivo `src/hooks/useUserRole.ts` criado contendo:
    - Hook `useUserRole()` que retorna `{ role: 'paciente' | 'profissional' | null; profissionalId: string | null; loading: boolean }`.
    - Lógica: após autenticação, consulta a coleção `profissionais` verificando se existe documento com `uid === auth.currentUser.uid`. Se existir, `role = 'profissional'` e retorna o `profissionalId`; caso contrário, `role = 'paciente'`. (**RN-09**, **RN-10**)
  - Compila sem erros.
- **Notas de Revisão:** Usar `useMemo` ou cache para evitar re-query a cada render.

---

### [TASK-06] UI — Componente de seleção de profissional e horário
- **Camada:** `ui`
- **Status:** `pending`
- **Depende de:** `TASK-04`, `TASK-05`
- **Definição de Conclusão (DoD):**
  - Arquivo `src/components/SelecionarProfissional.tsx` criado contendo:
    - **Etapa 1 — Lista de profissionais:** Grid de cards (nome + especialidades como badges). Profissionais carregados via `buscarProfissionaisPorEspecialidade()` com base no foco selecionado. (**RN-04**, **RN-05**, **Cenário 2**)
    - Estado de carregamento (skeleton/spinner) enquanto busca profissionais.
    - Estado vazio: *"Nenhum profissional disponível para esta especialidade no momento"* com sugestão de trocar o foco. (**Cenário 8**)
    - **Etapa 2 — Horários disponíveis:** Ao clicar em um profissional, expande ou navega para a lista de slots agrupados por dia (ex: "Seg, 25 Nov" → botões "09:00", "10:00"). Carregados via `buscarHorariosDisponiveis()`. (**RN-06**)
    - Estado vazio: *"Este profissional não possui horários disponíveis no momento."* (**Cenário 9**)
    - Ao selecionar slot, exibe resumo de confirmação (profissional + data/hora) e botão "Confirmar Agendamento".
    - Chama `confirmarAgendamento()` ao confirmar. Exibe feedback de sucesso ou erro de concorrência com recarga automática dos slots. (**RN-07**, **Cenário 1**, **Cenário 3**)
    - Botão desabilitado + mensagem quando limite de 3 agendamentos atingido. (**RN-12**, **Cenário 5**)
  - Design consistente com o sistema visual existente (Tailwind, emerald/slate, rounded-xl/2xl/3xl, lucide-react icons).
  - Compila sem erros.
- **Notas de Revisão:** Nenhuma

---

### [TASK-07] UI — Refatorar formulário de agendamento existente em App.tsx
- **Camada:** `ui`
- **Status:** `pending`
- **Depende de:** `TASK-06`
- **Definição de Conclusão (DoD):**
  - A seção `#cadastro` em `App.tsx` é refatorada para:
    - **Se usuário logado:** Exibir o campo "Foco do Atendimento" (select já existente) seguido do componente `<SelecionarProfissional />` de `TASK-06`. Remover os campos `nome` e `email` do formulário (são preenchidos automaticamente a partir do `auth.currentUser`). (**RN-03**, **RN-04**)
    - **Se usuário não-logado:** Substituir o formulário inteiro por um card com ícone, texto *"Faça login ou crie sua conta para agendar uma sessão"* e botões "Entrar" / "Criar Conta" que abrem o modal de autenticação. (**RN-03**, **Cenário 4**)
    - Campos `relato` (textarea) e `humor` continuam sendo passados ao serviço de agendamento.
  - A função `handleSubmitAgendamento` é removida ou adaptada para delegar ao `confirmarAgendamento()` de `TASK-04`.
  - O estado `sucesso` continua funcionando, exibindo dados da sessão agendada (profissional + data/hora).
  - Compila sem erros; layout responsivo preservado.
- **Notas de Revisão:** Nenhuma

---

### [TASK-08] UI — Painel do profissional para gestão de agenda
- **Camada:** `ui`
- **Status:** `pending`
- **Depende de:** `TASK-03`, `TASK-05`
- **Definição de Conclusão (DoD):**
  - Arquivo `src/components/PainelProfissional.tsx` criado contendo:
    - **Formulário de criação de slot:** Inputs para data, hora e duração (padrão 50min). Botão "Adicionar Horário" que chama `criarSlot()`. Valida sobreposição e exibe erro se houver. (**RN-09**, **Cenário 6**)
    - **Lista de slots:** Tabela ou lista agrupada por dia mostrando todos os slots do profissional (disponíveis, reservados, concluídos, cancelados) com badges de status coloridos. (**RN-09**)
    - **Ações por slot:**
      - Slot `disponivel`: botão "Remover" que chama `removerSlotDisponivel()`. (**RN-09**)
      - Slot `reservado`: botão "Cancelar" que chama `cancelarSlotReservado()`, com confirmação (dialog). (**RN-09**, **Cenário 7**)
      - Slots `concluido` / `cancelado`: somente visualização. (**RN-11**)
    - Slots no passado são exibidos como histórico (read-only, opacidade reduzida). (**RN-11**)
  - Design consistente com o sistema visual existente.
  - Compila sem erros.
- **Notas de Revisão:** Nenhuma

---

### [TASK-09] Roteamento e navegação condicional por papel
- **Camada:** `ui`
- **Status:** `pending`
- **Depende de:** `TASK-07`, `TASK-08`
- **Definição de Conclusão (DoD):**
  - Lógica de navegação em `App.tsx` atualizada:
    - Se `role === 'profissional'`, o item de menu "Início & Agendamento" exibe `<PainelProfissional />` ao invés da landing page + formulário do paciente. Ou adicionar uma nova aba "Minha Agenda" na navbar visível apenas para profissionais. (**RN-09**)
    - Se `role === 'paciente'` (ou não-logado), comportamento atual preservado (landing + agendamento). (**RN-03**)
    - `useUserRole()` é chamado no nível de `App.tsx` e o estado `role` é propagado para os componentes filhos. (**RN-10**)
  - Estado de carregamento (`loading`) do hook tratado (spinner durante detecção do papel).
  - Compila sem erros.
- **Notas de Revisão:** Considerar futura migração para `react-router` se a quantidade de páginas crescer. Nesta entrega, a navegação por estado local (`paginaAtual`) é suficiente.

---

### [TASK-10] Regras de Segurança do Firestore
- **Camada:** `config`
- **Status:** `pending`
- **Depende de:** `TASK-09`
- **Definição de Conclusão (DoD):**
  - Arquivo `firestore.rules` criado (ou atualizado) com as seguintes regras:
    - **Coleção `profissionais`:**
      - Leitura: permitida a qualquer usuário autenticado (pacientes precisam listar profissionais). (**RN-04**)
      - Escrita: negada (gerenciado por admin/script). (**Non-goal: sem painel admin**)
    - **Subcoleção `profissionais/{profissionalId}/horarios`:**
      - Leitura: permitida a qualquer usuário autenticado. (**RN-06**)
      - Criação/deleção de slots `disponivel`: permitida apenas se `request.auth.uid` corresponde ao `uid` do documento pai em `profissionais`. (**RN-10**, **RN-09**)
      - Atualização de status para `reservado`: permitida a qualquer autenticado (via transação do paciente). (**RN-07**)
      - Atualização de status para `cancelado`: permitida apenas ao profissional dono. (**RN-10**)
    - **Coleção `agendamentos`:**
      - Criação: permitida a usuários autenticados onde `request.resource.data.uid == request.auth.uid`. (**RN-03**, **RN-08**)
      - Leitura: permitida ao paciente dono (`resource.data.uid == request.auth.uid`) ou ao profissional associado. (**RN-10**)
      - Atualização de status: permitida ao profissional associado (cancelamento). (**Cenário 7**)
  - Regras deployadas ou prontas para deploy via `firebase deploy --only firestore:rules`.
- **Notas de Revisão:** Delegar a autoria detalhada ao subagente `firestore-rules-author` conforme instruções do projeto.

---

### [TASK-11] Seed de dados de teste e validação end-to-end manual
- **Camada:** `test`
- **Status:** `pending`
- **Depende de:** `TASK-10`
- **Definição de Conclusão (DoD):**
  - Script `scripts/seed-profissionais.ts` criado que:
    - Cria 3 profissionais de teste no Firestore com especialidades variadas e `ativo = true`.
    - Cria 5-10 slots de horário futuros para cada profissional.
  - Checklist de validação manual documentada cobrindo todos os 9 cenários BDD:
    - ✅ Cenário 1 — Caminho feliz funciona.
    - ✅ Cenário 2 — Filtro por especialidade filtra corretamente.
    - ✅ Cenário 3 — Concorrência tratada (testar em 2 abas simultâneas).
    - ✅ Cenário 4 — Visitante vê CTA de login.
    - ✅ Cenário 5 — Limite de 3 agendamentos bloqueia novo.
    - ✅ Cenário 6 — Profissional cria slot.
    - ✅ Cenário 7 — Profissional cancela agendamento.
    - ✅ Cenário 8 — Nenhum profissional para o foco.
    - ✅ Cenário 9 — Profissional sem horários.
  - Todos os cenários passam na validação manual.
- **Notas de Revisão:** Nenhuma

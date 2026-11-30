# Design System & Especificação de Interface — Master Mind

Documento de especificação visual e arquitetura de design extraído da aplicação **Master Mind** ([https://pietro64bit.github.io/terapia/#explorar-conteudos](https://pietro64bit.github.io/terapia/#explorar-conteudos)).

---

## 1. Visão Geral e Identidade Visual

O **Master Mind** é uma plataforma focada em saúde mental, psicologia clínica (com base em TCC — Terapia Cognitivo-Comportamental), neurociência e regulação emocional.

- **Conceito Visual:** Transmite acolhimento, serenidade, autoridade científica e clareza mental.
- **Símbolo Principal:** Árvore da Vida (`tree.png`) animada suavemente, representando crescimento interior, equilíbrio e raízes emocionais.
- **Linguagem Visual:** Elementos com bordas arredondadas generosas (*soft UI*), sombras suaves, fundos quentes e confortáveis, e microinterações fluidas.

---

## 2. Design Tokens

### 2.1. Paleta de Cores

#### Cores Primárias e de Marca
| Token CSS | Hexadecimal | Finalidade / Aplicação |
| :--- | :--- | :--- |
| `--teal` | `#5C6BC0` | Cor principal da marca (índigo suave/azulado), usada em títulos H1/H2/H3, botões de ação secundária, ícones e destaques |
| `--teal-light` | `#E8EAF6` | Variação clara de fundo para badges, avatares, bordas e destaques sutis |
| `--coral` | `#FF7F50` | Cor de destaque/ação primária (CTA), botões principais, links interativos e indicadores de foco |
| `--coral-hover` | `#FF6B35` | Estado hover/active de botões e links corais |
| `--comfort-green` | `#A5D6A7` | Verde calmante para abas ativas, selos de sucesso e estados de equilíbrio |
| `--dark` | `#2F4F4F` | Cinza ardósia escuro (*Dark Slate Gray*) para texto principal e leitura de alto contraste |
| `--creme` | `#FFFDF9` | Cor de fundo geral da página (*Warm Cream/Off-White*), reduzindo a fadiga visual |

#### Cores de Apoio e Neutras
| Token CSS | Hexadecimal | Finalidade / Aplicação |
| :--- | :--- | :--- |
| `--amarelo` | `#FFD700` | Destaques pontuais e estrelas de avaliação de especialistas |
| `--gray-100` | `#F5F5F5` | Fundos secundários e estados de hover sutis |
| `--gray-200` | `#EEEEEE` | Linhas divisórias e bordas secundárias |
| `--gray-300` | `#E0E0E0` | Bordas padrão de inputs e cartões inativos |
| `--gray-500` | `#9E9E9E` | Metadados, datas e legendas de baixa prioridade |
| `--gray-600` | `#666666` | Texto secundário e parágrafos descritivos |
| `--gray-700` | `#424242` | Rótulos de formulário e textos de apoio enfáticos |
| `--gray-800` | `#212121` | Texto longo do diário |

#### Paleta de Emoções / Diário (Humores)
| Humor | Tag CSS | Cor de Fundo | Cor do Texto |
| :--- | :--- | :--- | :--- |
| **Feliz** | `.tag-feliz` | `#E8F8F0` | `#27AE60` |
| **Calmo** | `.tag-calmo` | `#EAF2F8` | `#2980B9` |
| **Neutro** | `.tag-neutro` | `#F4F6F7` | `#7F8C8D` |
| **Ansioso** | `.tag-ansioso` | `#FDF2E9` | `#E67E22` |
| **Triste** | `.tag-triste` | `#FDEDEC` | `#C0392B` |

#### Fases da Respiração Quadrada
| Fase | Duração | Escala | Cor do Círculo |
| :--- | :--- | :--- | :--- |
| **Inspire** | 4 segundos | `scale(2.2)` | `#A8E6CF` |
| **Segure** | 4 segundos | `scale(2.2)` | `#FFEAA7` |
| **Expire** | 4 segundos | `scale(1.0)` | `#FAB1A0` |
| **Aguarde** | 4 segundos | `scale(1.0)` | `#81ECEC` |

#### Gradientes
- **Barra Superior Decorativa:** `linear-gradient(90deg, #5C6BC0, #FF7F50, #A5D6A7)`
- **Hero Background:** `linear-gradient(135deg, rgba(92, 107, 192, 0.08), rgba(255, 127, 80, 0.05), rgba(165, 214, 167, 0.05))`
- **Glow Efeito Árvore:** `radial-gradient(circle, rgba(165, 214, 167, 0.3), transparent)`
- **Botão Respiração:** `linear-gradient(135deg, var(--teal), var(--azul-profundo))`

---

### 2.2. Tipografia

- **Títulos e Logotipo:** `'Montserrat', sans-serif`
  - Pesos: `500`, `600`, `700`, `800`
  - Uso: Logo "Master Mind", H1 Hero, H2 Títulos de Seção, H3 Títulos de Cartões e Modais
- **Corpo de Texto e Controles:** `'Inter', sans-serif`
  - Pesos: `300`, `400`, `500`, `600`, `700`
  - Uso: Parágrafos, botões, inputs, abas, badges e itens de navegação

#### Hierarquia Tipográfica
| Nível | Família | Tamanho Desktop | Tamanho Mobile | Peso | Cor |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Logo** | Montserrat | `1.5rem` (24px) | `1.2rem` (19px) | 700 | `--teal` (`#5C6BC0`) |
| **Hero H1** | Montserrat | `4.0rem` (64px) | `1.8rem` - `2.2rem` | 800 | `--teal` |
| **Subtítulo Hero** | Inter | `1.35rem` (21.6px) | `1.0rem` (16px) | 400 | `--gray-600` |
| **Título Seção (H2)** | Montserrat | `2.8rem` (44.8px) | `1.8rem` (28.8px) | 800 | `--teal` |
| **Subtítulo Seção** | Inter | `1.15rem` (18.4px) | `1.0rem` (16px) | 400 | `--gray-600` |
| **Título Card (H3)** | Montserrat | `1.35rem` - `1.4rem` | `1.2rem` | 700 | `--teal` |
| **Corpo (P)** | Inter | `1.0rem` (16px) | `0.95rem` (15.2px) | 400 | `--gray-600` |
| **Tags / Badges** | Inter | `0.75rem` - `0.85rem` | `0.75rem` | 700 | Variável |
| **Botões** | Inter | `0.95rem` - `1.0rem` | `0.85rem` - `0.9rem` | 600 / 700 | Branco ou `--teal` |

---

### 2.3. Espaçamento, Grids e Elevação

#### Border Radius
- **Micro (Badges, tags):** `12px` a `20px`
- **Padrão (Inputs, botões de ação):** `10px` a `14px`
- **Pílula (Botões principais, abas, botões de navegação):** `25px` a `30px`
- **Cards e Contêineres:** `18px` a `20px`

#### Sombras (Box Shadow)
- **Sombra Padrão de Card:** `0 4px 15px rgba(0, 0, 0, 0.06)`
- **Sombra Hover de Card:** `0 12px 30px rgba(92, 107, 192, 0.12)`
- **Sombra Botão Primário (Hover):** `0 12px 30px rgba(255, 127, 80, 0.3)`
- **Sombra Botão Secundário (Hover):** `0 12px 30px rgba(92, 107, 192, 0.25)`
- **Sombra Navbar Fixa:** `0 4px 20px rgba(0, 0, 0, 0.08)`
- **Sombra Modal:** `0 20px 60px rgba(0, 0, 0, 0.15)`

---

## 3. Arquitetura da Página e Componentes

### 3.1. Barra Superior Decorativa & Navbar
1. **Linha Gradiente Fixa:** Altura de `6px`, fixada no topo (`z-index: 2000`) com gradiente `--teal` $\rightarrow$ `--coral` $\rightarrow$ `--comfort-green`.
2. **Navbar Flutuante:**
   - Fundo translúcido `rgba(255, 255, 255, 0.98)` com `backdrop-filter: blur(15px)`.
   - **Esquerda:** Logo com ícone da árvore animado (`flutuarSuave`) e texto "Master Mind".
   - **Centro:** Links com sublinhado animado no hover (`#inicio`, `#sobre`, `#explorar-conteudos`).
   - **Direita:** Botão de ação "Entrar" com contorno arredondado (`.btn-login-nav`).

---

### 3.2. Hero Section
- **Layout:** Grid de duas colunas (50% / 50%) em desktop, coluna única em telas $\le 1024\text{px}$.
- **Coluna da Esquerda:**
  - H1 com ênfase visual em "Master Mind".
  - Parágrafo descritivo sobre ferramentas clínicas e suporte humanizado.
  - Conjunto de CTAs:
    - Botão Primário Coral: `<i class="fa-solid fa-circle-play"></i> Explorar Métodos` $\rightarrow$ direciona para `#explorar-conteudos` e ativa a aba `saude-mental`.
    - Botão Secundário Contornado: `<i class="fa-solid fa-user-doctor"></i> Encontrar Profissional` $\rightarrow$ direciona para `#explorar-conteudos` e ativa a aba `profissionais`.
- **Coluna da Direita:**
  - Imagem destacada da árvore com efeito de pulso radial suave no fundo (`.glow-effect`) e animação contínua de flutuação (`flutuarDestaque`).

---

### 3.3. Seção Principal: `#explorar-conteudos` (Espaço de Desenvolvimento)

Esta é a seção central da aplicação, estruturada com um seletor de abas dinâmico contendo 4 módulos interativos:

#### Seletor de Abas (`.abas-botoes`)
Quatro botões estilo pílula com ícones do Font Awesome:
1. `Métodos Clínicos` (`fa-seedling`) — **Ativa por padrão**
2. `Guia de Respiração` (`fa-wind`)
3. `Meu Diário` (`fa-book-open`)
4. `Profissionais` (`fa-user-doctor`)

Quando ativa, a aba recebe o fundo `--comfort-green` (`#A5D6A7`), texto branco e remoção de borda.

---

#### Aba 1: Métodos Clínicos (`#saude-mental`)
Grid responsivo (`minmax(320px, 1fr)`) com 4 cartões com borda esquerda acentuada (`border-left: 5px solid var(--teal)`):

1. **Reestruturação Cognitiva:**
   - Tag: `TCC` (Fundo `#FFF3E0`, Texto `#EF6C00`)
   - Ícone: `fa-brain`
   - Descrição: Identificação e questionamento de pensamentos automáticos distorcidos.
   - Link de Ação: "Praticar no Diário $\rightarrow$" (troca para aba Diário).
2. **Atenção Plena (Mindfulness):**
   - Tag: `Foco`
   - Ícone: `fa-spa`
   - Descrição: Ancoragem sensorial para reduzir estresse agudo.
   - Link de Ação: "Fazer Respiração $\rightarrow$" (troca para aba Respiração).
3. **Regulação Vagal:**
   - Tag: `Neurociência`
   - Ícone: `fa-heart-pulse`
   - Descrição: Estimulação do nervo vago por cadência respiratória.
   - Link de Ação: "Iniciar Exercício $\rightarrow$".
4. **RPD - Registro de Pensamentos Disfuncionais:**
   - Tag: `Clínica`
   - Ícone: `fa-clipboard-check`
   - Descrição: Ferramenta clássica de psicoterapia para registrar gatilhos e alternativas saudáveis.
   - Link de Ação: "Abrir Diário $\rightarrow$".

---

#### Aba 2: Guia de Respiração (`#respiracao`)
Exercício interativo guiado de **Respiração Quadrada (Box Breathing)**:
- **Círculo Pulsante Central:**
  - Diâmetro base de `110px`, expansão para `scale(2.2)` via CSS transition de `4s ease-in-out`.
  - Mudança dinâmica de cor a cada fase (Inspire $\rightarrow$ Verde `#A8E6CF`; Segure $\rightarrow$ Amarelo `#FFEAA7`; Expire $\rightarrow$ Coral `#FAB1A0`; Aguarde $\rightarrow$ Ciano `#81ECEC`).
  - Rótulo central indicando nome da fase e contador de segundos (ex.: "Inspire (4s)").
- **Dica Contextual:** Texto instrucional embaixo do círculo com orientação de postura e respiração diafragmática.
- **Barra de Controles:**
  - Botão Primário: Alternar Pausa / Retomar (`fa-pause` / `fa-play`).
  - Botão Secundário: Reiniciar ciclo (`fa-rotate-left`).
- **Metadados:** Badge de contador de ciclos completados (`badge-ciclos`).

---

#### Aba 3: Meu Diário (`#diario`)
Espaço seguro de escrita reflexiva e rastreamento de humor:
- **Indicador de Auto-Save:** Badge no topo com status em tempo real (ex.: *"Salvamento automático ativo"* ou *"Digitando..."* com debounce de 400ms e gravação em `localStorage`).
- **Seletor de Humor do Dia:** 5 botões em formato pílula com emojis (😊 Feliz, 😌 Tranquilo, 😐 Neutro, 😰 Ansioso, 😔 Triste).
- **Textarea de Alta Leitura:** Borda suave `--teal-light`, foco com anel externo e redimensionamento vertical.
- **Ações:**
  - Botão Coral "Salvar Nota" (`fa-floppy-disk`).
  - Botão Secundário "Exportar Anotações" (`fa-download` em formato texto/JSON).
- **Histórico de Reflexões:** Lista cronológica de notas salvas contendo badge de humor colorido, data/hora formatada, texto integral e botão de exclusão.

---

#### Aba 4: Profissionais Especialistas (`#profissionais`)
Módulo de busca e conexão direta com terapeutas:
- **Painel do Especialista Logado (Condicional):** Box pontilhado `--teal` exibindo ações restritas (Gerenciar Agenda, Meus Pacientes, Publicar Método, Atualizar CRP/CRM).
- **Barra de Filtros:**
  - Input de texto para especialidade ou nome.
  - Select para modalidade (Online, Presencial, Todas).
  - Botão Primário "Filtrar" com lupa.
  - Botão Secundário "Sou Especialista" (abre modal de cadastro profissional).
- **Card de Profissional (`.card-prof`):**
  - Avatar circular com ícone médico.
  - Badges de "Verificado" (verde) e "Online/Presencial" (cinza suave).
  - Nome completo e registro oficial (CRP/CRM).
  - Avaliação em estrelas (ex: 5.0/5) e tempo médio de resposta.
  - Botão de Ação Direta no WhatsApp (`#25D366`) com mensagem pré-configurada.
- **Estado Vazio ("Profissional não avaliado"):** Card com ícone `fa-user-slash`, mensagem explicativa sobre termos não localizados e botões para redefinir filtros ou cadastrar novo profissional.

---

### 3.4. Seção Sobre a Plataforma (`#sobre`)
- Header com badge em pílula: `<i class="fa-solid fa-heart-pulse"></i> Nossa Missão`.
- Título H2: "Sobre o Master Mind".
- Texto principal com fundamentação científica em TCC e Neurociência.
- **Grid de 3 Pilares:**
  1. *Fundamentação Científica* (`fa-microscope`)
  2. *Privacidade & Segurança* (`fa-shield-heart`)
  3. *Praticidade Diária* (`fa-bolt`)

---

### 3.5. Rodapé (Footer)
- Fundo sutil com gradiente índigo/coral.
- 3 Colunas:
  1. Identidade e propósito do Master Mind.
  2. Navegação rápida com atalhos diretos para as abas da seção de exploração.
  3. Canais de contato oficiais (Telefone, E-mail e WhatsApp).
- Faixa inferior: Copyright 2026 e aviso humanitário oficial: *"Em caso de crise ou urgência psiquiátrica, ligue 188 (CVV)"*.

---

### 3.6. Sistema de Modais de Autenticação
- Fundo escurecido `rgba(0, 0, 0, 0.6)` com `backdrop-filter: blur(8px)`.
- Card central branco com `border-radius: 20px`, animação `slideUp`.
- Modal de Login com dica visual para conta de teste especialista (`zokaalan` / `admin`).
- Modal de Cadastro com seleção de tipo de conta (Paciente ou Especialista de Saúde Mental).

---

## 4. Animações e Microinterações

```css
/* Flutuação da árvore no logo */
@keyframes flutuarSuave {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-8px); }
}

/* Flutuação com leve escala na hero section */
@keyframes flutuarDestaque {
    0%, 100% { transform: translateY(0) scale(1); }
    50% { transform: translateY(-20px) scale(1.02); }
}

/* Pulso de luz atrás da árvore */
@keyframes pulsoGlow {
    0%, 100% { transform: scale(1); opacity: 0.5; }
    50% { transform: scale(1.1); opacity: 0.8; }
}

/* Suavização de entrada de abas */
@keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
}

/* Entrada de modais */
@keyframes slideUp {
    from { opacity: 0; transform: translateY(30px); }
    to { opacity: 1; transform: translateY(0); }
}
```

---

## 5. Matriz de Responsividade (Breakpoints)

| Breakpoint | Adaptações de Interface |
| :--- | :--- |
| **Desktop ($\ge 1025\text{px}$)** | Grid completo 2 colunas no Hero, 3/4 colunas em métodos e especialistas, navbar expandida. |
| **Tablet ($\le 1024\text{px}$)** | Hero passa a coluna única, título H1 reduz para `3rem`, grids viram 1 a 2 colunas. |
| **Mobile Médio ($\le 768\text{px}$)** | Menus de navegação central ocultados, botões do Hero ocupam largura total (`100%`), filtros viram coluna vertical. |
| **Mobile Pequeno ($\le 480\text{px}$)** | H1 reduz para `1.8rem`, abas de desenvolvimento ajustadas para padding compacto (`9px 14px`). |

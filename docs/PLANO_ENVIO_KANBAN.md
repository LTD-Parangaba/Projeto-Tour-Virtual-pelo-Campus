# Plano de Envio & Governança no GitHub (Modelo Kanban)

> **Projeto:** Tour Virtual pelo Campus — Estácio LTD  
> **Repositório:** [`LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus`](https://github.com/LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus)  
> **Liderança Técnica (Tech Lead):** Paulo Henrique de Araújo Rodrigues  
> **Alinhamento:** Trilha 04 — _LTD Sprint 1: Estudos Guiados_

---

## 1. Visão Geral e Propósito

Este documento consolida o **Plano de Envio da Base de Código**, o **Modelo de Gestão Visual Kanban no GitHub Projects** e o **Controle de Qualidade em Múltiplas Camadas (Quality Gate)**.

O objetivo é assegurar que a equipe de 4 desenvolvedores (Paulo Henrique, Victor Valentim, Isabelle Lara e Yuri Andrade) e o representante de gestão (Ítalo Lima) operem com alto padrão de engenharia de software, garantindo:

1. **Zero conflitos de merge (_merge conflicts_):** Através de branches curtas e atômicas.
2. **Harmonia visual e sintática de código:** Linters e formatadores automatizados.
3. **Histórico de versão auditável:** Padrão semântico _Conventional Commits_.
4. **Rastreabilidade total:** Cada linha de código associada a um card do Kanban.
5. **Aderência pedagógica:** Foco no aprendizado ativo sem código copiado sem entendimento.

---

## 2. Camadas de Controle de Envio (Quality Gate Pipeline)

O fluxo de envio implementa 4 barreiras progressivas de validação automatizada e colaborativa:

```text
[ Camada 1: IDE Local & Docker ]
   ├── Docker Compose: Ambiente unificado via Bun e porta 3000 (docker compose up)
   └── IDE (VS Code): ESLint e Prettier formatando em tempo de edição
          │
          ▼ (ao executar git commit)
[ Camada 2: Git Hooks Locais (Husky) ]
   ├── Hook pre-commit: Roda lint-staged (ESLint --fix + Prettier --write)
   └── Hook commit-msg: Roda commitlint validando Conventional Commits (.cjs)
          │
          ▼ (ao executar git push e abrir Pull Request)
[ Camada 3: Integração Contínua Remota (GitHub Actions) ]
   └── Workflow ci.yml: Executa bun install, bun run format:check, bun run lint e bun test
          │
          ▼ (revisão humana e pedagógica)
[ Camada 4: Code Review Colaborativo ]
   └── Revisão e aprovação do Tech Lead (@paulohrodrigues) e membros da frente antes do merge
```

---

## 3. Modelo de Gestão Visual no GitHub Projects (Multi-Views & MoSCoW)

O repositório abandona a visão única e engessada em favor da arquitetura de **Múltiplas Visões (Multi-Views)** no **GitHub Projects v2**, onde todos os cards vêm das Issues do repositório ([`task.yml`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/Projeto-Tour-Virtual-pelo-Campus/.github/ISSUE_TEMPLATE/task.yml)), mas se organizam sob propósitos específicos:

```text
┌────────────────────────────────────────────────────────────────────────┐
│ [📋 1. Backlog Geral]  [🏃 2. Sprint 1 Ativa]  [👤 3. Minhas Demandas]  [👥 4. Frentes] │
└────────────────────────────────────────────────────────────────────────┘
```

### Aba 1: 📋 Backlog Geral (Esteira Contínua de Priorização MoSCoW)

Layout tipo **Board** ou **Table** para refinamento contínuo de escopo e produtos:

| Coluna                             | Conceito de Mercado | Aplicação Prática no LTD                                                                                          |
| ---------------------------------- | ------------------- | ----------------------------------------------------------------------------------------------------------------- |
| **📥 Backlog (Inbox)**             | Entrada Bruta       | Ideias, melhorias e hipóteses recém-criadas sem julgamento prévio.                                                |
| **🔴 Must Have (Essencial)**       | Não-Negociável      | Indispensável para o MVP do campus funcionar (Grafo, Dijkstra, URL, A11y). Promovido para cá ao entrar na Sprint. |
| **🟡 Should Have (Importante)**    | Alto Impacto        | Agrega muito valor, mas possui contorno temporário (ex: paleta dark, persistência em localStorage).               |
| **🟢 Could Have (Desejável)**      | Se der tempo        | Melhorias estéticas e extras que só são puxadas se a Sprint estiver folgada.                                      |
| **⚪ Won't Have (Fora de Escopo)** | Não Agora           | Decidido conscientemente que **não faremos agora**, evitando perda de foco da equipe.                             |

---

### Aba 2: 🏃 Sprint 1 — Fundação & Grafos (Fluxo Semanal de Execução)

Layout **Board (Kanban)** focado estritamente nas entregas do ciclo ativo. Ao ser finalizada na banca, é renomeada para `Sprint 1 [Encerrada]` para preservar o histórico visual, abrindo espaço para a `Sprint 2`:

```text
┌──────────────────┐   ┌──────────────────┐   ┌──────────────────┐   ┌──────────────────┐   ┌──────────────────┐
│ 📋 Sprint Backlog│ ─►│     🎯 To Do     │ ─►│    🟡 Doing      │ ─►│ 🔍 In Review (PR)│ ─►│     🟢 Done      │
└──────────────────┘   └──────────────────┘   └──────────────────┘   └──────────────────┘   └──────────────────┘
```

1. **📋 Sprint Backlog:** Demandas selecionadas da coluna _Must Have_ para o escopo desta semana.
2. **🎯 To Do:** Tarefas refinadas prontas para início imediato pelos integrantes.
3. **🟡 Doing:** Atividade com branch temática ativa criada a partir da `main`. **Limite WIP:** máx. 1 a 2 tarefas por membro.
4. **🔍 In Review (PR):** Pull Request aberto no GitHub aguardando validação do CI e revisão.
5. **🟢 Done:** Código aprovado, mesclado na `main` e validado segundo a Definition of Done.

---

### Aba 3: 👤 Minhas Demandas (Visão Individual Dinâmica)

Aba com filtro dinâmico do GitHub Projects:

```text
assignee:@me -status:Done
```

- **Zero Ruído:** Quando a Isabelle abre a aba, vê apenas as suas tarefas. Quando o Victor, o Yuri ou o Paulo abrem, veem exclusivamente as suas demandas ativas.

---

### Aba 4: 👥 Visão por Frentes (Alinhamento em Reuniões)

Aba agrupada por **Frente / Área** (campo do template `task.yml`), permitindo ao Tech Lead e à equipe acompanhar a distribuição de esforço nas Dailies e reuniões de alinhamento:

- `Frontend (Interface, Telas, UI/UX)`
- `Backend (APIs, Integrações, Regras de Negócio)`
- `Algoritmos & Lógica (Grafos, Dijkstra, Rotas)`
- `Mapeamento & Dados (Pontos do Campus, Topologia)`
- `DevOps & Infra (Docker, CI/CD, Ambiente)`
- `Documentação & Estudo (Pesquisa, Guias, Alinhamento)`
- `Bug / Correção (Ajustes e correções técnicas)`

---

## 4. Políticas Explícitas de Transição (DoR & DoD)

### Definition of Ready (DoR) — Pronto para Iniciar:

Um card só pode ser movido de _Backlog_ para _Sprint 1 Ready_ / _In Progress_ quando:

- [x] O objetivo pedagógico e técnico estiver claro (ex: dia correspondente da Trilha 04).
- [x] Os critérios de aceite estiverem detalhados na Issue.
- [x] A frente de trabalho e o responsável principal estiverem definidos.
- [x] Não houver dependências bloqueantes de outra tarefa em andamento.

### Definition of Done (DoD) — Pronto para Concluir:

Um card só é movido para _Done_ quando:

- [x] O código segue as regras do ESLint (`bun run lint` 🟢 PASS).
- [x] Os arquivos estão formatados pelo Prettier (`bun run format:check` 🟢 PASS).
- [x] As mensagens de commit seguem o padrão _Conventional Commits_.
- [x] O Pull Request foi aprovado pelo Tech Lead (`@paulohrodrigues`).
- [x] O branch foi mesclado na `main` via _Squash and Merge_.
- [x] O desenvolvedor é capaz de explicar o que o código faz (Critério do Prof. Abraão).

---

## 5. Mapeamento das Tarefas da Sprint 1 no Kanban (Issues Iniciais)

Com base nas páginas 10 e 11 do PDF do LTD, as 7 tarefas centrais da Sprint 1 estão mapeadas:

| ID / Card | Título da Issue                                                     | Frente Técnica / Interface                     | Branch Sugerida                 |
| :-------: | ------------------------------------------------------------------- | ---------------------------------------------- | ------------------------------- |
|   `#01`   | **Dia 1: Web Básica — Estrutura HTML e Destinos Simulados**         | Interface Web (`apps/web`)                     | `feat/dia-1-web-basica`         |
|   `#02`   | **Dia 2: JavaScript — Leitura de Eventos e Manipulação do DOM**     | Interface Web & Interatividade (`apps/web`)    | `feat/dia-2-eventos-dom`        |
|   `#03`   | **Dia 3: QR Code & URL — Leitura de Query Params de Origem**        | Roteamento & URL (`packages/core`)             | `feat/dia-3-qr-code-url`        |
|   `#04`   | **Dia 4: Grafos — Modelagem Topológica do Campus Parangaba**        | Topologia & Dados de Campo (`packages/data`)   | `feat/dia-4-modelagem-grafo`    |
|   `#05`   | **Dia 5: Menor Caminho — Resolução Manual de Rotas e Testes**       | Análise Matemática & Validação                 | `docs/dia-5-menor-caminho`      |
|   `#06`   | **Dia 6: Algoritmo — Implementação Didática de Dijkstra Acessível** | Motor Algorítmico & Dijkstra (`packages/core`) | `feat/dia-6-algoritmo-dijkstra` |
|   `#07`   | **Dia 7: Demonstração — Ensaio Coletivo e Defesa de 5 Minutos**     | Integração & Demonstração (Toda a Equipe)      | `docs/dia-7-ensaio-banca`       |

> _💡 Nota de Governança: Os responsáveis nominais por cada card serão formalizados na reunião de alinhamento da Sprint 1 na terça-feira._

---

## 6. Catálogo de Labels Semânticas do Repositório

Para facilitar a filtragem visual no Kanban e nas Issues do GitHub:

| Label              |    Cor    | Descrição                                              |
| ------------------ | :-------: | ------------------------------------------------------ |
| `sprint: 1`        | `#0E8A16` | Tarefas pertencentes à Sprint 1 (Estudos Guiados).     |
| `track: trilha-04` | `#0052CC` | Diretrizes exclusivas da Trilha 04 (Tour Virtual).     |
| `type: feat`       | `#1D76DB` | Nova funcionalidade ou experimento técnico.            |
| `type: fix`        | `#D93F0B` | Correção de bug ou falha de rota.                      |
| `type: docs`       | `#0075CA` | Atualização de documentação ou relatórios.             |
| `type: chore`      | `#E99695` | Tarefas de governança, linters ou dependências.        |
| `priority: high`   | `#B60205` | Alta prioridade (bloqueante para a entrega da semana). |
| `priority: medium` | `#FBCA04` | Prioridade padrão do cronograma.                       |
| `gate: in-review`  | `#FEF2C0` | Card aguardando validação do Tech Lead.                |

---

## 7. Estrutura de Arquivos de Governança Criada

A estrutura de governança do repositório está 100% pronta, sanitizada e testada (com skeletons limpos sem código prematuro):

```text
├── .github/
│   ├── workflows/
│   │   └── ci.yml                 # Pipeline automatizado via Bun na branch main
│   ├── ISSUE_TEMPLATE/
│   │   └── task.yml               # Template universal de demandas com 7 frentes
│   └── pull_request_template.md   # Guia contínuo de PR (Resumo, Evidências, Closes #ID)
├── .husky/
│   ├── pre-commit                 # Dispara lint-staged antes de salvar commit
│   └── commit-msg                 # Dispara commitlint para garantir padrão semântico
├── eslint.config.js               # Flat Config nativo (ESLint 9/10, export default)
├── .prettierrc                    # Formatação universal de código e markdown
├── .prettierignore                # Arquivos excluídos da formatação
├── commitlint.config.cjs          # Validador de Conventional Commits (CommonJS em ESM)
├── package.json                   # Scripts de qualidade (ESM, bun test, dev server)
├── server.js                      # Servidor HTTP nativo com Bun.serve e tela de status
├── Dockerfile                     # Imagem ultraleve baseada em oven/bun:1-alpine
├── docker-compose.yml             # Execução em 1 comando (docker compose up) na porta 3000
├── CONTRIBUTING.md                # Guia prático de onboarding (Docker e Bun) e fluxo do time
├── README.md                      # Documentação oficial exigida na pág. 16 do PDF do LTD
├── ROADMAP.md                     # Cronograma temporal das fases 0 a 5
├── apps/
│   └── web/                       # 🎨 Aplicação Web e Interface (Skeleton limpo via .gitkeep)
├── packages/
│   ├── core/                      # ⚙️ Motor de cálculo, Dijkstra e regras (Skeleton limpo via .gitkeep)
│   └── data/                      # 🗺️ Matriz topológica e mapeamento (Skeleton limpo via .gitkeep)
├── tests/
│   └── smoke.test.js              # Teste de sanidade do ambiente Bun nativo
└── docs/                          # Base de documentação formal de pesquisa e governança
    ├── pesquisa/
    │   ├── LTD_Sprint_1_Estudos_Guiados.pdf # Cartilha oficial da Sprint 1 (LTD)
    │   └── PESQUISA.md                      # Modelagem matemática de Grafos e Dijkstra
    ├── reunioes/
    │   ├── ATA_REUNIAO_2026-10-10.md        # Ata formal de conclusão da Pré-Sprint
    │   └── DOCUMENTACAO_TRANSCRICAO_2026-10-10.md # Resumo analítico executivo da reunião
    ├── PLANO_DE_ACAO.md                     # Cronograma, riscos e matriz de frentes técnicas
    └── PLANO_ENVIO_KANBAN.md                # Este documento de governança
```

---

## 8. Sequência Recomendada para o Primeiro Envio ao GitHub

Para garantir integridade profissional e histórico limpo:

1. **Remoção de Código Prematuro:** `src/` mantido apenas com `.gitkeep`, garantindo que a equipe construa o experimento dia a dia durante a Sprint 1.
2. **Validação Local dos Comandos:**
   - `bun run lint` ➔ 🟢 0 erros
   - `bun run format:check` ➔ 🟢 0 divergências
   - `bun test` ➔ 🟢 0 falhas (20ms)
3. **Execução do Quality Gate:** Conforme as diretrizes de governança, o envio final ocorre via commits atômicos catalogados por prioridade (Configurações ➔ Infraestrutura GitHub ➔ Documentação).

---

## 9. Documentação Correlata & Fundamentação Teórica

Para uma visão completa das bases conceituais, decisões de campo e rituais do laboratório, consulte os documentos integrados:

- 📚 **Pesquisa & Modelagem Teórica:**
  - [`docs/pesquisa/PESQUISA.md`](./pesquisa/PESQUISA.md): Modelagem matemática do grafo $G = (V, E, w)$, matriz topológica de Parangaba e diretrizes de acessibilidade PCD.
  - [`docs/pesquisa/LTD_Sprint_1_Estudos_Guiados.pdf`](./pesquisa/LTD_Sprint_1_Estudos_Guiados.pdf): Cartilha oficial da Trilha 04 do LTD Estácio contendo os requisitos pedagógicos da Sprint 1 e a banca avaliadora.
- 🤝 **Reuniões & Alinhamentos da Pré-Sprint:**
  - [`docs/reunioes/DOCUMENTACAO_TRANSCRICAO_2026-10-10.md`](./reunioes/DOCUMENTACAO_TRANSCRICAO_2026-10-10.md): Registro analítico detalhado com a deliberação dos 8 eixos temáticos debatidos pela equipe (mapeamento, formulário, descarte de GPS, modo texto).
  - [`docs/reunioes/ATA_REUNIAO_2026-10-10.md`](./reunioes/ATA_REUNIAO_2026-10-10.md): Ata formal de encerramento da Pré-Sprint e formalização da equipe.
- 🎯 **Planejamento Estratégico & Riscos:**
  - [`docs/PLANO_DE_ACAO.md`](./PLANO_DE_ACAO.md): Cronograma detalhado das Sprints 0 a 5, matriz de atribuições RACI e matriz de mitigação de riscos operacionais.

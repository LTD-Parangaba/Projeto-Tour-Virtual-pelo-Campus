# Governança Ágil & Operação da Equipe

> **Projeto:** Tour Virtual pelo Campus (Wayfinding Indoor via QR Code)  
> **Instituição:** Laboratório de Transformação Digital (LTD) — Estácio Ceará  
> **Coordenação:** Prof. Abraão Henrique  
> **Tech Lead:** Paulo Henrique de Araújo Rodrigues  
> **Gestão LTD:** Ítalo Lima

---

## 1. Frentes Técnicas & Arquitetura Modular

Para garantir neutralidade, autonomia e colaboração sem bloqueios (evitando conflitos de mesclagem no Git), as atribuições da equipe são organizadas pelas **interfaces modulares do monorepo**:

| Frente Técnica / Interface         | Módulo no Repositório | Escopo de Atuação                                                                                                                                                                          |
| :--------------------------------- | :-------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Interface Web & UX**             | `apps/web/`           | Aplicação web mobile-first (HTML5/CSS3), captura de eventos do DOM, acessibilidade (WCAG AAA), modo texto de emergência e testes de carregamento leve (<50 KB).                            |
| **Motor Algorítmico & Roteamento** | `packages/core/`      | Implementação do Algoritmo de Dijkstra puro, cálculo de menor caminho, filtro de acessibilidade para rotas sem escadas (PCD) e captura de Query Params da URL (`URLSearchParams`).         |
| **Topologia & Dados de Campo**     | `packages/data/`      | Levantamento físico do campus Parangaba, catálogo de nós de decisão (portarias, salas, cantina, coordenação, escadas, elevadores), medição de distâncias em metros e estruturação do JSON. |
| **Tech Lead & Qualidade**          | Raiz / Tooling / CI   | Arquitetura geral, pipeline de CI no GitHub Actions, governança de branches, revisão de PRs, mentoria técnica e Quality Gate.                                                              |
| **Articulação & Gestão LTD**       | Institucional         | Articulação com a coordenação geral do LTD (Prof. Abraão / Melvi), viabilização de testes de campo com calouros e autorização para placas físicas de QR Code.                              |

> _💡 Nota de Alinhamento: Os integrantes da equipe (Paulo Henrique, Isabelle Lara, Victor Valentim, Yuri Andrade e Ítalo Lima) atuam de forma colaborativa, e a distribuição nominal de liderança por módulo é formalizada nas reuniões de alinhamento de início de ciclo._

---

## 2. Rituais e Cadência Semanal da Equipe

A equipe opera sob uma cadência semanal fixa alinhada ao ritmo oficial do LTD:

```text
[ Terça-feira (~11h00) ] ──────► [ Quarta a Sexta ] ──────► [ Sábado (16h00) ]
        │                               │                           │
        ▼                               ▼                           ▼
Planejamento Pós-LTD             Execução Focada,             Revisão Coletiva,
Refinamento das Issues           Pair Programming e           Ensaio da Banca (5 min) e
e Atribuição no Kanban           Dailies no Discord           Relatório para a Gestão
```

- **Terça-feira (~11h00, Pós-Reunião Geral LTD):** Reunião rápida (< 30 min) de planejamento, definição das metas da semana, abertura de issues e atribuição de cards.
- **Quarta a Sexta-feira:** Desenvolvimento focado, sessões de pair programming para nivelamento e acompanhamento assíncrono via Discord.
- **Sábado (16h00):** Fechamento semanal (< 45 min), revisão de PRs mesclados, resolução de impedimentos, ensaio cronometrado da defesa de 5 minutos com todos os integrantes e envio do relatório semanal para a gestão.

---

## 3. Modelo Kanban no GitHub Projects (Multi-Views MoSCoW)

O projeto adota 4 visões especializadas no **GitHub Projects** para assegurar clareza operacional e foco pedagógico:

### 3.1. Visão 1: Backlog Geral (Priorização MoSCoW Híbrida)

Estruturada em 5 colunas de valor para blindar o escopo da equipe:

- **`📥 Backlog (Inbox)`**: Ideias brutas e demandas recém-abertas aguardando refinamento técnico.
- **`🔴 Must Have (Essencial)`**: Requisitos mandatórios sem os quais a entrega da banca não é aprovada (ex: Dijkstra funcional, rotas sem escadas PCD, leitura de QR Code via URL).
- **`🟡 Should Have (Importante)`**: Recursos de alto impacto que agregam valor mas não bloqueiam a entrega da semana (ex: modo texto de emergência, estilização rica no padrão LTD).
- **`🟢 Could Have (Desejável)`**: Melhorias complementares executadas se houver tempo hábil (ex: animação suave na rota, transições visuais refinadas).
- **`⚪ Won't Have (Fora de Escopo)`**: Demandas descartadas para o MVP V1 (ex: modelagem 3D pesada, geolocalização por GPS indoor).

### 3.2. Visão 2: Sprint 1 — Fundação & Grafos (Operacional da Semana)

Quadro de execução semanal baseado no ritmo de 7 dias da Trilha 04 do LTD:
`Sprint Backlog` ➔ `To Do` ➔ `Doing` ➔ `In Review` ➔ `Done`.

> Ao término do ciclo de 7 dias, este quadro é congelado como `[Encerrada]` para preservar o histórico auditável do laboratório.

### 3.3. Visão 3: Minhas Demandas (`@me`)

Filtro nativo do GitHub Projects:

```text
assignee:@me -status:Done
```

Permite que cada desenvolvedor abra o painel e visualize exclusivamente suas tarefas ativas, eliminando sobrecarga cognitiva e ruído de outras frentes.

### 3.4. Visão 4: Visão por Frentes Técnicas

Agrupa os cards pelas 3 frentes de desenvolvimento (`apps/web`, `packages/core`, `packages/data`), permitindo que o Tech Lead visualize o progresso modular nas reuniões de terça e sábado.

---

## 4. Critérios de Qualidade: DoR e DoD

Para que uma tarefa transite no fluxo sem gerar retrabalho:

### Definition of Ready (DoR) — Pronto para Iniciar (`Doing`)

- [ ] A issue possui descrição clara do que deve ser feito e contextualização no campus.
- [ ] Os critérios de aceitação específicos estão descritos.
- [ ] A frente técnica (`apps/web`, `packages/core` ou `packages/data`) e a label da sprint estão atribuídas.
- [ ] O nome da branch de trabalho segue o padrão semântico definido em [`CONTRIBUTING.md`](../CONTRIBUTING.md).

### Definition of Done (DoD) — Pronto para Concluir (`Done`)

- [ ] O código cumpre todos os critérios de aceitação da issue.
- [ ] Passou na verificação de qualidade automatizada (`bun run check`: Prettier, ESLint e testes verdes em ~18ms).
- [ ] Pull Request aberto seguindo o template oficial ([`.github/pull_request_template.md`](../.github/pull_request_template.md)) com vínculo ao card (`Closes #ID`).
- [ ] Revisado e aprovado pelo Tech Lead.
- [ ] O desenvolvedor é capaz de explicar o que o código faz perante a banca (critério fundamental do Prof. Abraão).

---

## 5. Catálogo de Labels Semânticas do Repositório

| Label              |    Cor    | Descrição                                                      |
| :----------------- | :-------: | :------------------------------------------------------------- |
| `sprint: 1`        | `#0E8A16` | Demandas pertencentes à Sprint 1 (Estudos Guiados).            |
| `track: trilha-04` | `#0052CC` | Diretrizes exclusivas da Trilha 04 (Tour Virtual pelo Campus). |
| `type: feat`       | `#1D76DB` | Nova funcionalidade ou experimento técnico.                    |
| `type: fix`        | `#D93F0B` | Correção de bug ou inconsistência de rota.                     |
| `type: docs`       | `#0075CA` | Atualização de documentação ou relatórios.                     |
| `type: chore`      | `#E99695` | Tarefas de governança, linters ou dependências.                |
| `priority: high`   | `#B60205` | Alta prioridade (bloqueante para a entrega da sprint).         |
| `priority: medium` | `#FBCA04` | Prioridade padrão do cronograma.                               |
| `gate: in-review`  | `#FEF2C0` | Card aguardando validação do Tech Lead em PR.                  |

---

## 6. Matriz de Riscos & Planos de Mitigação

| Risco Mapeado                                                  | Impacto | Estratégia de Mitigação                                                                                                              |
| :------------------------------------------------------------- | :-----: | :----------------------------------------------------------------------------------------------------------------------------------- |
| **Instabilidade de Conexão no Campus ("Internet de Padaria")** |  Alto   | Arquitetura ultraleve (<50 KB), Vanilla JS puro sem frameworks pesados e suporte a modo de rotas em texto de emergência.             |
| **Placa de QR Code Danificada ou Ilegível**                    |  Médio  | Seletor manual na interface permitindo que o aluno selecione seu ponto de partida caso a leitura da câmera falhe.                    |
| **Desnível Técnico entre Integrantes**                         |  Médio  | Sessões de pair programming, mentoria do Tech Lead e esteira pedagógica de 5 etapas (Estudar, Testar, Explicar, Registrar, Aplicar). |
| **Desvio de Escopo por Tecnologias Externas**                  |  Médio  | Foco estrito na entrega web do PDF do LTD exigida pela banca avaliadora; modelagem 3D ou apps nativos postergados para V2/V3.        |

---

## 7. Navegação e Documentação Complementar

- 🗺️ **Linha do Tempo & Milestones:** Consulte [`ROADMAP.md`](../ROADMAP.md) para o cronograma das fases 0 a 5 e o catálogo dos 5 GitHub Milestones.
- 🛠️ **Guia de Execução & Docker:** Consulte [`CONTRIBUTING.md`](../CONTRIBUTING.md) para subir o ambiente em 1 comando com Docker ou Bun nativo e fluxo de commits.
- 📐 **Fundamentação Matemática:** Consulte [`docs/pesquisa/PESQUISA.md`](./pesquisa/PESQUISA.md) para a modelagem formal do grafo $G=(V, E, w)$ e análise de complexidade do Dijkstra.
- 📚 **Cartilha Oficial do LTD:** Consulte [`docs/pesquisa/LTD_Sprint_1_Estudos_Guiados.pdf`](./pesquisa/LTD_Sprint_1_Estudos_Guiados.pdf) para as diretrizes pedagógicas institucionais.

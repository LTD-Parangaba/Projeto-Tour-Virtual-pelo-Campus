# Governança Ágil & Operação da Equipe

> **Projeto:** Tour Virtual pelo Campus (Wayfinding Indoor via QR Code)  
> **Instituição:** Laboratório de Transformação Digital (LTD) — Estácio Ceará  
> **Coordenação:** Prof. Abraão Henrique  
> **Tech Lead:** Paulo Henrique de Araújo Rodrigues  
> **Gestão LTD:** Ítalo Lima

---

## 1. Frentes Técnicas & Arquitetura Modular

Conforme deliberado na reunião de 27/10/2026, a solução unifica **HTML, CSS, JavaScript, PostgreSQL, PostGIS, OpenLayers e GeoLibre/geolib**. Para eliminar bloqueios e evitar rodízio de arquiteturas distintas (recomendação de Assis), a equipe atua no **desenvolvimento simultâneo das 3 aplicações**:

| Frente Técnica / Aplicação              | Stack Tecnológica                   | Responsáveis                                                  | Escopo de Atuação Homologado                                                                                                                                                                                            |
| :-------------------------------------- | :---------------------------------- | :------------------------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Banco de Dados Espacial & Infra**     | PostgreSQL + PostGIS, Docker & WSL2 | **Paulo Henrique** (Tech Lead)                                | Modelagem do campus no PostGIS, centerlines de corredores, infraestrutura Docker/WSL2, atualização contínua do Roadmap e exportação canônica em GeoJSON (Cenário B offline-first).                                      |
| **Modelagem Espacial em Camadas**       | GeoLibre & `geolib`                 | **Yuri Lima**                                                 | Criação do plano da estação em camadas independentes com nomes, rótulos e entradas no GeoLibre; integração do pacote `geolib` para operações trigonométricas e snapping de clique no cliente.                           |
| **Interface Cartográfica Web (Site)**   | OpenLayers, HTML5, CSS3 & JS (ESM)  | **Hermeson Alessandro, Isabelle Lara e Victor Valentim (VH)** | Desenvolvimento do site e da interface vetorial 2D com OpenLayers consumindo o GeoJSON canônico; responsividade mobile-first, seletor de pavimentos e acessibilidade universal (WCAG AAA).                              |
| **Motor de Menor Caminho & Design MVP** | JavaScript Puro (Dijkstra)          | **Victor Valentim (VH)**                                      | Apresentou o design do MVP (busca, auto-preenchimento, botão PCD em destaque, mapa e painel lateral com distância/tempo); implementação do Dijkstra determinístico com filtro mandatório de acessibilidade sem escadas. |
| **Articulação Institucional & Gestão**  | GitHub Projects & Processos LTD     | **Hermeson Alessandro & Ítalo Lima**                          | Articulação institucional com a coordenação (Prof. Abraão Henrique), facilitação de rituais ágeis, gestão do quadro Kanban no GitHub Projects e suporte à configuração dos ambientes.                                   |

> _💡 Nota de Alinhamento (27/10/2026): O desenvolvimento das três aplicações (OpenLayers, PostGIS e GeoLibre) ocorre simultaneamente. A equipe opera com autonomia em suas frentes, integrando-se pelo contrato canônico de dados GeoJSON gerado pela Engenharia de Dados._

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

## 4. Critérios de Qualidade: Trava Formal de Codificação, DoR e DoD

### 🛑 Trava Formal de Codificação (Quality Gate Mandatório — 27/10/2026)

Conforme acordo unânime de 27/10/2026, **a fase de codificação está formalmente bloqueada** para toda a equipe até que os seguintes três pilares estejam homologados:

1. **Documentação Finalizada:** Documentos estruturantes ([`README.md`](../README.md), [`ROADMAP.md`](../ROADMAP.md), [`CONTRIBUTING.md`](../CONTRIBUTING.md), [`GOVERNANCA.md`](./GOVERNANCA.md) e [`PESQUISA.md`](./pesquisa/PESQUISA.md)) revisados e aprovados.
2. **Backlogs no GitHub Projects:** Tarefas criadas como issues com objetivos claros, atribuídas aos membros e voltadas inicialmente aos estudos técnicos das stacks.
3. **Ambientes Validados:** Validação individual da instalação e execução do ambiente de desenvolvimento (Docker Desktop + WSL2 ou Bun nativo) no computador de cada integrante.

---

### Definition of Ready (DoR) — Pronto para Iniciar (`Doing`)

- [ ] Trava Formal de Codificação liberada para a respectiva frente.
- [ ] A issue possui descrição clara do que deve ser feito e contextualização no campus.
- [ ] Os critérios de aceitação específicos estão descritos.
- [ ] A frente técnica (`PostGIS`, `GeoLibre` ou `OpenLayers`) e a label da sprint estão atribuídas.
- [ ] O nome da branch de trabalho segue o padrão semântico definido em [`CONTRIBUTING.md`](../CONTRIBUTING.md).

### Definition of Done (DoD) — Pronto para Concluir (`Done`)

- [ ] O código cumpre todos os critérios de aceitação da issue.
- [ ] Passou na verificação de qualidade automatizada (`bun run check`: Prettier, ESLint e testes verdes em ~18ms).
- [ ] A renderização cartográfica ou cálculo consome estritamente o contrato canônico GeoJSON homologado pela Engenharia de Dados.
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

| Risco Mapeado                                                  | Impacto | Estratégia de Mitigação                                                                                                                                             |
| :------------------------------------------------------------- | :-----: | :------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Instabilidade de Conexão no Campus ("Internet de Padaria")** |  Alto   | Arquitetura ultraleve (<50 KB), Vanilla JS puro sem frameworks pesados e suporte a modo de rotas em texto de emergência.                                            |
| **Placa de QR Code Danificada ou Ilegível**                    |  Médio  | Seletor manual na interface permitindo que o aluno selecione seu ponto de partida caso a leitura da câmera falhe.                                                   |
| **Desnível Técnico entre Integrantes**                         |  Médio  | Sessões de pair programming, mentoria do Tech Lead e esteira pedagógica de 5 etapas (Estudar, Testar, Explicar, Registrar, Aplicar).                                |
| **Desvio de Escopo por Tecnologias Externas**                  |  Médio  | Foco estrito na entrega web do PDF do LTD exigida pela banca avaliadora; modelagem 3D ou apps nativos postergados para V2/V3.                                       |
| **Sobrecarga do Time com Banco de Dados Local**                |  Médio  | Adoção do Cenário B: PostgreSQL + PostGIS restrito ao Tech Lead para exportação de GeoJSON leve estático, dispensando instalação de banco nas máquinas dos colegas. |

---

## 7. Navegação e Documentação Complementar

- 🗺️ **Linha do Tempo & Milestones:** Consulte [`ROADMAP.md`](../ROADMAP.md) para o cronograma das fases 0 a 5 e o catálogo dos 5 GitHub Milestones.
- 🛠️ **Guia de Execução & Docker:** Consulte [`CONTRIBUTING.md`](../CONTRIBUTING.md) para subir o ambiente em 1 comando com Docker ou Bun nativo e fluxo de commits.
- 📐 **Fundamentação Matemática:** Consulte [`docs/pesquisa/PESQUISA.md`](./pesquisa/PESQUISA.md) para a modelagem formal do grafo $G=(V, E, w)$ e análise de complexidade do Dijkstra.
- 📚 **Cartilha Histórica do LTD:** O documento [`docs/pesquisa/LTD_Sprint_1_Estudos_Guiados.pdf`](./pesquisa/LTD_Sprint_1_Estudos_Guiados.pdf) foi superado e tornado obsoleto pela reestruturação técnica e nova stack homologadas em 27/10/2026.

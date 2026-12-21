# LOGS — Registro Contínuo de Progresso

## [2026-10-08] — Definição Arquitetural, Pré-Sprint e Alinhamento da Trilha 04

### Contexto
Início da condução do projeto de Tour Virtual pelo Campus dentro do Laboratório de Transformação Digital (LTD) da Estácio Ceará. Análise da documentação oficial da Sprint 1 e definição do papel de liderança técnica.

### Decisões Tomadas
1. **Enquadramento Estratégico (Pré-Sprint / Sprint 0):** As ações de pesquisa de campo e formulário de feedbacks já delegadas à equipe foram mantidas e formalizadas como fonte primária de requisitos de negócio e dados reais para modelagem dos nós e arestas do campus.
2. **Aderência Obrigatória à Sprint 1:** Alinhamento estrito com os critérios pedagógicos da Trilha 04 do PDF do LTD (páginas 10 e 11), garantindo que a equipe produza o mini experimento funcional de menor caminho com Algoritmo de Dijkstra e parâmetros de URL.
3. **Identidade Visual Oficial:** Fixação da identidade visual do LTD Estácio Parangaba (cores `--azul`: `#063b55` e `--verde`: `#39bfa3`), extraída diretamente do portal institucional do laboratório.
4. **Governança de Documentação:** Criação de `WORKSPACE.md`, `ROADMAP.md` e `LOGS.md` para garantir continuidade entre sessões e comunicação clara com a equipe.

### Próximos Passos
* Apresentar o enquadramento de liderança e a divisão das 4 frentes de trabalho para a equipe.
* Construir a estrutura do `README.md` (conforme exigido na página 16 do PDF do LTD).
* Disponibilizar o código do mini experimento funcional da Sprint 1 (HTML, CSS e JavaScript com Dijkstra).

---

## [2026-10-08] — Formalização do Relatório Técnico de Pesquisa e Modelagem Conceitual

### Contexto
Consolidação dos dados de campo e formulário de levantamento de requisitos em um documento de pesquisa técnica institucional, impessoal e rigorosamente aderente à Trilha 04 do PDF do LTD.

### Entregas Realizadas
1. **PESQUISA.md:** Documento formal em Markdown contendo contextualização de wayfinding, metodologia em 3 fases, diagnóstico dos dados de pesquisa, modelagem matemática do grafo $G = (V, E, w)$ e subgrafo acessível PCD, além do alinhamento diário da Sprint 1.
2. **relatorio_pesquisa_tour_ltd.html:** Artigo/relatório técnico interativo com padrão visual oficial do LTD Estácio, comutador Dark/Light com alta ergonomia de leitura (WCAG AAA), sem menções individuais ou falas em primeira pessoa.
3. **apresentacao_equipe_tour_ltd.html:** Modelo dinâmico e engajador para alinhamento interno com a equipe, contendo cards interativos, visão da Pré-Sprint, vertentes além do PDF, esteira sem peso extra (estudo + construção), simulador prático e checklist interativo.

### Próximos Passos
* Implementar os arquivos de código-fonte do mini experimento na pasta `src/` (`index.html`, `styles.css`, `app.js` e dados do grafo).

---

## [2026-10-08] — Refinamento Visual, Cadência Terça/Sábado e Topologia Real de Parangaba

### Contexto
Alinhamento refinado da postura de liderança técnica colaborativa para a equipe de 4 membros, incorporação da cadência semanal oficial (Terça ➔ Sábado), eliminação de quebras de layout na barra de navegação e integração da topologia real do campus Parangaba.

### Decisões e Entregas Realizadas
1. **Visualização Impecável (Header/Navbar):** Aplicação de `white-space: nowrap !important;` e barra de status operacional luminosa (🟢 Pré-Sprint Ativa ➔ 🟡 Sprint 1 A Iniciar na Terça ➔ 🔵 V2).
2. **Postura de Liderança Colaborativa (Mentor Parceiro):** Reescrita de `apresentacao_equipe_tour_ltd.html` destacando que ninguém sabe mais que ninguém, que o código sem regra de negócio é retrabalho e valorizando a ideia do formulário proposta por um integrante e aprovada pelo grupo.
3. **Cadência Semanal Oficial (Terça ➔ Sábado):**
   * **Terça-feira:** Reunião de decisão e planejamento da semana (largada oficial da Sprint 1 na próxima terça).
   * **Sábado:** Reunião de alinhamento com relatório geral da semana.
4. **Topografia Real de Parangaba Integrada:** Simulação atualizada com 3 andares (rampas e escadas comuns), cantina, corredor separado no 1º andar e elevador exclusivo na área isolada do 3º andar, com alerta inteligente de acessibilidade.
5. **Apresentação Dia 7:** Confirmação de que todos os 4 integrantes falarão na banca de 5 minutos, conforme o PDF do LTD.
6. **Evolução V2 Pós-MVP:** As vertentes além do PDF (PCD, linguagem humana, contraste no sol e PWA leve) consolidadas como prioridades coletivas para a versão 2, após aprovação do MVP funcional da Sprint 1.

---

## [2026-10-08] — Remoção da Seção de Demonstração do Simulador na Apresentação da Equipe

### Contexto
Ajuste fino no arquivo `apresentacao_equipe_tour_ltd.html` para remover a seção de demonstração prática ao vivo do simulador, mantendo o foco estritamente no alinhamento estratégico, na visão de produto e nos acordos de trabalho da equipe.

### Ações Executadas
1. **Remoção da Seção `#simulador`:** Exclusão da marcação HTML do simulador interativo.
2. **Atualização da Navegação:** Remoção do link e inclusão de âncora para o Checklist da Equipe.
3. **Limpeza de Estilos e Scripts:** Remoção do CSS e funções específicas do simulador.

---

## [2026-10-10] — Conclusão da Pré-Sprint, Reunião de Equipe, Decisões de Arquitetura e Organização de Documentos

### Contexto
Realização da reunião semanal de fechamento da Pré-Sprint com a presença de toda a equipe (Paulo Henrique, Yuri Andrade, Victor Valentim, Isabelle Lara e Ítalo Lima representando a gestão LTD). Recepção da transcrição do encontro (`Mapa Web de Orientação do Campus Transcript.txt`), consolidação das decisões tomadas e reorganização de toda a documentação do projeto em pastas estruturadas.

### Decisões Tomadas
1. **Conclusão Formal da Pré-Sprint:** A semana de levantamento de dados, formulário de calouros e mapeamento topológico foi encerrada com êxito. A largada oficial da Sprint 1 (estudos guiados e mini experimento) foi fixada para terça-feira (13/10/2026).
2. **Mapeamento Topológico de Campo:** Yuri apresentou o levantamento de pontos do campus Parangaba gerado via Google Earth (blocos H, F, E, D, C, coordenações, praça, biblioteca e auditório).
3. **Diagnóstico dos Requisitos do Formulário:** Victor apresentou os primeiros dados coletados, confirmando a alta desorientação dos alunos, em especial no setor dos Laboratórios.
4. **Tratamento de Restrições de Rede:** Isabelle e Paulo diagnosticaram a instabilidade severa da internet do campus ("internet de padaria" e pontos cegos em laboratórios). Aprovada a decisão arquitetural de manter a aplicação ultraleve (Vanilla HTML/CSS/JS, sem frameworks pesados, rotas em modo texto/SVG e suporte offline via PWA).
5. **Descarte Técnico de GPS Indoor:** Ratificado o descarte de GPS para navegação interna devido a margem de erro (30 a 50m) e atenuação por paredes de alvenaria. Confirmada a ancoragem por QR Codes físicos em pontos estratégicos (injetando `?polo=...&origem=...`).
6. **Definição de Escopo Visual (V1 vs. V2):** V1 focará em visualização 2D leve (planta/vetor SVG com seletor de andares: Térreo, 1º e 2º pavimentos) e alta acessibilidade (WCAG AAA). A renderização 3D foi postergada para V2/V3 devido a custo de carregamento e dependência de modelagem externa.
7. **Metodologia de Gestão no GitHub:** Adoção oficial do **GitHub Projects** no repositório da organização [`LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus`](https://github.com/LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus), com colunas *Backlog*, *Ready*, *In Progress*, *Done*, branches secundárias e Pull Requests.
8. **Cadência Semanal Oficial:**
   * **Terça-feira (~11h, pós-reunião LTD):** Reunião de planejamento (< 30 min) para definição das issues e distribuição de tarefas da Sprint.
   * **Sábado (16h):** Reunião de alinhamento, revisão de entregas da semana e geração do relatório geral.

### Entregas Realizadas
1. **Organização em Pastas (`docs/`):**
   * `docs/apresentacoes/`: `apresentacao_equipe_tour_ltd.html`, `planejamento_tour_ltd.html`, `relatorio_pesquisa_tour_ltd.html`.
   * `docs/pesquisa/`: `PESQUISA.md`, `LTD_Sprint_1_Estudos_Guiados.pdf`.
   * `docs/reunioes/`: `ATA_REUNIAO_2026-10-10.md` (ata oficial estruturada) e `Mapa Web de Orientação do Campus Transcript.txt`.
2. **Atualização do `README.md` & `ROADMAP.md`:** Incorporação da nominata oficial da equipe, arquitetura offline-first e encerramento da Pré-Sprint.
3. **Repasse ao Repositório Oficial:** Atualização de `README.md`, `ROADMAP.md` e cópia estruturada de `docs/` dentro de `Projeto-Tour-Virtual-pelo-Campus/`.
4. **Sincronização de Governança:** Atualização de `WORKSPACE.md` com novo mapa True North e perfil dos integrantes.

### Próximos Passos
* Membros da equipe compartilharem no Discord suas afinidades técnicas para distribuição equilibrada das tarefas.
* Ítalo verificar a viabilidade da apresentação do projeto do Fábio (React Native).
* Realizar a reunião de largada da Sprint 1 na terça-feira (13/10/2026) com o backlog inicial no GitHub Projects.

---

## [2026-10-10] — Formalização do Plano de Ação Executivo (Paleta LTD & Sem Firulas)

### Contexto
Elaboração de documento formal, direto e executivo para orientar a equipe e apresentar à gestão do LTD e coordenação de polo. O documento foi estruturado sem floreios cosméticos, com tipografia legível (sem textos minúsculos), alto contraste e aderência integral à paleta do LTD Estácio Parangaba.

### Entregas Realizadas
1. **`docs/plano_de_acao_tour_ltd.html`:** Documento autônomo e objetivo contendo:
   * Diagnóstico do problema e justificativas das decisões técnicas (web pura, descarte de GPS, ancoragem QR Code, 2D leve e modo texto).
   * Matriz de atribuições por membro (Paulo Henrique, Yuri Andrade, Victor Valentim, Isabelle Lara e Ítalo Lima).
   * Cronograma de Sprints (Fases 0 a 5) com detalhamento diário da Sprint 1.
   * Matriz de gestão de riscos com causas raízes e planos de mitigação práticos.
   * Rituais de governança e critérios formais de conclusão (Definition of Done - DoD).
2. **Sincronização:** Cópia idêntica mantida em `Projeto-Tour-Virtual-pelo-Campus/docs/plano_de_acao_tour_ltd.html` e referenciada no `WORKSPACE.md`.

---

## [2026-10-10] — Documentação Técnica Específica da Transcrição da Reunião de Equipe

### Contexto
Atendimento à demanda de geração de documentação analítica dedicada exclusivamente ao conteúdo registrado na transcrição da reunião de 10/10/2026 (`Mapa Web de Orientação do Campus Transcript.txt`), com foco nas deliberações de engenharia, falas dos integrantes e decisões aprovadas.

### Entregas Realizadas
1. **`docs/reunioes/relatorio_reuniao_transcricao_10_10.html`:** Documento executivo em HTML com paleta oficial LTD (`#063b55`, `#39bfa3`), tipografia nítida (sem fontes pequenas) e sem floreios cosméticos, estruturado em 4 grandes seções (Participantes, Relato Pormenorizado dos Eixos, Tabela de Decisões Homologadas e Plano Imediato).
2. **`docs/reunioes/DOCUMENTACAO_TRANSCRICAO_2026-10-10.md`:** Documento técnico em Markdown com registro detalhado e fidedigno de cada um dos 8 eixos temáticos debatidos.
3. **Sincronização com o Repositório Oficial:** Ambos os documentos foram copiados para `Projeto-Tour-Virtual-pelo-Campus/docs/reunioes/`.

---

## [2026-10-11] — Configuração do Primeiro Envio, Higienização do Repositório e Infraestrutura de Governança GitHub

### Contexto
Estruturação profissional do primeiro envio da base ao GitHub no repositório oficial (`Projeto-Tour-Virtual-pelo-Campus`). Atendimento à solicitação de remoção total da prévia de código/linguagem existente em `src/` (preservando o diretório higienizado com `.gitkeep` para construção passo a passo da equipe durante a Sprint 1), e implementação completa da esteira de qualidade inspirada no modelo de mercado (ESLint, Prettier, Husky, Commitlint, GitHub Actions CI, Issue Templates, PR Template, CODEOWNERS e CONTRIBUTING.md) e no documento oficial do LTD (`LTD_Sprint_1_Estudos_Guiados.pdf`).

### Decisões e Entregas Realizadas
1. **Remoção e Backup da Prévia de Linguagem:**
   * Código prévio de `src/` (`app.js`, `dijkstra.js`, `index.html`, `styles.css` e dados) transferido para pasta de referência de estudo externa (`docs/referencia_estudo/experimento_previo/`).
   * Pasta `src/` do repositório oficial higienizada e mantida com `.gitkeep` pronta para os exercícios guiados da equipe.
2. **Infraestrutura de Linters e Formatação:**
   * `.eslintrc.json` e `eslint.config.js` configurados com regras estritas de boas práticas para ES6+ e web browser.
   * `.prettierrc`, `.prettierignore` e `.eslintignore` criados para garantir consistência visual em todo o repositório.
3. **Padrão Semântico de Commits & Git Hooks (Bunx):**
   * `commitlint.config.js` configurado com extensão `@commitlint/config-conventional`.
   * Pasta `.husky/` com hook `pre-commit` disparando `bunx lint-staged` e hook `commit-msg` disparando `bunx commitlint`.
4. **Governança no GitHub & CI com Bun (`.github/`):**
   * `.github/workflows/ci.yml`: Pipeline de CI automático utilizando ação oficial `oven-sh/setup-bun@v2`, executando `bun install --frozen-lockfile`, `bun run format:check`, `bun run lint` e `bun test`.
   * `.github/ISSUE_TEMPLATE/`: Formulários estruturados para Bug Report (`bug_report.yml`), Feature Request (`feature_request.yml`) e Tarefas da Sprint 1 (`sprint_task.yml`).
   * `.github/pull_request_template.md`: Checklist obrigatório de qualidade, validação visual e vínculo com issues.
   * `.github/CODEOWNERS`: Mapeamento formal de revisões com Tech Lead (@paulohrodrigues) e membros da equipe.
5. **Adoção Oficial do Bun:**
   * Migração total de tooling e runtime de `npm` para `Bun` (`v1.4.2`).
   * Remoção de `package-lock.json` e substituição determinística pelo `bun.lock`.
   * Scripts em `package.json` e comandos em `CONTRIBUTING.md` e `README.md` reescritos para o ecossistema Bun.
6. **Guias e Documentações Estruturadas:**
   * `CONTRIBUTING.md`: Guia completo de configuração local com Bun, padrão de branches (`feat/`, `fix/`, `docs/`, `chore/`), Conventional Commits e fluxo do Kanban.
   * `README.md`: Reestruturado estritamente segundo o template obrigatório da pág. 16 do PDF do LTD, contendo as respostas conceituais às perguntas 25 a 32 e o ritmo dos 7 dias da Trilha 04.
   * `docs/PLANO_ENVIO_KANBAN.md`: Documentação consolidada do modelo Kanban no GitHub Projects, DoR, DoD, labels e controle de envio sem conflitos.
7. **Validação de Qualidade no Bun:**
   * `bun run lint` ➔ 🟢 PASS (0 erros)
   * `bun run format:check` ➔ 🟢 PASS (100% formatado)
   * `bun test` ➔ 🟢 PASS
   * `bunx commitlint` ➔ 🟢 PASS em commits convencionais e rejeição comprovada em mensagens fora do padrão.

8. **Refinamento de Sobriedade no PR & Comando Único:**
   * Substituição do template de PR por mini-descrição guia fluida (`pull_request_template.md`), eliminando a sobrecarga de checkboxes manuais em prol de um texto contínuo objetivo.
   * Criação do comando unificado `bun run check` (formatação + lint + testes) e `bun run check:fix` no `package.json`, reduzindo a fricção cognitiva para o time.

### Próximos Passos
* Executar o Quality Gate (`/gate`) antes da realização dos commits atômicos locais.
* Apresentar o plano de envio remodelado em Bun para aprovação do Tech Lead.

---

## [2026-10-12] — Auditoria de Sobriedade, Ambiente Docker 1-Comando, Desburocratização de Templates e Kanban MoSCoW

### Contexto
Sessão aprofundada de refinamento e consolidação técnica com foco em eliminar atritos para a equipe de 4 membros (Paulo Henrique, Victor Valentim, Isabelle Lara, Yuri Andrade), preparando a base de código e os rituais de trabalho para a largada da Sprint 1 na terça-feira.

### Decisões Tomadas e Entregas Realizadas
1. **Auditoria Crítica de Sobriedade e Dívidas Técnicas:**
   - Execução de auditoria técnica implacável que identificou e saneou inconsistências de tooling e documentação.
   - Remoção de `.eslintignore` (eliminando warning depreciativo do ESLint 9 Flat Config).
   - Migração completa de `package.json` para `"type": "module"` (ESM), `eslint.config.js` com `export default [...]`, e isolamento do Commitlint em `commitlint.config.cjs`.
2. **Ambiente Reprodutível em 1 Comando via Docker Compose:**
   - Criação de `Dockerfile` baseado em `oven/bun:1-alpine` (~100 MB).
   - Criação de `docker-compose.yml` mapeando porta 3000 e volumes locais para hot-reload automático.
   - Implementação de `server.js` nativo zero-dependência (`Bun.serve`) com página institucional de boas-vindas caso os arquivos de `src/` ainda estejam em desenvolvimento.
   - Adição do script `"dev": "bun --watch server.js"` no `package.json`.
   - Onboarding simplificado para o time: `docker compose up`.
3. **Desburocratização de Issue Templates no GitHub:**
   - Remoção dos templates burocráticos e redundantes `bug_report.yml` e `feature_request.yml`.
   - Substituição do `sprint_task.yml` (engessado nos 7 dias da Sprint 1) pelo template universal [`.github/ISSUE_TEMPLATE/task.yml`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/Projeto-Tour-Virtual-pelo-Campus/.github/ISSUE_TEMPLATE/task.yml), com diretriz pedagógica no topo e seleção de 7 frentes cotidianas de desenvolvimento (`Frontend`, `Backend`, `Algoritmos & Lógica`, `Mapeamento & Dados`, `DevOps & Infra`, `Documentação & Estudo`, `Bug / Correção`).
4. **Estratégia de Branches Trunk-Based Ágil:**
   - Avaliação arquitetural entre GitFlow (`develop`) vs Trunk-Based (`feature -> main`).
   - Decisão homologada: adoção de Trunk-Based Ágil (`feature -> main`) com proteção de CI obrigatório (15ms).
   - Limpeza do gatilho `develop` no workflow [`.github/workflows/ci.yml`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/Projeto-Tour-Virtual-pelo-Campus/.github/workflows/ci.yml).
5. **Remodelação do Guia de Contribuição ([`CONTRIBUTING.md`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/Projeto-Tour-Virtual-pelo-Campus/CONTRIBUTING.md)):**
   - Incorporação das duas opções de execução: **Opção A (Docker - 1 comando)** e **Opção B (Bun nativo)**.
   - Atualização da seção de Pull Request alinhada com o modelo contínuo (Resumo, Evidências e Vínculo Kanban).
6. **Arquitetura Multi-Views e Priorização MoSCoW no GitHub Projects:**
   - Estruturação do modelo em 4 visões especializadas:
     - `📋 Backlog Geral`: Esteira MoSCoW Híbrida Didática (`📥 Backlog (Inbox)`, `🔴 Must Have (Essencial)`, `🟡 Should Have (Importante)`, `🟢 Could Have (Desejável)`, `⚪ Won't Have (Fora de Escopo)`).
     - `🏃 Sprint 1 — Fundação & Grafos`: Colunas operacionais (`Sprint Backlog`, `To Do`, `Doing`, `In Review`, `Done`), congelada como `[Encerrada]` ao final do ciclo.
     - `👤 Minhas Demandas`: Filtro dinâmico nativo `assignee:@me -status:Done` (visão personalizada automática para cada aluno).
     - `👥 Visão por Frentes`: Agrupamento por área para condução das Dailies e alinhamentos de Tech Lead.
   - Atualização completa de [`docs/PLANO_ENVIO_KANBAN.md`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/Projeto-Tour-Virtual-pelo-Campus/docs/PLANO_ENVIO_KANBAN.md).
7. **Criação do Dossiê Didático Externo para o Tech Lead:**
   - Elaboração de [`docs/DOSSIE_DECISOES_E_GOVERNANCA_LTD.md`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/DOSSIE_DECISOES_E_GOVERNANCA_LTD.md) contendo toda a base teórica, justificativas executivas, diagramas e roteiros prontos de fala para o Tech Lead conduzir as aulas e mentorias com a equipe.

---

## [2026-10-12] — Arquitetura Modular (Monorepo Limpo), Neutralidade de Papéis, Milestones do LTD e Quality Gate

### Contexto
Refinamento da arquitetura do repositório para o padrão de monorepo modular desacoplado (`apps/web`, `packages/core`, `packages/data`), garantia de neutralidade de papéis até a reunião de alinhamento coletivo da equipe e preparação formal dos Milestones no GitHub Projects alinhados ao PDF do LTD.

### Decisões Tomadas e Entregas Realizadas
1. **Estrutura Modular Monorepo Desacoplada & Zero Código Prematuro:**
   - Remoção de código monolítico prematuro (`src/`).
   - Criação da malha modular:
     - `apps/web/`: Aplicação Web leve (HTML5/CSS3/DOM) isolada.
     - `packages/core/`: Motor algorítmico independente (Dijkstra puro, cálculo de menor caminho e query params).
     - `packages/data/`: Matriz topológica e catálogo de dados de campo (nós, arestas, acessibilidade de Parangaba).
   - Manutenção estrita de **zero arquivos de código prévio** dentro de `apps/` e `packages/` (apenas `.gitkeep` sem nomes), assegurando que o desenvolvimento seja realizado e defendido coletivamente pelos integrantes ao longo dos 7 dias da Sprint 1.
2. **Neutralidade de Papéis até a Reunião de Terça-feira:**
   - Desvinculação de nomes próprios das pastas e arquivos de configuração.
   - Atualização de `README.md`, `PLANO_DE_ACAO.md` e `PLANO_ENVIO_KANBAN.md` para descrever frentes técnicas/interfaces, registrando que a atribuição nominal de liderança por módulo será formalizada na reunião de terça-feira.
3. **Fluxo de Pesquisa & Visualização no README.md:**
   - Inclusão de fluxograma visual em ASCII mapeando o ciclo de pesquisa, deliberações e tomadas de decisão.
   - Índice detalhado de documentação interna com links diretos e eixos temáticos.
   - Seção de arquitetura monorepo explicando a motivação técnica e a diretriz pedagógica do LTD.
4. **Catálogo Oficial de GitHub Milestones:**
   - Formalização dos 5 Milestones no `ROADMAP.md` e `PLANO_ENVIO_KANBAN.md`, diretamente referenciados no PDF da Trilha 04 do LTD:
     - Milestone 1: Sprint 1 — Estudos Guiados & Algoritmo de Menor Caminho (17/10/2026).
     - Milestone 2: Sprint 2 — Prototipação & Planta Vetorial 2D (24/10/2026).
     - Milestone 3: Sprint 3 — Wayfinding Vertical & Expansão de Polos (31/10/2026).
     - Milestone 4: Sprint 4 — PWA Offline-First & Infraestrutura Física (07/11/2026).
     - Milestone 5: Sprint 5 — Testes Reais em Campo & Banca Final LTD (14/11/2026).
5. **Quality Gate (/gate):**
   - Execução e aprovação com status 🟢 PASS em todos os eixos (Prettier, ESLint Flat Config, testes nativos Bun em 19ms, varredura de segurança de segredos e conformidade de commits).

---

## [2026-10-12] — Consolidação e Desduplicação de Documentação & README Progressivo

### Contexto
Saneamento profundo de documentação no repositório `Projeto-Tour-Virtual-pelo-Campus` para eliminar redundâncias, centralizar fontes de verdade e tornar o `README.md` um documento progressivo e conectado com sumário navegável.

### Decisões Tomadas e Entregas Realizadas
1. **Remoção de Documentação Confidencial de Reuniões:**
   - Remoção completa de `docs/reunioes/` do repositório dos alunos. Todo o histórico de atas e transcrições permanece restrito à pasta externa de liderança do Tech Lead (`tuor-estacio-ltd/docs/reunioes`).
2. **Desduplicação e Unificação da Governança:**
   - Fusão dos documentos redundantes `docs/PLANO_DE_ACAO.md` e `docs/PLANO_ENVIO_KANBAN.md` em um único arquivo canônico e elegante: [`docs/GOVERNANCA.md`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/Projeto-Tour-Virtual-pelo-Campus/docs/GOVERNANCA.md).
   - Eliminação de mais de 770 linhas de duplicações (cronogramas repetidos, DoDs repetidos e listas de arquivos clonadas).
   - A pasta `docs/` passa a conter estritamente 3 arquivos:
     - `docs/GOVERNANCA.md`: Governança ágil, frentes modulares, rituais, GitHub Projects MoSCoW, DoR/DoD e matriz de riscos.
     - `docs/pesquisa/PESQUISA.md`: Modelagem matemática do grafo $G=(V, E, w)$ e análise do Dijkstra.
     - `docs/pesquisa/LTD_Sprint_1_Estudos_Guiados.pdf`: Cartilha oficial do LTD.
3. **README.md Progressivo com Sumário Navegável:**
   - Remoção do prefixo restritivo `# Sprint 1 — Estudos Guiados` no topo, adotando o título oficial `# Tour Virtual pelo Campus`.
   - Adição de Sumário navegável com 8 seções interligadas por âncoras.
   - Construção de narrativa progressiva: do problema real no campus à arquitetura modular monorepo, instruções de execução (Docker e Bun), frentes da equipe, 8 perguntas do LTD e mapa de documentação.
4. **Sincronização com o GitHub:**
   - Commit semântico: `docs(structure): streamline documentation and add table of contents`.
   - Push executado para `origin/main` no GitHub (`https://github.com/LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus.git`).

### Status Atual
* Branch `main` remota e local 100% sincronizadas.
* Árvore de documentação limpa, não-redundante e modular.

---

## [2026-10-19] — Diagnóstico de Reunião, Diretrizes de Governança e Capacitação Coletiva

> **PALAVRA-CHAVE DE RETOMADA:** `CHECKPOINT-LTD-ESTACIOGO`

### Contexto
Análise analítica e estrutural da transcrição da reunião de alinhamento da equipe (`docs/reunioes/Revisão do Aplicativo e Planejamento do_ Transcript.txt`), realizada após o avanço do protótipo móvel (`EstacioGo`), visando posicionar a liderança técnica, proteger a harmonia da equipe e institucionalizar as decisões de engenharia perante o Laboratório de Transformação Digital (LTD).

### Decisões Tomadas e Entregas Realizadas
1. **Elaboração do Relatório Executivo Oficial (`docs/relatorio_diretrizes_alinhamento_ltd.html`):**
   - Documento clean com a paleta oficial LTD (azul escuro `#063b55` e verde turquesa `#39bfa3`), tipografia WCAG AAA (`Space Grotesk` e `Inter`) e layout responsivo.
   - Linguagem 100% impessoal e institucional (sem citação de nomes próprios), tratando o avanço e o nivelamento como compromisso coletivo.
2. **Abandono Definitivo do GPS Indoor & Adoção de QR Codes Ancorados:**
   - Formalização técnica em destaque de alerta: descarte categórico do GPS para navegação interna devido a atenuação de barreiras físicas (lajes/concreto), imprecisão de 30-50m e drenagem de bateria.
   - Homologação mandatória da ancoragem estática por QR Codes físicos em pilares de decisão, garantindo precisão cartesiana absoluta, latência zero e operação offline resiliente.
3. **Plano de Estudos Contínuos & Nivelamento Coletivo:**
   - Estruturação de 4 oficinas práticas sem citar déficits individuais, com foco em colocar todos os membros no mesmo patamar de proficiência técnica:
     - Módulo 1: *Git & Versionamento Colaborativo Profissional* (45 min) — **Horário a decidir**.
     - Módulo 2: *Uso Estratégico & Ético de IA no Desenvolvimento* (45 min) — **Horário a decidir**.
     - Módulo 3: *Ritos Ágeis & Comunicação Assíncrona no LTD* (30 min) — **Horário a decidir**.
     - Módulo 4: *Arquitetura Mobile, Expo e SVG no React Native* (60 min) — **Horário a decidir**.
4. **Catálogo de Modelos Organizacionais Profissionais para Deliberação:**
   - Apresentação de opções para leitura e veredito democrático da equipe no Discord:
     - *Branches:* Trunk-Based Development Ágil (Recomendado) vs GitFlow com `develop`.
     - *Operação:* Frentes Especializadas Concorrentes vs Rotação Modular por Sprints.
     - *Decisão Técnica:* Processo de RFCs Leves (Request for Comments) para alterações estruturais.
5. **Diretriz de Saneamento da Planta Baixa:**
   - Definição do SVG 2D como padrão primário oficial e congelamento de novas telas até que os corredores artificiais sejam eliminados em conformidade com a planta física do campus.

### Próximos Passos de Retomada
* Coletar o veredito da equipe sobre os modelos organizacionais e horários dos módulos de estudo.
* Conduzir o Módulo 1 (Git prático) e assegurar que todos os membros tenham acessos e ambiente de desenvolvimento configurados.

---

## [2026-10-20] — Dossiê Executivo de Alinhamento e Governança para o Fábio Macieira

**Foco:** Criação de documentação exclusiva e profissional para o Fábio Macieira (arquiteto do *Estácio Go*), apresentando os modelos de ação, posicionamento de equipe, descarte de vertentes de risco (GPS) e checklist de pendências.

### 1. Entregáveis Produzidos:
* **Interface Web Executiva (`docs/dossie_alinhamento_fabio_ltd.html`):**
  * Construída com a identidade visual exata do portal do LTD Edital (`#0459cb`, `#033a8e`, `#20c6cc`, `#11314d`, `#f3f8fc`).
  * Tipografia em `Space Grotesk` e `Manrope`.
  * Grid de métricas do projeto (~75% pronto, 54/54 testes Jest aprovados, 3 pavimentos em SVG, 0 dependência de GPS).
  * Quadro comparativo de escopo (O Que Prossegue vs. O Que Não Prossegue).
  * Seção técnica de alerta sobre o descarte do GPS e adoção de QR Code físico.
  * Matriz RACI operacional de frentes (Fábio, Paulo, Yuri, Isabelle, Victor).
  * Checklist interativo de pendências para o Fábio com persistência em `localStorage`.
* **Documentação em Markdown Oficial (`docs/DOSSIE_ALINHAMENTO_FABIO_ESTACIOGO.md`):**
  * Versão integral em Markdown no repositório para leitura imediata em VS Code e GitHub.

### 2. Principais Deliberações Documentadas para o Fábio:
* Reconhecimento formal da qualidade técnica e do salto de produtividade entregue pelo Fábio.
* Descarte categórico do GPS indoor e tracking de movimentação em tempo real (devido a atenuação por lajes e erro de 30-50m).
* Adoção de QR Codes físicos em pilares como âncora de origem determinística.
* Desbloqueio da tela inicial pública para calouros (login apenas para administração).
* Governança Trunk-Based com proteção da branch `main` e semântica de branches.
* Checklist de pendências: liberação de convites no GitHub, proteção da `main`, handoff de 20 min de coordenadas e fechamento de issues de GPS.

### 3. Refinamento de UI e Comunicação Executiva:
* **Modo Dark Nativo (Alternador no Topo):** Implementado botão interativo de alternância Claro/Escuro com persistência em `localStorage` e paleta Obsidian Tech LTD.
* **Calibração de Alto Contraste (WCAG AAA):** Ajuste em todas as superfícies, tipografias e bordas para garantir legibilidade impecável sob qualquer condição de luz.
* **Ajuste de Luminosidade no Dark Mode:** Removido o azul excessivamente claro no cartão de encerramento (`.approval-card`), substituindo por um degradê azul marinho/navy sóbrio (`#091729` a `#0d2847`), confortável e perfeitamente integrado ao modo escuro.


---

## [2026-10-20] — Realinhamento Definitivo, Entrada de Emerson, Descarte do EstacioGo e Setup de SKILLs Pedagógicas

> **PALAVRA-CHAVE DE RETOMADA:** `REINICIO-LTD-PROJETO-ZERO`

### Contexto
Deliberação oficial e definitiva realizada na reunião do dia 20/10/2026 (`docs/reunioes/Reinício e Modelagem do Projeto Transcript.txt`) entre Paulo Henrique (Tech Lead), Victor Valentim, Ítalo Lima (Gestão LTD) e Emerson (Novo Responsável Técnico), com base no alinhamento presencial do Laboratório com o Professor Coordenador Geral Abraão Henrique.

### Deliberações e Decisões Tomadas:
1. **Descontinuação Definitiva e Exclusão do EstacioGo:**
   - O projeto `EstacioGo` foi descartado da esteira oficial do LTD devido ao excesso de complexidade desnecessária para calouros (cadastro de professores, diâmetro de salas, banco relacional), interface não aprovada pela coordenação, ausência de portas no DWG (rotas perfurando paredes) e curva de aprendizado íngreme em React Native / Three.js para o restante do time.
   - O diretório `EstacioGo` foi excluído do workspace. As pranchas originais em CAD/DWG e plantas baixas foram arquivadas em segurança em `docs/referencia_estudo/plantas_parangaba/`.
2. **Entrada de Emerson como Responsável Técnico:**
   - Emerson assume a interlocução técnica direta e o reporte de entregáveis com o Prof. Abraão Henrique, alinhando gestão e aliviando o Tech Lead de fricções burocráticas para focar na engenharia e mentoria da equipe.
3. **Retorno à Base Oficial do LTD (`Projeto-Tour-Virtual-pelo-Campus`):**
   - Retomada integral da esteira monorepo do zero: Web Pura (HTML5, Vanilla CSS, Vanilla JS ESM), Bun nativo, Docker Compose (`docker compose up`), Algoritmo de Dijkstra determinístico, ancoragem por QR Code e SVG 2D.
   - O repositório foi limpo e sincronizado 100% com o `origin/main` do GitHub oficial.
4. **Consolidação em Apenas 2 SKILLs Estratégicas (`dev` e `exec`):**
   - Criação de uma suíte enxuta em 2 etapas para acelerar o desenvolvimento sem sobrecarregar a equipe:
     - `dev`: Co-piloto de desenvolvimento com perfil de Professor Mentor e Tech Lead. Implementa os padrões YAGNI e KISS, possui leitura mandatória dos arquivos de contexto (`README.md`, `ROADMAP.md`, `CONTRIBUTING.md`, `docs/`), cobre grafos (Dijkstra), SVG 2D, acessibilidade e topologia de forma flexível e didática, recomendando a skill `exec` ao final do fluxo.
     - `exec`: HealthCheck do projeto e auditoria pré-envio. Atua como sub-agente neutro sem viés de contexto para checar o ambiente Git, branches e Kanban, roda a suíte `bun test`, fornece feedback consultivo (não-bloqueante), gera mini-resumo de validação no chat e sugere os comandos exatos de commit e Pull Request.
   - Registradas em `.agents/skills/` (descoberta nativa pelo AntiGravity) e em `Projeto-Tour-Virtual-pelo-Campus/skills/`.
5. **Formalização de Atas e Documentação:**
   - Produção da [`docs/reunioes/ATA_REUNIAO_2026-10-20.md`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/reunioes/ATA_REUNIAO_2026-10-20.md).
   - Atualização do [`WORKSPACE.md`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/WORKSPACE.md).

### Próximos Passos Imediatos:
* Isabelle esboçar o fluxo das telas no Canva/Figma para validação rápida com Emerson e Abraão.
* Victor e Yuri iniciarem o preenchimento dos nós e arestas do Térreo e Bloco F em `packages/data/`.
* Paulo apoiar na conexão do algoritmo Dijkstra com o visualizador SVG em `apps/web/`.

---

## [2026-10-20] — Publicação do Guia Geral do Projeto & Posicionamento Integrado de Equipe

### Contexto
Estruturação e consolidação do documento canônico [`docs/guia_geral_alinhamento_tecnico_ltd.html`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/guia_geral_alinhamento_tecnico_ltd.html) como o manual mestre de referência técnica e operacional para todo o ecossistema do Tour Virtual pelo Campus (LTD / Estácio Parangaba).

### Entregas Realizadas
1. **Guia Geral do Projeto (HTML Autocontido & Interativo):**
   * Título canônico e perene: *Guia Geral do Projeto: Diretrizes Técnicas, Arquitetura & Roteiro de Execução*.
   * Design System LTD com alternador Dark Obsidian / Light WCAG AAA e persistência em `localStorage`.
   * Posicionamento explícito e integrado de todos os papéis da equipe (Prof. Abraão Henrique, Emerson, Paulo Henrique, Yuri Andrade, Isabelle Lara, Victor Valentim e Ítalo Lima).
   * Resolução conceitual definitiva do problema das plantas em CAD sem portas através de *Centerlines* (eixos centrais) e nós de entrada em 90 graus.
   * Documentação da esteira de 2 SKILLs (`dev` e `exec`) e esteira de qualidade com Bun/Docker.
   * Roteiro estratégico de 4 fases (Fase 0 Concluída até Fase 3 de Homologação em Campo).
   * Checklist interativo de tarefas da Sprint 1 com persistência de estado no navegador de cada usuário.

---

## [2026-10-20] — Reformulação Técnica Direta e Despersonalização do Guia Geral

### Contexto
Atendimento à diretriz de tornar o documento canônico [`docs/guia_geral_alinhamento_tecnico_ltd.html`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/guia_geral_alinhamento_tecnico_ltd.html) enxuto, direto e estritamente técnico, eliminando qualquer menção a nomes individuais, hierarquias ou posicionamento de equipe (como coordenação ou lideranças).

### Entregas Realizadas
1. **Despersonalização Integral & Foco em Engenharia:**
   * Remoção total de nomes de integrantes, da tabela de atribuições nominais e de referências a cargos de coordenação ou gestão.
   * As responsabilidades foram modularizadas por camada arquitetural: `apps/web` (Interface/UX), `packages/core` (Motor Algorítmico/Dijkstra) e `packages/data` (Matriz Topológica/JSON).
2. **Design Tokens Oficiais Aplicados:**
   * Adoção rigorosa da paleta Obsidian (`#0c0c0e`, `#141417`, `#18181c`, `#202025`) com acento Carmesim (`#FF2A2A` / `#D41111`) e tipografia `Space Grotesk`, `Inter` e `JetBrains Mono`.
   * Alternador Dark/Light (WCAG AAA) com persistência em `localStorage`.
3. **Estrutura Enxuta e Canônica em 6 Seções:**
   * 01. Fundamentos & Decisões Arquiteturais (QR Code vs GPS, Centerlines de corredores, KISS e YAGNI).
   * 02. Arquitetura Monorepo & Fluxo de Roteamento (desacoplamento em 3 camadas e ciclo de decisão).
   * 03. Esteira de Assistência Técnica (as 2 SKILLs: `dev` para construção e `exec` para auditoria neutra).
   * 04. Governança Git & Ambiente de Execução (Trunk-Based, Conventional Commits, Bun e Docker).
   * 05. Roteiro Incremental de Fases (Fases 0 a 3 alinhadas aos marcos).
   * 06. Checklist Operacional da Sprint 1 (tarefas técnicas com persistência em `localStorage`).
4. **Sincronização:**
   * Atualização do [`WORKSPACE.md`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/WORKSPACE.md) refletindo a natureza canônica e direta do documento.

---

## [2026-10-20] — Reformulação Operacional da Sprint 1 Focada no PDF e Divisão Prática

### Contexto
Alinhamento direto das prioridades do modelo [`docs/guia_geral_alinhamento_tecnico_ltd.html`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/guia_geral_alinhamento_tecnico_ltd.html) para se concentrar exclusivamente na execução e entrega do fluxo planejado da Trilha 04 do LTD.

### Entregas Realizadas
1. **Frentes de Trabalho Práticas & Desacopladas:**
   * **Modelagem Espacial & Interface:** Yuri Andrade & Isabelle Lara responsáveis pela leitura da prancha PL02, centerlines de corredores, preenchimento de `nodes.json` e `edges.json` em `packages/data` e container SVG/telas em `apps/web`.
   * **Engenharia & Core:** Victor Valentim responsável pelo Algoritmo de Dijkstra determinístico com filtro PCD e testes unitários em Bun (`packages/core`), com Paulo Henrique responsável pela infraestrutura (Docker/Bun), leitor de URL (`URLSearchParams`) e integração ponta a ponta.
2. **Ritmo dos 7 Dias da Trilha 04 Integrado:**
   * Tabela diária detalhando as entregas paralelas de cada dupla do Dia 1 (Web Básica) ao Dia 7 (Homologação da Entrega).
3. **8 Perguntas Conceituais Obrigatórias (Pág. 10 do PDF):**
   * Respostas técnicas e diretas incorporadas para as questões 25 a 32 (DOM, QR Code, URLSearchParams, Nós, Arestas, Corredores/Escadas, Menor Caminho e Dijkstra).
4. **Próximos Passos Imediatos & Checklists Concretos:**
   * Checklist operacional interativo separado por dupla, com tarefas técnicas específicas e persistência em `localStorage`.
   * Tabela de comandos de execução (`bun run dev`, `docker compose up`, `bun test`, criação de branches e Conventional Commits).
5. **Atualização da Governança:**
   * Atualização de [`WORKSPACE.md`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/WORKSPACE.md) com a nova definição de escopo do documento.

---

## [2026-10-27] — Guia Visual de Remodelação de Stack, Arquitetura e Banco de Dados Espacial

### Contexto
Definição da nova fase de transição e remodelação da stack do projeto de Tour Virtual pelo Campus. Formalização do papel da Engenharia de Dados & Tech Lead na estruturação da camada de Banco de Dados para armazenamento de valores de espaço, coordenadas e IDs únicos dos locais para moldagem do mapa vetorial.

### Entregas Realizadas
1. **Documento Canônico de Remodelação & Governança:**
   * Criação do arquivo [`docs/guia_remodelacao_stack_e_banco_ltd.html`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/guia_remodelacao_stack_e_banco_ltd.html) no padrão visual oficial do LTD Estácio (Dark / Light WCAG AAA).
   * Sem menções nominais a lideranças externas, formulado de maneira institucional para subsidiar a coordenação técnica na atribuição de demandas.
2. **Fundamentação Visual e Simplificada das Decisões Centrais:**
   * **Bun:** Runtime, gerenciador e test runner ultrarrápido (&lt; 20ms) que dispensa ferramentas pesadas e garante paridade com `bun.lock`.
   * **Docker & Docker Compose:** Containerização padronizada com live-reload na porta 3000 em 1 comando (`docker compose up`).
   * **Skills Pedagógicas:** Co-pilotos de IA (`dev` e `exec`) que bloqueiam alucinações arquiteturais, protegem KISS/YAGNI e nivelam a equipe.
3. **Modelagem da Camada de Banco de Dados Espacial:**
   * Detalhamento das entidades: IDs de salas/pontos de interesse, coordenadas 2D (X, Y) e pavimento (Z), dimensões de espaço e conectividade topológica (pesos e acessibilidade PCD).
   * Schema e exemplo de payload JSON leve para consumo sem latência no mobile.
4. **Mapa de Calor de Modificações no Repositório:**
   * Mapeamento claro do que é alterado (`packages/data/`, `docker-compose.yml`, `package.json`, `packages/core/`, `apps/web/`) e do que permanece 100% intacto (Husky, commitlint, linters e CI/CD).
5. **Matriz Pronta de Atribuição de Tarefas para a Equipe:**
   * Distribuição clara de escopos entre Banco de Dados (Tech Lead), Algoritmo/Dijkstra (Victor), Mapeamento Topológico de Campo (Isabelle & Yuri) e Interface Web.
6. **Sincronização de Governança:**
   * Atualização de [`WORKSPACE.md`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/WORKSPACE.md) com a inclusão da nova documentação e responsabilidade de dados.

---

## [2026-10-30] — Análise do 1° Encontro Semanal, Resolução de Áreas Cinzentas e Guia de Estudos PostGIS

### Contexto
Recepção e análise crítica das anotações da reunião de equipe de 27/10/2026 (`docs/reunioes/Anotações - 1° Encontro - 27_10_2026 - 14H.docx`). Alinhamento estratégico do Tech Lead para clarificar ambiguidades do encontro (identificação do `geolib` via npm, homologação do Cenário B de exportação estática de dados e autonomia do modelo mock de PostGIS).

### Decisões e Entregas Realizadas
1. **Identificação da Ferramenta (`geolib` vs "GeoLibre"):** Esclarecimento de que a referência em ata refere-se ao pacote npm `geolib` para operações matemáticas rápidas em JS (distâncias, nó mais próximo, cálculos de rota), eliminando a hipótese de ferramentas GIS desktop obscuras no frontend.
2. **Homologação do Cenário B (PostGIS Local ➔ Export GeoJSON Offline):** Decisão de manter a aplicação ultraleve e offline-first: o Tech Lead utiliza o PostgreSQL + PostGIS via Docker local como laboratório de engenharia espacial e gera artefatos `GeoJSON` canônicos consumidos diretamente pelo OpenLayers e `geolib`, sem exigir que os outros membros instalem o banco em suas máquinas.
3. **Publicação do Guia Canônico de Estudos:** Criação do documento [`docs/referencia_estudo/GUIA_ESTUDOS_POSTGIS_E_DADOS_ESPACIAIS_LTD.md`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/referencia_estudo/GUIA_ESTUDOS_POSTGIS_E_DADOS_ESPACIAIS_LTD.md) estruturado em 7 módulos progressivos (Docker, DDL de campus indoor, queries espaciais, queries de exportação GeoJSON nativo, integração com OpenLayers/geolib, laboratório hands-on e armadilhas comuns).
4. **Prompt Pedagógico Especial para NotebookLM:** Formalização de prompt socrático de alto nível anexado ao guia de estudos para que o Tech Lead conduza sessões interativas de estudo orientadas à realidade do Polo Parangaba.
5. **Dossiê Executivo em HTML & PDF:** Publicação do [`docs/relatorio_comparativo_transicao_stack_ltd.html`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/relatorio_comparativo_transicao_stack_ltd.html) e do arquivo compilado [`docs/relatorio_comparativo_transicao_stack_ltd.pdf`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/relatorio_comparativo_transicao_stack_ltd.pdf), contendo a análise comparativa de Anterior vs. Depois para os 5 documentos estruturantes do README, a tabela resumo executiva e a matriz de prioridades de atualização.
6. **Implementação Local das Atualizações Documentais:** Aplicação integral do modelo comparativo aprovado em `docs/GOVERNANCA.md` (novas frentes nominais, Quality Gate de trava de código, DoR/DoD com GeoJSON e risco do banco), `CONTRIBUTING.md` (Cenário B, troubleshooting do WSL2 no Windows e novos escopos de commit), `ROADMAP.md` (recalibração dos Milestones com fechamento em Fevereiro/2027), `docs/pesquisa/PESQUISA.md` (formalização OGC `POINT`/`LINESTRING` métricos, `ST_Length` e snapping com `geolib`) e `README.md` (descontinuação do PDF obsoleto). Modificações salvas exclusivamente no ambiente local, sem envio ou commit.






---

## [2026-10-31] — Auditoria Multi-Agente, Quality Gate (/gate), Commits Atômicos e Push

### Contexto
Execução da auditoria aprofundada de conformidade linha a linha através de sub-agente auditor independente em todos os 9 arquivos de documentação do ecossistema, confrontando-os contra a ata homologada em 27/10/2026 (`docs/reunioes/anotacoes_27_10_extraidas.txt`). Resolução da falha silenciosa de quebra de linha CRLF em `GOVERNANCA.md`, aplicação do Quality Gate (`/gate`) nas 7 vertentes e publicação dos commits atômicos (`/commit`) para a branch remota `main`.

### Entregas Realizadas
1. **Auditoria de Linha a Linha & Sub-Agente Auditor:**
   * Diagnóstico cirúrgico de quebras de linha Windows (`CRLF`) que impediam o casamento exato de padrões e causavam duplicidades nas seções de DoD e Matriz de Riscos.
   * Correção nominal sistêmica em todos os 9 arquivos: **Hermeson Alessandro Melo de Sousa** e **Yuri Lima**.
2. **Sincronização Completa dos 9 Documentos:**
   * `Projeto-Tour-Virtual-pelo-Campus/docs/GOVERNANCA.md`: Seção 1 alinhada com as 3 aplicações simultâneas (PostGIS, GeoLibre/geolib e OpenLayers), formalização da Trava de Codificação no DoR/DoD e descontinuação do PDF antigo.
   * `Projeto-Tour-Virtual-pelo-Campus/CONTRIBUTING.md`: Correção do caminho do Cenário B (`apps/web/public/data/`), inclusão de troubleshooting de WSL2 no Windows (`wsl --install` no PowerShell como Admin + reboot) e aviso da trava no Kanban.
   * `Projeto-Tour-Virtual-pelo-Campus/ROADMAP.md`: Atribuição de Yuri Lima no GeoLibre/`geolib` e design do MVP apresentado por Victor Valentim (VH).
   * `Projeto-Tour-Virtual-pelo-Campus/docs/pesquisa/PESQUISA.md`: Encerramento da Pré-Sprint, vigência da Sprint 1 Oficial com Quality Gate, correção de fórmulas LaTeX (`\to`, `\text{ST_Length}`, `\arg\min`) e subseção 7.2 com modelagem GeoLibre.
   * `Projeto-Tour-Virtual-pelo-Campus/README.md`: Equipe nominal alinhada, 3 aplicações simultâneas e guia Docker com WSL2.
   * `ROADMAP.md` (raiz): Espelhamento da Fase 1 e inclusão da tabela de Milestones oficiais M1 a M5.
   * `README.md` (raiz): Equipe nominal, stack unificada e guia Docker/WSL2.
   * `docs/pesquisa/PESQUISA.md` (raiz): Sincronização do status da Sprint 1, LaTeX e GeoLibre.
   * `WORKSPACE.md` (raiz): Correção nominal, arquitetura das 3 aplicações simultâneas e atualização completa da Seção 4 (Stack e Restrições Técnicas).
3. **Execução do Quality Gate (`/gate`):**
   * Avaliação das 7 Vertentes de Engenharia (Lógica, HTTP, Segurança, Banco, Testes, Frontend e Git Atômico): Status **🟢 PASS**.
   * Avaliação de Sobriedade & Anti-Overengineering: Status **🟢 PROPORCIONAL** e Custo Cognitivo **BAIXO**.
   * Suíte automatizada validada com Prettier, ESLint e `bun test` (2/2 passing em 16ms).
4. **Execução do Fluxo de Commits Atômicos (`/commit`) & Push:**
   * **Commit 1:** `86572bc` — `chore(tooling): flexibilizar commitlint e adicionar feedback didatico no hook` (Staging de `.husky/commit-msg` e `commitlint.config.cjs`).
   * **Commit 2:** `87358f3` — `docs(governance): alinhar documentacao e frentes tecnicas com a reuniao de 27-10` (Staging de `docs/GOVERNANCA.md`, `CONTRIBUTING.md`, `ROADMAP.md`, `docs/pesquisa/PESQUISA.md` e `README.md`).
   * **Push Remoto:** `6474d82..87358f3 main -> main` enviado com sucesso para [`LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus`](https://github.com/LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus.git).

### Próximos Passos
* Apresentar o fechamento do alinhamento para o Prof. Abraão e para a equipe no Discord.
* Estruturar os cards e backlogs de estudo das respectivas stacks no GitHub Projects.
* Realizar a validação individual dos ambientes Docker/WSL2 nos computadores dos demais integrantes antes da liberação formal da Trava de Codificação.


## [2026-10-31] — 1° Encontro Semanal: Validação de Ambientes, Estratégia de Cache Offline e Requisitos Mínimos no Backlog

### Contexto
Realização do 1° Encontro Semanal de fim de semana (31/10/2026, 08h53 – 10h12 GMT-03:00) com Hermeson Alessandro Melo de Sousa, Paulo Henrique (Tech Lead), Victor Valentim (VH), Yuri Andrade e Isabelle Lara. Deliberações críticas sobre o prazo de configuração dos ambientes de desenvolvimento, mitigação arquitetural de zonas cegas de Wi-Fi no Bloco D da Unidade Parangaba, protocolo institucional de testes físicos de QR Codes e intervenção da liderança técnica na estruturação do backlog do projeto. Elaboração e aprovação de dossiê executivo em HTML para homologação da governança documental.

### Entregas Realizadas
1. **Dossiê de Homologação Documental em HTML:**
   * Concepção e entrega de [`docs/proposta_atualizacao_documentacao_interna_31_10_2026.html`](docs/proposta_atualizacao_documentacao_interna_31_10_2026.html), estruturado em alto contraste (WCAG AAA) com matriz visual "Antes vs Depois" dos 5 documentos estruturantes do ecossistema.
   * Apresentação e homologação formal da proposta junto à gestão do LTD (Hermeson Sousa).
2. **Ata Oficial do 1° Encontro Semanal:**
   * Criação de [`docs/reunioes/ATA_REUNIAO_2026-10-31.md`](docs/reunioes/ATA_REUNIAO_2026-10-31.md) registrando pauta, deliberações oficiais, matriz de responsabilidades (action items nominais) e vinculação de multimídia no Google Drive.
3. **Sincronização dos Documentos Estruturantes:**
   * `WORKSPACE.md`: Registro dos prazos (Ambiente 01/11, Próxima reunião 03/11 às 14h, Entrega final em 07/02/2027), especificação do requisito não-funcional de **Cache Local da Planta** para o Bloco D e demarcação estrita entre GitHub (código/docs) e Google Drive (gravações/transcrições).
   * `ROADMAP.md` (raiz e repositório): Incorporação da tarefa obrigatória de setup de ambiente local na Sprint 1 (prazo: 01/11), inclusão de critério de aceitação de resiliência offline nos marcos M1/M2 e fixação da data-alvo de entrega da v1.0 em 07/02/2027.
   * `Projeto-Tour-Virtual-pelo-Campus/docs/GOVERNANCA.md`: Formalização de agendamentos oficiais de rituais via Google Agenda (mínimo 48h de antecedência) e inserção de salvaguarda institucional proibindo fixação física de códigos QR no campus antes da validação do protótipo com a coordenação (Prof. Abraão).
4. **Decisões Técnicas & Posicionamento do Tech Lead:**
   * **Orientação de Backlog:** Intervenção didática estabelecendo que o backlog no GitHub Projects deve registrar épicos de requisitos mínimos funcionais (lista de salas por curso/bloco, canvas OpenLayers, tratamento de cache e rotas PCD) e não apenas tarefas de estudo individual.
   * **Resiliência Offline:** Modelagem de carregamento em cache local leve (Service Worker / Cache Storage) para que o mapa permaneça funcional em áreas sem cobertura de internet.
   * **Topologia Contextual:** Leitura de parâmetros de URL injetados pelo QR Code (`?polo=parangaba&loc=...`) para pré-carregamento imediato do campus.
   * **Auditoria de Branch Protection via GitHub CLI (`gh`):** Diagnóstico de que a organização `LTD-Parangaba` no plano GitHub Free com repositório privado não aplica Branch Protection Rules por limitação da plataforma; decisão executiva pela governança por processo e Quality Gate local.
   * **Commit Atômico & Quality Gate:** Execução do /gate com status 🟢 PASS e publicação do commit 18a6787 (docs(governance): incorporar deliberacoes do encontro semanal de 31-10) na branch remota main.

### Próximos Passos
* Acompanhar e homologar o setup dos ambientes locais de trabalho de todos os membros até domingo (01/11/2026).
* Victor Valentim: Desbloqueio técnico do formulário e compartilhamento de playlist de estudos (02/11).
* Participar do 2° Encontro Semanal na terça-feira (03/11/2026 às 14:00 via Google Agenda).
* Hermeson: Retorno da consulta institucional com os Professores Abraão e Assis sobre escopo e processo de atualizações.


---

## [2026-11-02] — Criação da Skill Global `/chat`, Nova Skill `study` para a Equipe LTD, Quality Gate (/gate) e Commits Atômicos

### Contexto
Concepção e estruturação de duas novas skills de IA: (1) `/chat`, um Analista de Escopo de Alta Precisão e filtro anti-ambiguidade configurado na infraestrutura global interna do Tech Lead; e (2) `study`, uma skill pública de estudos guiados e mentoria contextualizada ao Tour Virtual pelo Campus para uso de toda a equipe LTD, integrada ao MCP Context7, Google NotebookLM e geração de Slides.

### Entregas Realizadas
1. **Skill & Workflow Global `/chat` (Uso Interno):**
   * Registrada em `~/.gemini/config/workflows/chat.md`, `global_workflows/chat.md` e `config/skills/chat/SKILL.md` (e espelhada em `dev/.agents/skills/chat/SKILL.md`), operando com detecção de ambiguidade, bloqueio preventivo e 2 a 3 perguntas cirúrgicas.
2. **Nova Skill Oficial da Equipe (`skills/study/SKILL.md`):**
   * **Fase 0 Autocontida:** Diagnóstico de perfil adaptado nominalmente para Paulo, Yuri, Victor, Isabelle, Hermeson, Ítalo e Modo Geral/Interdisciplinar, entrega de Visão Geral + Ementa numerada e 3 perguntas cirúrgicas antes de iniciar o Tópico 1.
   * **4 Pilares Operacionais:** Foco estrito no tema (temas externos restritos a analogia/citação rápida), consulta obrigatória ao MCP Context7 ou pesquisa web anti-alucinação, persistência modular em `ESTUDO/<Assunto>/` e fechamento por tópico com Resumo Direto, Sabatina Prática flexível e Menu Consultivo (Kit NotebookLM, Geração de Slides Dark LTD WCAG AAA, Flashcards e Diagramas Mermaid).
3. **Blindagem Git (`ESTUDO/`) & Onboarding (`CONTRIBUTING.md`):**
   * Inclusão de `ESTUDO/`, `ESTUDOS/` e `**/ESTUDO/` no `.gitignore` do repositório e trava explícita de auditoria na Dimensão 1 da `skills/exec/SKILL.md`.
   * Adição da Seção 7 no `CONTRIBUTING.md` documentando o fluxo `study ➔ dev ➔ exec` para toda a equipe.
4. **Revisão (`/review`), Quality Gate (`/gate`) & Publicação (`/commit`):**
   * Aprovação no `/gate` com status 🟢 PASS (`prettier`, `eslint` e `bun test` 2/2 passing).
   * Publicação de 4 commits atômicos na branch `main` (`bc53d82`, `3f43cc5`, `9530ee4` e `b02829c` — `18a6787..b02829c main -> main`).

### Próximos Passos
* Compartilhar com a equipe no 2° Encontro Semanal (03/11/2026 às 14:00) o novo fluxo `study ➔ dev ➔ exec` disponível no repositório.
* Iniciar as trilhas de estudo guiado de cada frente utilizando a nova skill `study`.


---

## [2026-11-08] — Atualização Integral das Camadas GeoLibre (v2), Pipeline PostGIS e Módulos `layers.js` & `snapping.js`

### Contexto
Integração da segunda entrega atualizada das camadas espaciais GeoLibre (`docs/camadas-geolibre (1)`) ao repositório oficial `Projeto-Tour-Virtual-pelo-Campus`, aplicando os princípios de Clean Code, KISS e YAGNI sem necessidade de migração destrutiva no banco de dados.

### Decisões e Entregas Realizadas
1. **Sincronização das Camadas GeoJSON (v2) e Portabilidade do Gerador:**
   * Integração das 8 camadas atualizadas (`01` a `08`) em `packages/data/camadas-geolibre/` (**15 estruturas**, **75 corredores base** e **69 nós navegáveis**).
   * Calibração arquitetural do campus: `Bloco C` ajustado para 1 pavimento (`andares: 1`), `Ala Esquerda` ajustada para 2 pavimentos (`andares: 2`, com `PAR-1-SECRETARIA` atendida pelo `PAR-T-ELEVADOR-SECRETARIA`), adição dos `Estacionamentos 1 e 2`, `Passagem Bloco H` (`sob_edificacao`) e `Rampa PCD 2` (`PAR-CORR-RAMPA-PCD-2`), que eliminou definitivamente o antigo "Gap da Cantina".
   * Portabilização de `packages/data/camadas-geolibre/gerar_camadas.js` (`import.meta.dir`), limpeza de 15 variáveis órfãs e correção da referência quebrada `PAR-T-S102 ➔ PAR-T-PILAR-F` no corredor `PAR-CORR-TOPO-AUDITORIO-BLOCO-F`.
2. **Integração dos Utilitários `layers.js` e `snapping.js`:**
   * `packages/data/layers.js`: Separação por `camada` (`estruturas`, `corredores`, `entradas`, `rotulos_salas`) e listagem de nós navegáveis para o OpenLayers.
   * `packages/core/snapping.js`: Snapping determinístico com `geolib` (`getDistance`, `findNearest`), ancoragem de cliques no grafo e resolução de origem via QR Code (`slug_qrcode` ou ID canônico).
3. **Evolução da Pipeline PostGIS (`ingest.js` e `export.js`):**
   * `packages/data/scripts/ingest.js`: Preservação de `slug_qrcode`, inferência automática de `transicao_andar`, conexão de vértice compartilhado (`ST_Points`) sob o Bloco H, snapping topológico intermediário (`ST_DWithin <= 1.0m`) e interligação externa dos estacionamentos. Resultado: **69 nós**, **87 arestas** e **15 áreas** com **0 nós órfãos**.
   * `packages/data/scripts/export.js`: Enriquecimento das propriedades GeoJSON (`camada`, `source`, `target`, `weight`, `tipo_passagem`) diretamente na query SQL, mantendo compatibilidade total com `layers.js` e `snapping.js`.
4. **Testes Automatizados e Documentação Técnica:**
   * Atualização de `tests/pipeline-integrity.test.js` e `tests/wayfinding-stress.test.js` (15 testes / 1.396 asserções passando em `bun run check`).
   * Entrega do relatório completo em [`docs/RELATORIO_ATUALIZACAO_CAMADAS_GEOLIBRE_V2.md`](docs/RELATORIO_ATUALIZACAO_CAMADAS_GEOLIBRE_V2.md) e do módulo de estudo [`07_Atualizacao_Camadas_GeoLibre_V2.md`](Projeto-Tour-Virtual-pelo-Campus/ESTUDO/Engenharia-Espacial-PostGIS-TechLead/07_Atualizacao_Camadas_GeoLibre_V2.md).


---

## [2026-11-09] — Auditoria Multi-Agente (300% Rigor), Blindagem Multi-Andar PCD, Branch Temática e Abertura do PR #12

### Contexto
Execução da auditoria cruzada por 4 sub-agentes com postura implacável (*Ruthless Mode* e *Meta-Auditor 300% de Criticidade*) e bateria de testes de estresse em memória de 9.384 rotas ($69 \times 68 \times 2$ modos). Correção definitiva da transição vertical entre andares via escadas no modo PCD sem isolar salas dos Blocos E e H, oficialização do motor `packages/core/dijkstra.js` no monorepo, isolamento em branch semântica `feat/topologia-camadas-geolibre-v2` e abertura formal do Pull Request #12 no GitHub.

### Decisões e Entregas Realizadas
1. **Auditoria de 2ª Ordem e Detecção de "Falhas nas Falhas" (Sub-Agente 4):**
   * Prevenção de quebra de contrato: descartada a criação ingênua de nós extras que violaria a base canônica de 69 nós do GeoLibre.
   * Modelagem de estado composto por tupla `(noId, pavimento)` em `dijkstra.js`: bloqueio estrito de troca vertical de pavimento (`pavAtual !== proxPav`) em nós de escada (`PAR-T-ESCADA-F` e `PAR-T-ACESSO-H`) para rotas PCD, mantendo a circulação horizontal livre no mesmo andar (`pavAtual === proxPav`).
   * Eliminação de 100% dos falsos positivos no modo cadeirante entre 1º e 2º andar (de 79,41% de rotas ilegais para 0%).
2. **Higienização Visual e Deduplicação SQL (`export.js`):**
   * Exclusão das 12 retas sintéticas (`AUTO-%`) da camada visual `corredores` de `campus_parangaba_p0.geojson` (mantendo exatamente os 32 corredores originais do Yuri no OpenLayers).
   * Conectores verticais exportados com `'pavimento', $1::int` no 1º e 2º andar, garantindo que a camada `entradas` seja devidamente populada nos andares superiores.
   * Deduplicação de arestas via `DISTINCT ON (pavimento, origem, destino)` e instruções reversas com rótulo humano (`LEFT JOIN campus_nos`).
3. **Oficialização do Motor e Blindagem Trigonométrica (`packages/core/`):**
   * Criação oficial de `packages/core/dijkstra.js` nativo ESM no monorepo (eliminando risco de quebra de CI por importações externas).
   * Blindagem de `packages/core/snapping.js` com `Number.isFinite`, rejeição de CRS misto e priorização de `slug_qrcode`.
4. **Git Flow, Commits Atômicos e GitHub Actions CI:**
   * Criação da branch temática `feat/topologia-camadas-geolibre-v2`.
   * Publicação de 4 commits atômicos padronizados:
     * `89ebd59` — `build(deps): adicionar driver pg e scripts de etl espacial`
     * `765eedf` — `feat(data): integrar camadas geolibre v2 e saneamento da pipeline postgis`
     * `63871ea` — `feat(core): implementar dijkstra multi-andar pcd e blindagem de snapping`
      * `8678787` — `test(quality): validar esteira de integridade e estresse de wayfinding`
   * Abertura do Pull Request #12 (`feat(core): integrar camadas geolibre v2 e dijkstra multi-andar pcd`) com descrição padrão sênior, labels e assignee.
   * Pipeline de CI no GitHub Actions (`oven-sh/setup-bun@v2`) executado e aprovado com status `success` em **14 segundos**.

---

## [2026-11-09] — Auditoria Cega de CI/CD, Correção Semântica HTTP, Esteira Dupla e Abertura do PR #13

### Contexto
Auditoria independente e cega das práticas de CI/CD que diagnosticou a "Síndrome da Ilusão Verde" (Green Mirage): a esteira anterior testava minúcias pontuais e sofria de overfitting por contagens mágicas de nós, enquanto deixava passar falhas estruturais gerais de engenharia (como o mascaramento de erros 404 com status 200 no `server.js` e a ausência de build do container Docker). Implementação da esteira dupla universal com análise pelo código, correção de HTTP semântico, suíte de contratos arquiteturais e abertura formal do Pull Request #13 no GitHub.

### Decisões e Entregas Realizadas
1. **Auditoria Cega & Eliminação do Overfitting de Testes:**
   * Diagnóstico do risco de quebra de testes frágeis (*brittle tests*): substituição de validações estáticas por invariantes matemáticas universais (0 nós órfãos, 0 escadas verticais no modo PCD).
   * Detecção e saneamento de path traversal em `gerar_camadas.js`, tornando a geração de camadas 100% autocontida dentro do repositório Git.
2. **Correção de HTTP Semântico (`server.js`):**
   * Servidor ajustado para responder estritamente `404 Not Found` em JSON (`{ erro: "Recurso não encontrado", status: 404 }`) para arquivos e rotas inexistentes, eliminando o bug que devolvia HTML com status 200.
3. **Suíte de Contratos Arquiteturais (`tests/architecture-contracts.test.js`):**
   * Criação de 10 novos testes automatizados divididos em 4 pilares:
     * *Pilar 1 (HTTP Semântico & Smoke Test):* Servidor efêmero validando `200` no index, `200` no GeoJSON e `404` no inexistente.
     * *Pilar 2 (Isomorfismo do Core):* Varredura estática garantindo zero dependências de Node (`fs`, `path`) e zero DOM (`window`, `document`) no motor algorítmico.
     * *Pilar 3 (Data Contracts):* Contratos determinísticos do Dijkstra para entradas válidas e inválidas sem exceções não tratadas.
     * *Pilar 4 (Invariantes Universais):* 100% dos nós conectados e acessibilidade PCD universal.
   * Suíte total expandida para **25 testes e 1.558 asserções** rodando em **~95-123ms**.
4. **Arquitetura de Esteira Dupla no GitHub Actions (`.github/workflows/ci.yml`):**
   * **Esteira 1 (Quality Gate Base):** Execução em **13 segundos** rodando Prettier, ESLint e `bun test`.
   * **Esteira 2 (Auditoria Geral & Painel de Liderança):** Execução em **32 segundos** rodando varredura geral pelo código (bloqueio de `ESTUDO/`, anti-GPS, anti-path traversal), validação do build Docker (`docker build -t tour-virtual:ci .`), Smoke Test HTTP semântico, sincronização de camadas GeoLibre e emissão de Painel de Governança no `$GITHUB_STEP_SUMMARY`.
5. **Git Flow, Commits Atômicos e Pull Request #13:**
   * Criação da branch temática `feat/ci-duplo-governanca-e-http-semantico`.
   * Publicação de 5 commits atômicos padronizados:
     * `6130acd` — `fix(server): responder 404 semantico para recursos e assets inexistentes`
     * `6058aaa` — `refactor(data): tornar gerador de camadas autocontido sem path traversal externo`
     * `a9ebb88` — `test(architecture): adicionar suite de contratos arquiteturais e smoke test http`
     * `3580888` — `ci(workflow): implementar esteira dupla com auditoria geral e painel de governanca`
     * `e8f73e0` — `fix(ci): normalizar formatacao de camadas e diff resiliente no workflow`
   * Abertura do [Pull Request #13](https://github.com/LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus/pull/13) atribuído a `@HermesonAlessandro` com labels oficiais.
   * Ambas as esteiras homologadas com status 🟢 **PASS** no GitHub Actions (Run `42702942729`).


---

## [2026-11-10] — Análise Geral Pós-Encontro 07/11 e Consolidação das PRs #12 e #13 no GitHub

### Contexto
Diagnóstico geral do projeto considerando a ata do 2° Encontro Semanal (`07/11/2026`), detecção da nova branch remota `origin/feature/front-end` (Victor Valentim) e remoção de `origin/develop`. Consolidação das Pull Requests sobrepostas para evitar conflitos de *Squash and Merge* antes da entrada na `main`.

### Ações Executadas
1. **Unificação de Escopo na [PR #13](https://github.com/LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus/pull/13):**
   * Título atualizado para `feat(core,ci): integrar camadas geolibre v2, dijkstra multi-andar pcd e esteira dupla de ci`.
   * Descrição atualizada contemplando integralmente todas as vertentes (camadas GeoLibre v2, PostGIS, Dijkstra multi-andar PCD, Snapping, HTTP semântico 404, suíte de contratos arquiteturais e Esteira Dupla de CI).
   * Publicado comentário explicando a consolidação e os motivos técnicos da unificação.
   * Mantidos os 2 checks do GitHub Actions verdes (`Esteira 1: Quality Gate Base` e `Esteira 2: Auditoria Geral & Alertas de Liderança`) e labels oficiais (`sprint: 1`, `track: trilha-04`, `type: feat`, `priority: high`, `gate: in-review`).
2. **Encerramento da [PR #12](https://github.com/LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus/pull/12):**
   * Removida a label `gate: in-review` e fechada a PR (`CLOSED`) com comentário explícito informando que todo o escopo e commits já integram a PR #13.

### Próximos Passos
* Concluir aprovação e merge da **PR #13** na `main`.
* Acompanhar o retorno da reunião de hoje (`10/11`) com o Prof. Abraão e levantamento das salas (Isabelle).
* Na reunião semanal de amanhã (`11/11 às 14h00`), alinhar a integração da `feature/front-end` (Vite/OpenLayers) com a `main` atualizada e o requisito offline/Service Worker.

---

## [2026-11-11] — Alinhamento Visual de Campo, Validação 9/9 dos Esboços e Catálogo Oficial (`lista_de_salas.pdf`)

### Contexto
Após a entrega dos 3 esboços de campo (Térreo, 1º Andar e 2º Andar) pela Isabelle, foi estruturado um questionário objetivo para confirmar divergências topológicas e funcionais com a planta física real antes de evoluir as camadas GeoJSON/PostGIS da versão v2 para a v3.

### Ações Executadas
1. **Material de Alinhamento e Questionário de Campo (`docs/alinhamento/`):**
   * Consolidado o questionário enxuto de 9 perguntas focado exclusivamente nos pontos ambíguos dos 3 esboços ([`docs/alinhamento/questionario_validacao_planta_campus.html`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/alinhamento/questionario_validacao_planta_campus.html)), com modo visual claro (Branco) e formato pronto para cópia no WhatsApp.
   * Gerada a prévia visual interativa de 3 pavimentos + corte vertical ([`docs/alinhamento/previa_mapa_definitivo_parangaba.html`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/alinhamento/previa_mapa_definitivo_parangaba.html)) espelhando as respostas **9/9** da Isabelle.
2. **Descobertas Topológicas Validadas em Campo (9/9):**
   * **Térreo:** Elevador ao lado do LTD atende apenas `0 ↔ 1` (ala isolada da Secretaria); área entre Estacionamento e Auditório é uma pequena área verde; acima do WC Masculino há outro espaço/corredor fechado; `Rampa da Cantina` sobe somente `0 → 1` (Bloco H); `Rampa do NTI` atende `0 ↔ 1 ↔ 2` (Bloco F); `E07*` possui 1 entrada para 2 sub-salas técnicas; `E02 (I/II)` é 1 sala grande com 2 portas; `VESTI` atua como vestiário de apoio aos laboratórios; Bloco C termina na `Coordenação` + `Acesso Restrito (Apoio Estácio)`; Bloco F segue direto `F01–F04`.
   * **1º Andar:** Ala da `Secretaria do Aluno` isolada (acesso somente via LTD `0↔1`, detalhamento interno em elaboração); `Elevador Norte Bloco H` conecta exclusivamente `1º ↔ 2º` (não atende o Térreo); após `H103` há um bebedouro (inexiste `H104`), entre `H102` e `H103` existe sala `(X)` sem identificação, e há bebedouro (`*`) em frente ao WC Masculino central + mesas/cadeiras da cantina (`C`); Bloco E tem apenas `E101–E104`; Bloco F segue `F101–F106` sem banheiros.
   * **2º Andar:** Sem sala além de `H205`; Bloco E vai de `E201–E207` (com `E207` grande de 2 portas); Bloco F segue `F201–F206` sem banheiros.
3. **Recebimento de [`docs/lista_de_salas.pdf`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/lista_de_salas.pdf) (26 Ambientes Oficiais):**
   * Recebido o catálogo oficial com 26 laboratórios e setores: `C01–C02`, `D01–D04`, `E01`, `1E02`/`2E02` (correspondentes às 2 divisões de `E02`), `E03`, `E05–E08`, `F01–F04`, `F101–F103`, `1H101`/`2H101`, `H102` (*Laboratório de Anatomia Sintética* — corrigindo o rótulo antigo `Lab. Redes`), `NAE` e `NTI`, confirmando **zero laboratórios cadastrados no 2º Andar**.

---

## [2026-11-12] — Congelamento da Base v3, Regra de Numeração Pura e Atualização Geral da Documentação

### Contexto
Consolidação de todas as regras de negócio, nomenclatura e conectividade definidas em chat após a validação 9/9 e auditoria do arquivo [`docs/lista_de_salas.pdf`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/lista_de_salas.pdf), mantendo o código do sub-repositório `Projeto-Tour-Virtual-pelo-Campus` intacto (com a **PR #13** limpa e verde) até o envio da planta reformulada pela Isabelle e atualização GeoJSON pelo Yuri.

### Ações Executadas
1. **Regra Oficial de Nomenclatura (Numeração Pura):**
   * Definido que todas as salas numeradas fora de `lista_de_salas.pdf` (ex.: `E04`, `H103`, `E101–E104`, `F104–F106`, `H201–H205`, `E201–E207`, `F201–F206`) devem permanecer **exclusivamente com sua numeração** (`tipo: 'sala'`), removendo suposições legadas da v2 (`Lab. Saúde E104`, `Lab. Info 01 F104`, `Lab. Hardware H202`, `Lab. Anatomia E204`, `Lab. Info 02 F204`) até eventual retorno oficial de nome.
2. **Criação da Especificação Canônica v3:**
   * Criado [`docs/ESPECIFICACAO_CONSOLIDADA_CAMPUS_PARANGABA_V3.md`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/ESPECIFICACAO_CONSOLIDADA_CAMPUS_PARANGABA_V3.md) consolidando linha do tempo, regras de nomenclatura, matriz de conectividade vertical/PCD, inventário dos 26 ambientes do PDF + numeração pura por pavimento e auditoria delta (`v2 → v3`) sobre `gerar_camadas.js`, `dijkstra.js` e testes Bun.
3. **Sincronização da Documentação do Workspace:**
   * Atualizada [`docs/alinhamento/previa_mapa_definitivo_parangaba.html`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/alinhamento/previa_mapa_definitivo_parangaba.html) com os nomes oficiais de `lista_de_salas.pdf` e lista atualizada de pendências pós-PDF.
   * Atualizados [`WORKSPACE.md`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/WORKSPACE.md), [`ROADMAP.md`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/ROADMAP.md) e [`README.md`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/README.md) para refletir a estrutura real do monorepo e o status atual em `12/11/2026`.

### Próximos Passos
* Concluir aprovação e merge da **PR #13** na `main` de `Projeto-Tour-Virtual-pelo-Campus`.
* Aguardar o envio da **planta reformulada pela Isabelle** (especialmente consolidação do Térreo, subdivisão da Secretaria do 1º Andar, localização do `NAE`, confirmação de `1H101`/`2H101` vs `(X)` e siglas `SEP`/`NPS`) e retorno das camadas GeoJSON atualizadas pelo **Yuri**.
* Após receber a planta reformulada + GeoJSON, abrir nova branch para aplicar a **migração v3** em `gerar_camadas.js`, `dijkstra.js`, PostGIS e suíte Bun, integrar `feature/front-end` (Vite/OpenLayers + offline) e iniciar o mapeamento do **Polo Via Corpvs**.

---

## [2026-11-19] — Consolidação da Modelagem GeoLibre v3, Cache `WeakMap` no Dijkstra, Guia de Consumo Front-End (`/experience`) e Abertura da PR #14

### Contexto
Após o merge da PR #13 na `main` (`f939ea5`) e o recebimento do arquivo de projeto GeoLibre `estacio .modelagem.v3` juntamente com os PDFs de campo revisados, foi executada a migração completa para a topologia `v3` na branch `feat/modelagem-geolibre-v3`, seguida de auditoria QA cega (98.580 rotas), `/gate`, `/review`, `/perf`, geração do Guia de Consumo Front-End via `/experience` e publicação de 7 commits atômicos com abertura do Pull Request #14.

### Entregas Realizadas
1. **Gerador Determinístico e 10 Camadas GeoLibre v3 (`packages/data/camadas-geolibre/`):**
   * Evolução de `gerar_camadas.js` e geração das 10 camadas (`00_base_campus.geojson` a `09_rotulos_blocos.geojson`) com **19 polígonos estruturais**, **233 corredores segmentados nó-a-nó** e **225 nós navegáveis** (**0 arestas sintéticas `AUTO-*`**).
   * Adição de `PAR-T-NAE`, `PAR-T-BEBEDOURO-E`, `PAR-1-BEBEDOURO-H`, ajuste de `PAR-2-WC-MASC-TORRE` (`WC Masc / Bebedouro (2º)`), criação de `PAR-ESTRUTURA-RAMPA-F` (`andares: 3`), atualização de `PAR-ESTRUTURA-RAMPA-1` (`andares: 2`), fechamento topológico de `PAR-ESTRUTURA-ESTACIONAMENTO-1` e desinversão dos rótulos do Bloco A.
2. **Pipeline PostGIS (`ingest.js` e `export.js`) e Artefatos Offline (`apps/web/public/data/`):**
   * Inclusão de `00_base_campus.geojson` e dos 14 conectores verticais da `v3` no `ingest.js`.
   * Filtro estrito por pavimento (`WHERE pavimento = $1`), ocultação visual de conectores verticais (`AND transicao_andar = false`) e derivação em memória de `grafo_parangaba_p0.json` no `export.js` (eliminando consulta SQL duplicada).
3. **Motor Dijkstra Multi-Andar (`packages/core/dijkstra.js`) & `.dockerignore`:**
   * Exportação única de `NOS_ESCADA_CONHECIDOS` (5 escadas `v3`), cache inteligente em memória via `WeakMap` (`obterMapaPontos` e `obterGrafo`) e reconstrução `O(K)` (`push` + `reverse`), reduzindo o tempo médio por rota em **49,4%** (`1,794ms` ➔ `0,907ms`).
   * Criação de `.dockerignore` reduzindo o contexto de build Docker de `~65 MB` para `1,49 MB`.
4. **Guia de Consumo Front-End e Conferência de Salas (`/experience`):**
   * Criação e auditoria (`🟢 Auditado pelo Ruthless UX Auditor: APROVADO`) do documento [`docs/guia_consumo_frontend_v3.html`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/guia_consumo_frontend_v3.html) com suporte Light/Dark de alto contraste, seção obrigatória destacada com as **122 salas/ambientes/acessos** e eixos de rotas dos arquivos `.js` e receitas copiáveis de consumo (`layers.js`, `dijkstra.js` e `snapping.js`).
5. **Commits Atômicos (`/commit`) e Pull Request #14:**
   * Publicados 7 commits atômicos na branch `feat/modelagem-geolibre-v3` (`31d4f32`, `14fe3ac`, `94a80ea`, `df042ff`, `d293168`, `02ac6b9`, `2ac2998`).
   * Aberto o [Pull Request #14](https://github.com/LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus/pull/14) para a branch `main`.


---

## [2026-11-28] — Alinhamento das Salas com GeoLibre v4 (`PAR-T-DML`), Auditoria QA Independente e Abertura da PR #17

### Contexto
Após os merges das PRs #14 (`feat/modelagem-geolibre-v3`) e #15 (`feat/pipeline-multi-polo`) na `main` (`21bffe0`), foi realizada auditoria cruzada entre a `main`, a entrega definitiva [`docs/camadas-geolibre/camadas-geolibre v4`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/camadas-geolibre/camadas-geolibre%20v4) / [`entrega-campus-discord`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/camadas-geolibre/entrega-campus-discord) e a branch `origin/feature/front-end`.

### Entregas Realizadas
1. **Alinhamento Oficial `PAR-T-DHL` ➔ `PAR-T-DML` (Branch `feat/alinhar-salas-geolibre-v4`):**
   * Atualização em `packages/data/camadas-geolibre/gerar_camadas.js` (`PAR-T-DML`, *DML — Depósito de Material de Limpeza (Bloco D - Térreo)*, `tipo: 'servico'`) e na cadeia de corredor `PAR-CORR-BLOCO-D`.
   * Mantido o deslocamento mínimo (~3m) entre `PAR-T-ESTAC2-ACESSO` e `PAR-T-ESTACIONAMENTO-2` após validação em PostGIS real (sobreposição violaria `check_aresta_geom_valida`), preservando também os itens validados em campo (`PAR-T-BEBEDOURO-E`, `PAR-1-BEBEDOURO-H`, `PAR-ESTRUTURA-RAMPA-F` e rótulos corrigidos do Bloco A).
2. **Pipeline PostGIS Real & Qualidade:**
   * Regeradas as 10 camadas (`bun run layers:generate`) e reexecutada a pipeline completa em PostGIS 16-3.4 efêmero (`01_schema.sql` ➔ `db:ingest` ➔ `db:export`: 223 nós, 231 arestas, 19 áreas), sincronizando `apps/web/public/data/campus_parangaba_p0.geojson`, `grafo_parangaba_p0.json` e `grafo_parangaba_completo.json`.
   * Atualizados `tests/pipeline-integrity.test.js` (30/30 testes passando, 4.021 asserções), `packages/data/camadas-geolibre/README.md` e [`docs/guia_consumo_frontend_v3.html`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/guia_consumo_frontend_v3.html).
3. **Auditoria QA Independente (Sub-Agente sem Contexto) & Pull Request #17:**
   * Parecer do Quality Gate independente: 🟢 **PASS** (0 bloqueios, 10/10 camadas idempotentes, 0 referências órfãs a `DHL`, 0 ruído de CRLF).
   * Publicados 3 commits atômicos (`3a0374b`, `2ac458f`, `b23dd2c`) e aberto o [Pull Request #17](https://github.com/LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus/pull/17) para a `main`.

### Próximos Passos
* Concluir aprovação e merge da **PR #17** na `main` (após checks das 3 esteiras do GitHub Actions).
* Atualizar `feature/front-end` a partir da `main` pós-PR #17 (resolvendo os 4 docs de governança + `ci.yml`/`server.js` pela `main`, corrigindo `apps/web/vite.config.,js` e atualizando o consumo das salas e a referência `DHL` ➔ `DML` em `apps/web/src/campuses.js`).


---

## [2026-11-28] — Remodelagem de Branches e Desacoplamento Completo das PRs #16, #17 e #18

### Contexto
Identificado que os 3 commits de documentação de `26/11/2026` (`6d40fd0`, `190912f`, `2e4665d`) haviam sido enviados na branch `feature/front-end` (PR #16), gerando conflito de merge (`DIRTY`) com a `main` pós-PR #14/#15 e misturando responsabilidades de documentação e front-end.

### Ações Executadas
1. **Isolamento da Documentação na [PR #18](https://github.com/LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus/pull/18) (`docs/atualizar-documentacao-e-governanca` ➔ `main`):**
   * Recriados sobre a `origin/main` atual os 5 documentos remodelados (`README.md`, `ROADMAP.md`, `CONTRIBUTING.md`, `docs/GOVERNANCA.md`, `docs/pesquisa/PESQUISA.md`), preservando a documentação real de `packages/core`, `packages/data`, pipeline PostGIS multi-polo e as 3 esteiras de CI.
   * Status: `CLEAN / MERGEABLE` com 3/3 esteiras verdes no GitHub Actions.
2. **Saneamento da [PR #16](https://github.com/LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus/pull/16) (`feature/front-end` ➔ `main`) sem `force-push`:**
   * Sincronizada `feature/front-end` com `origin/main` via merge limpo (`5518317`), preservando o histórico de commits do Victor e desacoplando integralmente os 5 arquivos de documentação (zero conflito com a PR #18).
   * **Correção de segurança no `server.js` (`bd8f894`):** Bloqueada a exposição pública de arquivos internos dentro de `apps/web` (`package.json`, `bun.lock`, dotfiles, `vite.config.*`, `node_modules`) e aplicado `Cache-Control: no-store` no `index.html`.
   * **Higiene & Alinhamento (`4bbcaab`, `4c5fd6f`):** Removidos `apps/web/vite.config.,js` e `apps/web/public/teste-campus.geojson`, e atualizada a descrição do Bloco D em `apps/web/src/campuses.js` (`DHL` ➔ `DML`).
3. **Arquitetura Final de 3 PRs Independentes (Zero Conflitos Entre Si):**
   * **PR #16 (`feature/front-end`):** Front-end OpenLayers (`apps/web/`) + blindagem `server.js`.
   * **PR #17 (`feat/alinhar-salas-geolibre-v4`):** Dados GeoLibre v4 (`PAR-T-DML`) + exportação PostGIS + testes.
   * **PR #18 (`docs/atualizar-documentacao-e-governanca`):** Documentação institucional e governança.

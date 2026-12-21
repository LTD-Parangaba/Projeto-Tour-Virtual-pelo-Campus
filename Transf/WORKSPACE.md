# WORKSPACE — Tour Virtual pelo Campus (LTD Estácio)

## 1. Visão Geral do Projeto & Liderança

* **Instituição:** Laboratório de Transformação Digital (LTD) — Estácio Ceará
* **Coordenação Geral:** Professor Abraão Henrique
* **Articulação Institucional & Gestão:** Hermeson Alessandro Melo de Sousa (articulação direta com a coordenação e facilitação) & Ítalo Lima (gestão LTD e rituais)
* **Liderança Técnica da Equipe (Tech Lead):** Paulo Henrique de Araújo Rodrigues (banco PostGIS, exportação GeoJSON Cenário B, esteira Docker/WSL2, atualização de roadmap e governança)
* **Divisão Oficial da Equipe (Homologada em 27/10/2026 — 3 Aplicações Simultâneas):**
  * **Paulo Henrique:** Base de dados espacial PostgreSQL + PostGIS, cálculo de distâncias reais (`ST_Length`), geração do GeoJSON canônico (Cenário B offline), infraestrutura Docker/WSL2 e atualização contínua do Roadmap.
  * **Yuri Lima:** Modelagem espacial no GeoLibre (desenho do plano da estação em camadas independentes, rótulos e entradas) e integração trigonométrica com `geolib`.
  * **Hermeson Alessandro, Isabelle Lara e Victor Valentim (VH):** Desenvolvimento do site e da interface cartográfica web utilizando OpenLayers (HTML, CSS e JavaScript puro).
  * **Victor Valentim (VH):** Concepção e apresentação do design do MVP (busca, auto-preenchimento, rota PCD em destaque e painel lateral) e motor de menor caminho (Dijkstra determinístico com filtro PCD).
* **Estratégia Espacial:** Prioridade total no Polo Parangaba (piloto oficial da v1.0); replicação posterior no Polo Via Corpvs com arquitetura modular expansível.
* **Ciclos, Rituais & Prazos Homologados (Encontro 31/10/2026):**
  * **Setup de Ambientes Locais:** Prazo fatal em **01/11/2026 (Domingo)** para todos os membros (Bun, Git e WSL2 testados conforme tutorial gravado pelo Tech Lead).
  * **Próximo Encontro Semanal:** **03/11/2026 às 14:00**, convocado formalmente via Google Agenda.
  * **Entrega Final Estimada:** **07 de Fevereiro de 2027** (início do semestre 2027.1 e recepção dos calouros).
* **Governança de Fontes de Dados & Artefatos:**
  * **GitHub (Single Source of Truth):** Repositório exclusivo para código-fonte, arquitetura, documentação técnica oficial, especificações de grafos e atas executivas em Markdown.
  * **Google Drive:** Repositório institucional reservado estritamente para armazenamento de multimídia, gravações em vídeo dos encontros semanais e transcrições automáticas por IA.
* **Repositório Oficial:** [Projeto-Tour-Virtual-pelo-Campus](https://github.com/LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus.git)
---

## 2. True North (Mapa de Navegação do Projeto)

Onde encontrar cada recurso e onde começar a leitura/codificação:

* **Sistema Consolidado em 3 SKILLs (`skills/` e `.agents/skills/`):**
  * `study`: Guia e mentor estruturado de estudos contextualizados ao projeto. Realiza onboarding de perfil/conhecimento prévio e apresenta visão geral + ementa antes de começar, garante foco estrito no tema, consulta documentações via MCP Context7 ou pesquisa aprofundada, salva a evolução modularmente em `ESTUDO/<Assunto>/` (bloqueada no `.gitignore`), e fecha cada tópico com resumo direto, sabatina prática flexível e menu de ferramentas externas (Kit NotebookLM, Geração de Slides Dark LTD, Flashcards e Diagramas).
  * `dev`: Co-piloto de engenharia e modelagem com perfil de Professor Mentor e Tech Lead. Implementa KISS e YAGNI, tem leitura mandatória de `README.md`, `ROADMAP.md`, `CONTRIBUTING.md` e `docs/`, aborda Dijkstra, SVG, acessibilidade e topologia sem rigidez tóxica, e faz handoff para a skill `exec` ao concluir o fluxo.
  * `exec`: Auditor de integridade e HealthCheck pré-envio. Opera como sub-agente neutro sem viés de contexto, valida ambiente Git, branches e Kanban, garante que a pasta local `ESTUDO/` nunca suba para o GitHub, executa `bun test`, fornece feedback consultivo não-bloqueante, mini-resumo no chat e sugestão pronta de commit e Pull Request.

* **Repositório Oficial da Equipe (`Projeto-Tour-Virtual-pelo-Campus/`):**
  * `README.md`: Documentação progressiva com sumário executivo, desafio de wayfinding, 8 perguntas conceituais do LTD e guia de onboarding.
  * `ROADMAP.md`: Planejamento temporal de todas as Sprints (Sprint 1 a Sprint 5) alinhado aos Milestones do GitHub.
  * `CONTRIBUTING.md`: Guia de onboarding para a equipe (Docker `docker compose up`, Bun nativo, branches semânticas e PRs).
  * `docs/GOVERNANCA.md`: Documento unificado de governança ágil (frentes modulares, rituais, DoR/DoD e matriz de riscos).
  * `docs/pesquisa/PESQUISA.md`: Formalização matemática do grafo $G = (V, E, w)$, matriz de adjacência e subgrafo acessível PCD.
  * `docs/pesquisa/LTD_Sprint_1_Estudos_Guiados.pdf`: Diretrizes oficiais do LTD (Trilha 04, págs. 10 e 11; Dia 7, págs. 16 e 17).
  * Infraestrutura de qualidade completa: `Dockerfile`, `docker-compose.yml`, `server.js`, `package.json`, `eslint.config.js`, `.prettierrc`, `commitlint.config.cjs`, `.husky/`.
  * **Arquitetura das 3 Aplicações Simultâneas (Sprint 1 — Homologada em 27/10/2026):**
    * `Banco de Dados & PostGIS`: Modelagem espacial do campus, cálculo de centerlines e exportação estática de `FeatureCollection` GeoJSON Cenário B (Paulo Henrique).
    * `Modelagem GeoLibre & geolib`: Camadas independentes, rótulos, entradas e snapping de cliques no cliente (Yuri Lima).
    * `Interface OpenLayers & Site`: Renderização dos pavimentos vetoriais 2D, seletor de andares e motor Dijkstra PCD (Hermeson Alessandro, Isabelle Lara e Victor Valentim).

* **Documentação de Liderança, Histórico e Reuniões (`docs/`):**
  * [`docs/ESPECIFICACAO_CONSOLIDADA_CAMPUS_PARANGABA_V3.md`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/ESPECIFICACAO_CONSOLIDADA_CAMPUS_PARANGABA_V3.md): **Especificação Consolidada Campus Parangaba (Base v3)** — Documento canônico unificando a validação de campo (9/9), o catálogo oficial de 26 ambientes (`lista_de_salas.pdf`), a regra de numeração pura, a matriz vertical PCD e a auditoria delta `v2 → v3`.
  * [`docs/lista_de_salas.pdf`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/lista_de_salas.pdf): Catálogo institucional oficial com 26 laboratórios e setores nomeados do Campus Parangaba (`11/11/2026`).
  * [`docs/alinhamento/previa_mapa_definitivo_parangaba.html`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/alinhamento/previa_mapa_definitivo_parangaba.html) e [`questionario_validacao_planta_campus.html`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/alinhamento/questionario_validacao_planta_campus.html): Prévia visual interativa de 3 pavimentos + corte vertical PCD e questionário de validação dos 3 esboços de campo (9/9 respondido pela Isabelle).
  * [`docs/RELATORIO_ATUALIZACAO_CAMADAS_GEOLIBRE_V2.md`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/RELATORIO_ATUALIZACAO_CAMADAS_GEOLIBRE_V2.md): Auditoria técnica das camadas GeoLibre v2 entregues antes da v3.
  * [`docs/relatorio_comparativo_transicao_stack_ltd.html`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/relatorio_comparativo_transicao_stack_ltd.html) e [`PDF`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/relatorio_comparativo_transicao_stack_ltd.pdf): **Relatório Comparativo de Transição de Stack & Governança (Anterior vs. Depois)** — Dossiê executivo e técnico em HTML/PDF comparando o estado do projeto antes e depois da reunião de 27/10/2026, com análise dos 5 documentos do README, matriz de papéis e plano de ação.
  * [`docs/guia_remodelacao_stack_e_banco_ltd.html`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/guia_remodelacao_stack_e_banco_ltd.html): **Guia Canônico de Remodelação de Stack, Arquitetura e Banco de Dados Espacial** — Documentação visual e simplificada para a Liderança Técnica, explicando Bun, Docker, Skills, a modelagem de espaço e IDs dos locais no Banco de Dados, o mapa de alterações no repositório e a matriz pronta para distribuição de tarefas entre os integrantes.
  * [`docs/relatorio_reinicio_modelagem_ltd.html`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/relatorio_reinicio_modelagem_ltd.html): Resumo executivo do reinício oficial do projeto, descontinuação do EstacioGo e retorno à base web pura.
  * `docs/reunioes/`:
    * `ATA_REUNIAO_2026-10-20.md`: Ata formal da reunião de 20/10 com o realinhamento definitivo, entrada do Emerson, descarte do EstacioGo e largada do zero.
    * `Reinício e Modelagem do Projeto Transcript.txt`: Transcrição bruta gravada da reunião com Emerson, Ítalo, Paulo e Victor.
    * `ATA_REUNIAO_2026-10-10.md` e `relatorio_reuniao_transcricao_10_10.html`: Histórico de alinhamento da Pré-Sprint.
  * `docs/referencia_estudo/`:
    * [`docs/referencia_estudo/GUIA_ESTUDOS_POSTGIS_E_DADOS_ESPACIAIS_LTD.md`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/referencia_estudo/GUIA_ESTUDOS_POSTGIS_E_DADOS_ESPACIAIS_LTD.md): **Guia Mestre de Estudos: PostgreSQL, PostGIS & Modelagem Espacial Indoor** — Roteiro de estudos do zero ao avançado para o Tech Lead, com DDL de campus, queries espaciais, exportação direta em GeoJSON (Cenário B) e prompt pedagógico para o NotebookLM.
    * `plantas_parangaba/`: Pranchas DWG/PDF oficiais de combate a incêndio (`PL01` a `PL07`), plantas baixas e catálogo de salas arquivados com segurança para apoio ao mapeamento.

---

## 3. Identidade Visual Oficial & Diretrizes de Acessibilidade (Dark Nativo)

Referência visual alinhada ao LTD Estácio Parangaba com calibração Dark WCAG AAA:

* **Paleta Dark Confortável (Padrão de Geração):**
  * `--bg-base`: `#0c0d12` (Fundo escuro profundo para alívio visual)
  * `--bg-surface`: `#141722` (Superfície dos cards)
  * `--bg-surface-elevated`: `#1b1f2e` (Cards elevados e modais)
  * `--text-primary`: `#f8fafc` (Contraste 14.5:1 com o fundo — Nível AAA)
  * `--text-secondary`: `#94a3b8` (Contraste 7.2:1 — Nível AAA)
  * `--brand-accent`: `#39bfa3` / `#4ee0c2` (Acento verde turquesa institucional calibrado)
  * `--focus-ring`: `#38bdf8` (Anel de foco de alto contraste universal)

---

## 4. Stack e Restrições Técnicas (Sprint 1 — Homologada em 27/10/2026 e Atualizada em 31/10/2026)

* **Tecnologias Unificadas:** HTML5 semântico, CSS3 puro, JavaScript nativo (ESM), PostgreSQL, PostGIS, OpenLayers e GeoLibre/geolib.
* **Runtime & Toolchain Oficial:** Bun (v1.4+) — execução ultrarrápida, substituição do npm, testes automatizados e linters.
* **Ambiente de Desenvolvimento Padronizado:** Docker Desktop integrado ao WSL2 no Windows (wsl --install no PowerShell como admin + reboot) ou Bun nativo para paridade entre todos os desenvolvedores.
* **Arquitetura de Dados (Cenário B):** O PostGIS local do Tech Lead exporta o GeoJSON canônico para o repositório web; os computadores dos demais colegas NÃO precisam de banco de dados instalado, mantendo a aplicação 100% offline.
* **Resiliência Offline & Cache Local da Planta (Requisito Crítico — 31/10/2026):** Devido à ausência de sinal de Wi-Fi e áreas cegas no piso térreo e laboratórios isolados do Bloco D da Unidade Parangaba, o carregamento dos ativos vetoriais (SVG/GeoJSON leve) adota cache agressivo no navegador (Cache Storage / Service Worker) no primeiro acesso, prevenindo pane na navegação durante o trânsito do usuário.
* **Navegação Contextual via QR Code:** O QR Code fixado nas salas já injeta parâmetros de contexto na URL (?polo=parangaba&bloco=...&loc=...), direcionando automaticamente o mapa para a unidade correta e eliminando triagem manual pelo aluno. A seleção manual de campus só é solicitada em caso de acesso direto à raiz do site sem parâmetros.
* **🛑 Trava Formal de Codificação (Quality Gate Mandatório):** A codificação de produto está formalmente bloqueada até a finalização da documentação, organização dos requisitos mínimos no GitHub Projects e validação individual dos ambientes locais (prazo: 01/11/2026).
* **Visualização:** V1 em mapa vetorial 2D via OpenLayers com seletor de pavimentos (Térreo, 1º e 2º pavimentos). 3D expressamente postergado para ciclos futuros.
* **Algoritmo:** Grafo direcionado ponderado com busca de menor caminho via Dijkstra determinístico com filtro PCD mandatório (sem escadas).

---

## 5. Status Atual de Entregas & Esteira de Qualidade (Atualizado em 12/11/2026)

* **Branches Temáticas & Pull Requests:**
  * [PR #13](https://github.com/LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus/pull/13) — `feat(core,ci): integrar camadas geolibre v2, dijkstra multi-andar pcd e esteira dupla de ci` (Branch `feat/ci-duplo-governanca-e-http-semantico`, CI verde com 2 esteiras — **aguardando merge na `main`**).
  * [PR #12](https://github.com/LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus/pull/12) — Fechada (`CLOSED`) e consolidada integralmente dentro da PR #13 para evitar conflitos de squash/merge.
  * `origin/feature/front-end` — Branch de desenvolvimento da interface Vite/OpenLayers (Victor Valentim), a ser sincronizada com a `main` após o merge da PR #13.
* **Assignee & Reviewer:** `@HermesonAlessandro` (Liderança e articulação LTD)
* **Entregas Concluídas & Auditadas (Baseline v2):**
  * **Topologia GeoLibre v2:** 15 estruturas, 75 corredores base e 69 nós navegáveis (Bloco C 1 andar, Ala Esquerda 2 andares, Estacionamentos 1 e 2, Rampa PCD 2 eliminando o Gap da Cantina).
  * **Motor Multi-Andar PCD:** Dijkstra determinístico com tupla de estado `(noId, pavimento)` em `packages/core/dijkstra.js`. Bloqueio estrito de escadas para trocas verticais de andar sem isolar salas dos Blocos E e H no mesmo andar.
  * **HTTP Semântico (`server.js`):** Resposta `404 Not Found` padronizada em JSON (`{ erro, status: 404 }`) para recursos inexistentes, eliminando mascaramento com HTML 200.
  * **Autonomia Estrutural:** Gerador de camadas `gerar_camadas.js` 100% autocontido no Git (zero path traversal `../../../../`).
  * **Suíte de Contratos Arquiteturais (`tests/architecture-contracts.test.js`):** 10 testes cobrindo HTTP Semântico, Isomorfismo do Core (zero dependência de Node/DOM) e contratos de retorno.
  * **Suíte Completa de Testes:** 25/25 testes passando com 1.558 asserções em ~95-120ms.
  * **Esteira Dupla de CI no GitHub Actions:**
    * **Esteira 1 (Quality Gate Base):** Execução em 13s com Prettier, ESLint e Bun test.
    * **Esteira 2 (Auditoria Geral & Painel de Liderança):** Execução em 32s com varredura geral de segurança, build do container Docker (`docker build`), Smoke Test HTTP e emissão de Painel de Governança para o Tech Lead e Gestão via `$GITHUB_STEP_SUMMARY`.
* **Consolidação v3 & Próximos Passos (11–12/11/2026):**
  * **Validação de Campo 9/9 + Catálogo Oficial (`lista_de_salas.pdf`):** Topologia de 3 andares validada com a Isabelle, 26 laboratórios/setores oficiais incorporados (incluindo `1E02`/`2E02`, `1H101`/`2H101`, `H102` Anatomia Sintética, `E07` Área Técnica Laboratorial, `NTI`, `NAE`) e regra de **numeração pura** definida para todas as demais salas numeradas (removendo nomes supostos da v2).
  * **Regras Verticais PCD Refinadas:** `Elevador Norte Bloco H` restrito a `1↔2` (sem Térreo); `Rampa da Cantina` restrita a `0→1`; `Rampa NTI` cobrindo `0↔1↔2`; `Ala da Secretaria (1º Andar)` isolada com acesso exclusivo via `Elevador/Escadas LTD (0↔1)`.
  * **Congelamento Temporário de Código (`v3`):** Nenhuma alteração de código ou banco foi aplicada em `Projeto-Tour-Virtual-pelo-Campus` para manter a PR #13 limpa; aguardando retorno da **planta reformulada (Isabelle)** e das **coordenadas GeoJSON atualizadas (Yuri)** para iniciar a migração v3 e, na sequência, o mapeamento do **Polo Via Corpvs**.
  * **Referência Completa:** Ver [`docs/ESPECIFICACAO_CONSOLIDADA_CAMPUS_PARANGABA_V3.md`](file:///c:/Users/paulo/workspace/dev/estudos/tuor-estacio-ltd/docs/ESPECIFICACAO_CONSOLIDADA_CAMPUS_PARANGABA_V3.md).

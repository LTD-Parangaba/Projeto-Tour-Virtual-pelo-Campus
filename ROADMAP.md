# ROADMAP — Projeto Tour Virtual pelo Campus

## Estrutura das Fases e Sprints (Ciclo LTD Estácio Ceará)

---

### Fase 0: Pré-Sprint (Pesquisa de Campo, Topologia & Requisitos) — 🟢 Concluída (10/10/2026)

- **Objetivo:** Escuta ativa da comunidade acadêmica, mapeamento topológico preliminar dos pontos críticos de desorientação no campus Parangaba e consolidação dos acordos de trabalho da equipe.
- **Atividades Executadas:**
  - ✅ Realização da Reunião de Alinhamento e Conclusão da Pré-Sprint (10/10/2026).
  - ✅ Mapeamento de campo macro do campus Parangaba via Google Earth (Blocos H, F, E, D, C, coordenações, praça, biblioteca e auditório).
  - ✅ Aplicação e análise preliminar do formulário de levantamento de requisitos com foco em calouros e laboratórios.
  - ✅ Diagnóstico de conectividade no campus e decisão por arquitetura ultraleve (Vanilla JS / PWA / Modo Texto de emergência).
  - ✅ Descarte técnico de geolocalização via GPS indoor (devido a imprecisão de 30-50m e bloqueios físicos) e confirmação de ancoragem por QR Codes.
  - ✅ Decisão de escopo da V1: visualização 2D leve (planta/vetor SVG e seletor de andares) priorizando acessibilidade; 3D postergado para V2/V3.
  - ✅ Estruturação da governança do projeto via GitHub Projects (Kanban: Backlog, Ready, In Progress, Done) e branches secundárias com PRs.

---

### Fase 1: Sprint 1 Oficial (Fundação Geoespacial & Estudos Guiados) — 🟢 Fundação Geoespacial v3 & Core Homologados (Atualizado em 19/11/2026)

- **Objetivo:** Domínio da nova fundação geoespacial simplificada (KISS/YAGNI), setup padronizado de ambientes locais e nivelamento técnico da equipe para a banca examinadora do LTD.
- **Cadência Semanal Fixada (Agendamento Oficial via Google Agenda):**
  - **Terça-feira (14h00):** Reunião semanal de alinhamento técnico, decisão de escopo com coordenação e refinamento dos requisitos mínimos no backlog.
  - **Sábado (09h00 / Manhã):** Reunião de fechamento semanal, avaliação dos estudos individuais e resolução de impedimentos.
- **Atividades Práticas & Divisão Nominal:**
  - **Setup e Validação de Ambiente Local (Toda a Equipe):** Conclusão e teste obrigatório do ambiente de desenvolvimento (Bun, Git, WSL2) até **01/11/2026 (Domingo)** com base no tutorial gravado pelo Tech Lead.
  - **PostgreSQL + PostGIS (Paulo Henrique / Tech Lead):** ✅ Modelagem espacial do campus v3 no PostGIS (`docker-compose.db.yml`), ingestão ACID (`ingest.js`) e exportação estática canônica (`export.js` -> `apps/web/public/data/` com `p0`, `p1`, `p2`, `09_rotulos_blocos` e grafos JSON), arquitetura offline-first e esteira dupla de CI/Governança.
  - **Modelagem Espacial em Camadas (Yuri Andrade / Yuri Lima):** ✅ Construção da planta v3 em **10 camadas independentes (`00` a `09`)** no GeoLibre (`19` polígonos estruturais, `233` segmentos de corredores nó-a-nó e `225` nós navegáveis com `0` arestas sintéticas `AUTO-*`); integração de `packages/core/snapping.js` (`geolib` / Haversine / `findNearest`) e `packages/data/layers.js`.
  - **Interface Web & Cartografia 2D (Hermeson Alessandro, Isabelle Lara e Victor Valentim):** Renderização vetorial dos pavimentos via OpenLayers (HTML/CSS/JS) consumindo o GeoJSON canônico de forma simultânea com suporte a cache cliente.
  - **Motor Algorítmico & Design MVP (Victor Valentim):** ✅ Concepção do design do MVP e motor `packages/core/dijkstra.js` multi-andar determinístico com filtro PCD, isolamento da Ala da Secretaria no 1º andar e cache `WeakMap`.
  - **Levantamento de Requisitos e Formulário:** Desbloqueio técnico do formulário e divulgação presencial assistida com o corpo docente (Professores Matias, Daniele e Abraão) para impulsionar respostas.
  - **🟢 Quality Gate & CI Duplo:** Fundação de dados (`packages/data/`), motor (`packages/core/`) e 25 testes automatizados (`tests/`) homologados nas duas esteiras do GitHub Actions.

---

### Fase 2: Sprint 2 (Aplicação das Stacks, Vetor 2D & Expansão de Dados) — ⚪ Planejada

- **Objetivo:** Com a lógica de grafos consolidada, implementar visualização gráfica em vetor 2D e expandir o mapeamento.
- **Atividades Práticas:**
  - Continuidade da análise dos feedbacks dos alunos e refinamento dos pontos críticos.
  - Construção de mapa interativo em vetor 2D (SVG) destacando as rotas traçadas em tempo real.
  - Seletor de andares (Térreo, 1º e 2º pavimentos).
  - Mapeamento dos desníveis verticais específicos (rampas, escadas e elevadores acessíveis).
  - Expansão da modelagem para cobrir integralmente ambos os polos (Parangaba e Centro).

---

### Fase 3: Sprint 3 (Navegação Multi-Andares & Instruções Passo a Passo) — ⚪ Planejada

- **Objetivo:** Representação visual contínua das rotas entre diferentes pavimentos e geração de instruções textuais assistidas.
- **Entregas:**
  - Transição de andares na visualização de rotas.
  - Painel de instruções passo a passo ("Suba a rampa do bloco E", "Vire à esquerda no corredor 100").
  - Modo texto de emergência com consumo de banda mínimo para áreas de sinal fraco.

---

### Fase 4: Sprint 4 (PWA Offline-First & Infraestrutura de Campus) — ⚪ Planejada

- **Objetivo:** Integração completa no ambiente físico do campus e garantia de funcionamento offline.
- **Entregas:**
  - Configuração de Service Workers para cache de assets e dados do grafo (Progressive Web App - PWA).
  - Geração e teste dos QR Codes físicos em pontos de decisão do campus.
  - Validação formal com a coordenação de polo para validação de sinalização.

---

### Fase 5: Sprint 5 (Testes Reais em Campo & Relatório Final LTD) — ⚪ Planejada

- **Objetivo:** Validação com alunos reais e fechamento do ciclo do projeto.
- **Entregas:**
  - Testes de usabilidade e acessibilidade com alunos calouros e usuários com mobilidade reduzida.
  - Coleta de métricas de tempo de wayfinding antes e depois da solução.
  - Elaboração do relatório técnico final e apresentação de encerramento do Laboratório de Transformação Digital.

---

## 🎯 Especificação Oficial de GitHub Milestones (Alinhamento LTD)

A tabela abaixo define os **Milestones oficiais** para configuração direta no repositório do GitHub (`Issues > Milestones`), espelhando com fidelidade a esteira de entregas e critérios da banca do LTD:

| Milestone | Título Oficial                                                             |  Data Limite (Due Date)   | Entregáveis Críticos (Definition of Done)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| :-------: | :------------------------------------------------------------------------- | :-----------------------: | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|  **M1**   | **Sprint 1 — Fundação Geoespacial & Algoritmo de Menor Caminho**           |    **Novembro / 2026**    | • Setup de ambientes locais concluído por toda a equipe (01/11/2026)<br>• Base de dados espacial (PostGIS local) e geração do mock canônico em GeoJSON (Cenário B)<br>• Estrutura de visualização com OpenLayers, testes geométricos (geolib) e cache offline para áreas de sombra de rede (Bloco D e Térreo)<br>• Algoritmo de Dijkstra determinístico com filtro PCD (rotas sem escadas)<br>• Captura de contexto por QR Code via URLSearchParams<br>• Gate de codificação condicionado à validação de docs e ambientes<br>• Defesa técnica alinhada perante a banca |
|  **M2**   | **Sprint 2 — Renderização Cartográfica OpenLayers & Camadas de Pavimento** |    **Dezembro / 2026**    | • Mapa vetorial renderizado no OpenLayers consumindo GeoJSON dos pavimentos<br>• Seletor dinâmico de pavimentos (Térreo, 1º e 2º andares)<br>• Snapping do clique do usuário com `geolib` (`findNearest`)<br>• Modelagem de transições verticais (escadas, rampas e elevadores)                                                                                                                                                                                                                                                                                        |
|  **M3**   | **Sprint 3 — Wayfinding Vertical & Instruções Passo a Passo**              |    **Janeiro / 2027**     | • Navegação contínua entre múltiplos andares com indicação clara de transição<br>• Painel de instruções assistidas ("Suba a rampa do bloco E...")<br>• Modo texto de emergência para áreas com sinal de rede fraco                                                                                                                                                                                                                                                                                                                                                     |
|  **M4**   | **Sprint 4 — PWA Offline-First & Infraestrutura de QR Codes**              |    **Janeiro / 2027**     | • Progressive Web App com Service Workers e cache offline dos dados estáticos GeoJSON<br>• Operação autônoma sem dependência de internet móvel<br>• Geração e validação dos QR Codes físicos em pontos de decisão do campus                                                                                                                                                                                                                                                                                                                                            |
|  **M5**   | **Sprint 5 — Validação em Campo & Recepção dos Calouros 2027.1**           | **07 / Fevereiro / 2027** | • Testes práticos com alunos calouros e usuários com mobilidade reduzida (PCD)<br>• Salvaguarda: testes físicos de QR Codes condicionados à prévia validação de protótipo com o Prof. Abraão Henrique<br>• Métricas de tempo de deslocamento no campus Parangaba<br>• Relatório executivo final de encerramento do projeto no LTD                                                                                                                                                                                                                                      |

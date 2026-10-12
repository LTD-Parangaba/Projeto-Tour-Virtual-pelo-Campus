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

### Fase 1: Sprint 1 Oficial do PDF (Base Funcional & Estudos Guiados) — 🟡 Largada Oficial: Terça-feira (13/10/2026)

- **Objetivo:** Cumprimento rigoroso da Trilha 04 do PDF do LTD, garantindo que toda a equipe compreenda a regra de negócio e apresente com segurança perante a banca avaliadora.
- **Cadência Semanal Fixada:**
  - **Terça-feira (~11h00, pós-reunião geral LTD):** Reunião rápida (< 30 min) de planejamento, definição das issues da Sprint no GitHub Projects e atribuição de tarefas conforme afinidades técnicas.
  - **Sábado (16h00):** Reunião de alinhamento semanal, revisão de entregas, resolução de impedimentos e geração do relatório para a gestão.
- **Atividades Práticas:**
  - Organização do repositório oficial no GitHub com estrutura de monorepo modular desacoplado (`apps/web`, `packages/core`, `packages/data` e `docs/`).
  - Distribuição das frentes técnicas na reunião de alinhamento de terça-feira (`apps/web` para interface, `packages/core` para Dijkstra, `packages/data` para topologia).
  - Implementação da versão funcional com HTML5, Vanilla CSS e JavaScript puro (leitura de parâmetros de URL e menor caminho com Dijkstra para o campus Parangaba).
  - Modelagem dos dados do campus em JSON estruturado (nós, arestas, pesos em metros e tags de acessibilidade).
  - Documentação no `README.md` detalhada e compreensível para nivelar o conhecimento de todos os membros.
  - Ensaio coletivo da apresentação de 5 minutos com todos os 4 integrantes falando perante a banca do Dia 7.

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

| Milestone | Título Oficial                                                      | Data Limite (Due Date) | Entregáveis Críticos (Definition of Done)                                                                                                                                                                                                                                                                                                                                                                                                         |
| :-------: | :------------------------------------------------------------------ | :--------------------: | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
|  **M1**   | **Sprint 1 — Estudos Guiados & Algoritmo de Menor Caminho**         |     **17/10/2026**     | • Monorepo limpo e governança automatizada via Bun/Docker<br>• SPA web leve em HTML/CSS/DOM sem frameworks pesados<br>• Captura de origem por QR Code via `URLSearchParams`<br>• Modelagem do campus Parangaba em JSON estruturado<br>• Algoritmo de Dijkstra didático com filtro mandatório PCD (rotas acessíveis sem escadas)<br>• README com as 8 perguntas conceituais do LTD<br>• Defesa ao vivo de 5 minutos com todos os 4 membros falando |
|  **M2**   | **Sprint 2 — Prototipação & Planta Vetorial 2D (Campus Parangaba)** |     **24/10/2026**     | • Mapa vetorial interativo em SVG destacando rotas<br>• Seletor dinâmico de pavimentos (Térreo, 1º e 2º andares)<br>• Protótipo navegável no Figma validado com calouros<br>• Modelagem de nós verticais (escadas, rampas e elevadores)                                                                                                                                                                                                           |
|  **M3**   | **Sprint 3 — Wayfinding Vertical & Expansão de Polos**              |     **31/10/2026**     | • Navegação contínua entre múltiplos pavimentos<br>• Painel de instruções passo a passo ("Suba a rampa...")<br>• Modo texto de emergência para conexões oscilantes<br>• Expansão da malha topológica para inclusão do Polo Centro                                                                                                                                                                                                                 |
|  **M4**   | **Sprint 4 — PWA Offline-First & Infraestrutura Física**            |     **07/11/2026**     | • Progressive Web App com Service Workers e cache local<br>• Operação autônoma sem dependência de internet móvel<br>• Placas físicas de QR Code testadas em pontos de decisão do campus<br>• Validação formal com a coordenação de polo                                                                                                                                                                                                           |
|  **M5**   | **Sprint 5 — Testes Reais em Campo & Banca Final LTD**              |     **14/11/2026**     | • Testes de campo com alunos calouros e testes PCD<br>• Métricas comparativas de tempo de deslocamento<br>• Relatório técnico final consolidado da Trilha 04<br>• Apresentação de encerramento na banca final do LTD                                                                                                                                                                                                                              |

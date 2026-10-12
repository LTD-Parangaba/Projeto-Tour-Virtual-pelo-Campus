# Plano de Ação Executivo: Tour Virtual pelo Campus

**Instituição:** Laboratório de Transformação Digital (LTD) — Estácio Ceará  
**Unidade:** Campus Parangaba  
**Projeto:** Tour Virtual pelo Campus (Wayfinding Indoor via QR Code)  
**Trilha:** Trilha 04 — Estudos Guiados (Sprint 1)  
**Ciclo:** Outubro a Novembro de 2026  
**Repositório Oficial:** [`LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus`](https://github.com/LTD-Parangaba/Projeto-Tour-Virtual-pelo-Campus)

---

## 1. Diagnóstico do Problema & Decisões Técnicas de Arquitetura

### 1.1. Contexto e Diagnóstico Real

A análise de campo e os dados do formulário com alunos demonstraram que o início de cada semestre gera severa desorientação espacial para novatos e visitantes. O ponto crítico de maior confusão relatado são os **Laboratórios** (informática e saúde). Paralelamente, identificou-se que a rede Wi-Fi e os dados móveis no campus apresentam **instabilidade severa e zonas de sombra** em corredores e subsolos.

### 1.2. Diretrizes Técnicas Mandatórias da Solução (V1)

1. **Arquitetura Web Ultraleve:** Solução desenvolvida em HTML5, Vanilla CSS e JavaScript puro (ES6+), mantendo o pacote inicial abaixo de **50 KB**, garantindo abertura em menos de 2 segundos.
2. **Descarte Definitivo de GPS Indoor:** O sinal de satélite civil possui margem de erro entre 30 e 50 metros em ambientes cobertos, sofrendo bloqueio por lajes e alvenaria. Toda a ancoragem espacial é realizada por **QR Codes físicos estáticos** posicionados em pontos de decisão.
3. **Leitura via Parâmetros de URL:** A leitura do QR Code injeta o ponto de origem diretamente na Query String (`index.html?polo=parangaba&origem=portaria_principal`), dispensando cadastros ou downloads.
4. **Visualização 2D Vetorial Leve:** O MVP adota navegação 2D limpa com seletor de andares (Térreo, 1º e 2º pavimentos). A modelagem 3D foi expressamente postergada para a V2/V3 para não comprometer a performance em conexões lentas.
5. **Modo Texto de Emergência:** A aplicação gera uma instrução passo a passo em texto puro, permitindo orientação mesmo em casos de pane no carregamento visual.

---

## 2. Estrutura do Projeto & Matriz de Frentes Técnicas

A equipe é composta por 4 desenvolvedores/pesquisadores e 1 representante de gestão do LTD. A distribuição nominal definitiva de quem assume formalmente cada frente técnica será oficializada em conjunto na reunião de alinhamento da Sprint 1 na terça-feira.

| Frente Técnica / Interface         | Módulo no Repositório    | Escopo & Entregas Obrigatórias                                                                                                                                                   |
| :--------------------------------- | :----------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Interface Web & UX**             | `apps/web`               | Interface responsiva mobile-first (HTML5/CSS3), captura de eventos do DOM, garantia de contraste (WCAG AAA), modo de rotas em texto de emergência e testes de carregamento leve. |
| **Motor Algorítmico & Roteamento** | `packages/core`          | Implementação do Algoritmo de Dijkstra puro, cálculo de menor caminho, filtro de acessibilidade para rotas sem escadas (PCD) e parse de Query Params da URL.                     |
| **Topologia & Dados de Campo**     | `packages/data`          | Levantamento físico e topológico do campus Parangaba, catálogo de nós de decisão, medição de distâncias em metros e estruturação da matriz em JSON.                              |
| **Tech Lead & Governança**         | Raiz / Tooling / CI      | Arquitetura geral do monorepo, governança do repositório, pipeline no GitHub Actions, orquestração do Kanban e mentoria técnica aos membros.                                     |
| **Gestão LTD & Articulação**       | Governança Institucional | Articulação com a coordenação geral do LTD (Prof. Abraão / Melvi), viabilização de testes físicos e autorização institucional para afixação de QR Codes.                         |

**Integrantes da Trilha:** Paulo Henrique, Isabelle Lara, Victor Valentim, Yuri Andrade e Ítalo Lima.

---

## 3. Cronograma de Ação por Fases (Sprints 0 a 5)

- **Fase 0: Pré-Sprint (05/10 a 10/10) — 🟢 Concluída:** Levantamento de dados, formulário de calouros, mapeamento no Google Earth e definição da arquitetura V1.
- **Sprint 1: Base Funcional & Dijkstra (13/10 a 17/10) — 🟡 Atual:** Cumprimento da Trilha 04 do PDF do LTD.
  - **Terça-feira (13/10):** Reunião de largada pós-LTD (~11h), abertura de issues e distribuição de tarefas no GitHub Projects.
  - **Quarta-feira (14/10):** Validação dos nós e arestas de Parangaba em formato JSON (`parangaba.json`).
  - **Quinta-feira (15/10):** Testes e refinamento do algoritmo de Dijkstra e captura de Query Params da URL.
  - **Sexta-feira (16/10):** Interface responsiva mobile-first com paleta LTD e modo texto.
  - **Sábado (17/10):** Reunião de fechamento da Sprint (16h), ensaio de 5 minutos com todos os 4 membros e relatório semanal para a gestão.
- **Sprint 2: Mapa Vetorial 2D (20/10 a 24/10) — ⚪ Planejada:** Visualização interativa em vetor SVG destacando trajetos e seletor de pavimentos.
- **Sprint 3: Wayfinding Vertical (27/10 a 31/10) — ⚪ Planejada:** Navegação contínua entre andares (escadas, rampas e elevadores) e instruções passo a passo detalhadas.
- **Sprint 4: PWA Offline-First (03/11 a 07/11) — ⚪ Planejada:** Cache local via Service Workers para navegação 100% offline e testes com placas físicas de QR Code.
- **Sprint 5: Testes Reais & Encerramento (10/11 a 14/11) — ⚪ Planejada:** Validação com alunos em campo, auditoria de acessibilidade para PCD e relatório final do LTD.

---

## 4. Matriz de Riscos & Planos de Mitigação

1. **Instabilidade de Conexão no Campus:** Aplicação ultraleve (<50 KB), modo de rota em texto puro de emergência e suporte PWA offline na Sprint 4.
2. **QR Code Danificado ou Ilegível:** Seletor manual na interface permitindo escolher a origem caso a câmera ou o código falhe.
3. **Desnível Técnico na Equipe:** Sessões de pair programming, tutoria assistida por IA e divisão equilibrada de tarefas pelo Tech Lead.
4. **Desvio de Escopo por Tecnologias Externas:** Foco rigoroso na entrega web estática da Trilha 04 exigida pela banca avaliadora, tratando iniciativas em outras linguagens como referência secundária.

---

## 5. Rituais e Critérios de Conclusão (Definition of Done — DoD)

- **Rituais Semanais:**
  - **Terças-feiras (~11h00):** Planejamento rápido (< 30 min) para definição das metas da Sprint.
  - **Sábados (16h00):** Fechamento (< 45 min) para revisão dos incrementos e elaboração do relatório semanal.
  - **Dailies Assíncronas:** Acompanhamento regular no canal do Discord da equipe.
- **Critérios DoD (Sprint 1):**
  - Zero dependências externas pesadas (funciona em qualquer navegador moderno ou via Live Server).
  - Responsividade testada de 360px a 1440px.
  - Contraste de cores em conformidade com WCAG AAA sobre a paleta oficial do LTD.
  - Cálculo exato do menor caminho com suporte a rotas acessíveis (PCD).
  - Apresentação cronometrada de 5 minutos com a participação de todos os 4 integrantes.

---

## 6. Documentação Correlata & Fundamentação Teórica

Para aprofundamento das decisões e do planejamento estratégico do projeto, consulte os documentos integrados:

- 📚 **Pesquisa & Modelagem Teórica:**
  - [`docs/pesquisa/PESQUISA.md`](./pesquisa/PESQUISA.md): Modelagem matemática do grafo $G = (V, E, w)$, matriz topológica de Parangaba e diretrizes de acessibilidade PCD.
  - [`docs/pesquisa/LTD_Sprint_1_Estudos_Guiados.pdf`](./pesquisa/LTD_Sprint_1_Estudos_Guiados.pdf): Cartilha oficial da Trilha 04 do LTD Estácio contendo os requisitos pedagógicos da Sprint 1 e a banca avaliadora.
- 🤝 **Reuniões & Alinhamentos da Pré-Sprint:**
  - [`docs/reunioes/DOCUMENTACAO_TRANSCRICAO_2026-10-10.md`](./reunioes/DOCUMENTACAO_TRANSCRICAO_2026-10-10.md): Registro analítico detalhado com a deliberação dos 8 eixos temáticos debatidos pela equipe (mapeamento, formulário, descarte de GPS, modo texto).
  - [`docs/reunioes/ATA_REUNIAO_2026-10-10.md`](./reunioes/ATA_REUNIAO_2026-10-10.md): Ata formal de encerramento da Pré-Sprint e formalização da equipe.
- 📋 **Governança & Esteira de Envio:**
  - [`docs/PLANO_ENVIO_KANBAN.md`](./PLANO_ENVIO_KANBAN.md): Modelo Kanban no GitHub Projects (Multi-Views, MoSCoW, DoR, DoD e Docker).

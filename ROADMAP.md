# 🗺️ ROADMAP — Projeto Tour Virtual pelo Campus

> **Instituição:** Laboratório de Transformação Digital (LTD) — Estácio Ceará  
> **Trilha 04:** Wayfinding Indoor, Cartografia 2D & Acessibilidade Universal  
> **Coordenação Geral:** Prof. Abraão Henrique  
> **Tech Leader:** Hermeson Alessandro Melo de Sousa

---

## 📌 Visão Geral das Fases & Sprints

|    Fase    | Nome                                              |     Status      | Foco Principal                                                                             |
| :--------: | :------------------------------------------------ | :-------------: | :----------------------------------------------------------------------------------------- |
| **Fase 0** | Pré-Sprint (Pesquisa, Topologia & Requisitos)     |  🟢 Concluída   | Levantamento de campo, requisitos e decisão de ancoragem por QR Code                       |
| **Fase 1** | Fundação Geoespacial & Cartografia Base           |  🟢 Concluída   | Setup local (Bun/Docker), PostGIS/GeoJSON (Cenário B) e base OpenLayers                    |
| **Fase 2** | Renderização Multiandar, Rotas PCD & Multi-Campus | 🟡 Em Andamento | Navegação Térreo/1º/2º, filtro PCD, Via Corpvs, contrato GeoLibre e calibração `EPSG:4326` |
| **Fase 3** | Instruções Passo a Passo, Voz & Modo Emergência   |  ⚪ Planejada   | Painel de direções textuais, voz nativa offline (`speechSynthesis`) e modo texto leve      |
| **Fase 4** | PWA Offline-First, GPS Híbrido & QR Codes         |  🟡 Antecipada  | Service Workers (Onda 1), GPS Híbrido Offline-First (Onda 2) e validação de QR Codes       |
| **Fase 5** | Validação em Campo & Recepção dos Calouros 2027.1 |  ⚪ Planejada   | Testes reais sem Wi-Fi com calouros/PCD, UX externa e relatório executivo final            |

---

## 🧭 Detalhamento por Fase

### Fase 0: Pré-Sprint (Pesquisa de Campo, Topologia & Requisitos) — 🟢 Concluída (10/10/2026)

- **Objetivo:** Escuta ativa da comunidade acadêmica, mapeamento topológico preliminar dos pontos críticos de desorientação no campus Parangaba e consolidação dos acordos de trabalho.
- **Entregas Realizadas:**
  - ✅ Reunião de Alinhamento e Conclusão da Pré-Sprint (10/10/2026).
  - ✅ Mapeamento macro do campus Parangaba (Blocos H, F, E, D, C, coordenações, praça, biblioteca e auditório).
  - ✅ Aplicação de formulário de requisitos com foco em calouros, laboratórios e acessibilidade.
  - ✅ Descarte técnico de GPS indoor (margem de erro de 30–50m) e adoção definitiva de ancoragem via **QR Codes + `URLSearchParams`**.
  - ✅ Definição do escopo V1 em cartografia 2D leve com prioridade em acessibilidade (3D postergado para V2/V3).
  - ✅ Estruturação do fluxo no GitHub Projects e padrão de branches com Pull Requests.

---

### Fase 1: Fundação Geoespacial & Protótipo Cartográfico — 🟢 Concluída

- **Objetivo:** Consolidar a arquitetura modular com **Vite + OpenLayers + GeoJSON (Cenário B)**, padronizar o ambiente da equipe (Bun/Docker) e entregar a primeira renderização interativa do campus Parangaba.
- **Atividades & Divisão de Frentes:**
  - **Tech Leader & Delegação de Tarefas e Realizações (Hermeson Alessandro):** Coordenação técnica das frentes, distribuição de demandas, acompanhamento das entregas e desenvolvimento da interface cartográfica web.
  - **Base de Dados Espacial & Infra (Paulo Henrique):** Modelagem espacial no PostgreSQL/PostGIS, cálculo de _centerlines_ (`ST_Length`), exportação canônica em GeoJSON (Cenário B offline-first), infraestrutura Docker e documentação base.
  - **Construção Esquelética dos Polos (Isabelle Lara):** Estruturação esquelética dos polos/campi (plantas base, blocos, pavimentos e pontos estruturais) e disponibilização organizada da base para o mapeamento detalhado.
  - **Modelagem Espacial em Camadas (Yuri Lima):** Organização do plano da estação em camadas independentes no GeoLibre (nomes, rótulos e entradas) e estudos de interpolação geométrica.
  - **Interface Cartográfica Web & Motor de Rotas (Hermeson Alessandro & Victor Valentim):** Implementação em `apps/web` com OpenLayers, carregamento das plantas GeoJSON reais (Térreo, 1º e 2º andares), seletor de origem/destino, busca rápida e cálculo de menor caminho com filtro PCD.

> [!NOTE]
> **Marco Alcançado:** A trava inicial de codificação foi superada com sucesso e o módulo `apps/web` já conta com protótipo funcional multiandar e roteamento PCD em desenvolvimento ativo.

---

### Fase 2: Expansão Multi-Campus, Polos & Refinamento Cartográfico — 🟡 Em Andamento

- **Objetivo:** Consolidar o mapeamento detalhado a partir das bases esqueléticas dos polos e expandir a cobertura do aplicativo para além do campus Parangaba.
- **Atividades Práticas:**
  - Recebimento das bases esqueléticas dos polos (Isabelle Lara) e mapeamento completo de salas, corredores e transições verticais.
  - Expansão da camada de dados GeoJSON para a unidade **Via Corpvs** (`apps/web/public/data/viacorpvs/`) e demais polos previstos em `apps/web/src/campuses.js`.
  - Refinamento do layout 60/30/10, responsividade mobile-first e precisão de projeção/snapping nas junções de corredores em `apps/web/src/routing.js`.
  - Extração progressiva de lógica pura para `packages/core` e catálogos para `packages/data` conforme necessidade de reuso.

---

### Fase 3: Navegação Assistida & Instruções Passo a Passo — ⚪ Planejada

- **Objetivo:** Traduzir a rota geométrica traçada no mapa em orientações textuais claras e acessíveis para o usuário em deslocamento.
- **Entregas Previstas:**
  - Painel de instruções passo a passo (_"Siga pelo corredor do Bloco E"_, _"Utilize o Elevador Central até o 2º andar"_).
  - Modo texto de emergência com baixíssimo consumo de recursos para cenários de conectividade crítica.
  - Melhorias de acessibilidade para leitores de tela (WCAG).

---

> [!NOTE]
> **Diretriz Pós-MVP (ADR-0001):** A evolução de **GPS Híbrido Offline-First**, **PWA antecipado** e **Voz acessível (`speechSynthesis`)** foi formalizada em [`docs/adr/0001-gps-hibrido-offline-pwa-e-voz-acessivel.md`](docs/adr/0001-gps-hibrido-offline-pwa-e-voz-acessivel.md) e detalhada na [`SPEC Pós-MVP`](docs/SPEC_POS_MVP_GPS_PWA_ACESSIBILIDADE.html), mantendo operação 100% client-side sem APIs externas.

### Fase 4: PWA Offline-First, GPS Híbrido & Infraestrutura de QR Codes — 🟡 Antecipada (Onda 1–2)

- **Objetivo:** Garantir operação autônoma sem conexão ativa no campus, habilitando o modelo de **GPS Híbrido Assistido** em áreas abertas com transição segura para QR Codes dentro dos blocos.
- **Entregas Previstas:**
  - Configuração de Service Workers e Manifest (Onda 1) para cache offline completo do bundle e dos arquivos em `/data/`.
  - _(Talvez / Opcional de UX para Frontend - Victor):_ avaliar botão ou ícone discreto de instalação do PWA adaptado por sistema (`beforeinstallprompt` no Android e dica curta no iOS Safari), sem modal intrusivo na entrada via QR Code.
  - Módulo puro `packages/core/geolocalizacao.js` e voz offline acoplada em `apps/web/src/voz.js` (Onda 2) com filtro de precisão, _snapping_, corte da rota percorrida e congelamento seguro em área fechada, sob execução em trilha de estudo com IA pela **Isabelle Lara** e tutoria/inspeção técnica do **Paulo Henrique (PH)** a partir da coleta presencial de campo.
  - Geração em lote e validação dos QR Codes físicos para os pontos de decisão do campus.
  - Homologação formal da sinalização física junto à coordenação do LTD e direção da unidade.

---

### Fase 5: Validação em Campo & Recepção dos Calouros 2027.1 — ⚪ Planejada

- **Objetivo:** Validar a solução com usuários reais em ambiente acadêmico e consolidar os resultados do ciclo no LTD.
- **Entregas Previstas:**
  - Testes práticos de usabilidade e acessibilidade com calouros e usuários com mobilidade reduzida (PCD).
  - Coleta de métricas de tempo e assertividade de deslocamento antes e depois da solução.
  - Relatório técnico final e apresentação de encerramento do ciclo no Laboratório de Transformação Digital.

---

## 🎯 Especificação Oficial de GitHub Milestones

| Milestone | Título Oficial                                     |        Prazo Alvo         | Entregáveis Críticos (Definition of Done)                                                                                                                                                                                                                           |
| :-------: | :------------------------------------------------- | :-----------------------: | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
|  **M1**   | **Fundação Geoespacial & Protótipo Parangaba**     |    **Novembro / 2026**    | • Ambientes locais validados (Bun/Docker)<br>• Exportação GeoJSON (Cenário B) dos 3 andares de Parangaba<br>• Protótipo funcional em `apps/web` (Vite + OpenLayers) com roteamento multiandar e filtro PCD<br>• Captura de contexto via QR Code (`URLSearchParams`) |
|  **M2**   | **Construção Esquelética & Expansão Multi-Campus** |    **Dezembro / 2026**    | • Bases esqueléticas dos polos disponibilizadas para mapeamento<br>• Cobertura GeoJSON completa de **Parangaba** e **Via Corpvs**<br>• Refinamento do snapping de corredores e transições verticais                                                                 |
|  **M3**   | **Instruções Passo a Passo & Acessibilidade**      |    **Janeiro / 2027**     | • Painel de instruções textuais por trecho e transição de andar<br>• Modo texto de emergência para áreas de sombra de rede<br>• Validação de contraste e navegação por leitores de tela                                                                             |
|  **M4**   | **PWA Offline-First & Infraestrutura de QR Codes** |    **Janeiro / 2027**     | • Service Workers e cache offline completo dos arquivos GeoJSON<br>• Geração e validação dos QR Codes físicos (condicionada à aprovação prévia com o Prof. Abraão Henrique)                                                                                         |
|  **M5**   | **Validação em Campo & Calouros 2027.1**           | **07 / Fevereiro / 2027** | • Testes assistidos com calouros e usuários PCD<br>• Métricas comparativas de tempo de wayfinding<br>• Relatório executivo final do LTD                                                                                                                             |

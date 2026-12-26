# ADR-0001: Adoção de GPS Híbrido Offline-First, Antecipação de PWA e Voz Acessível (Pós-MVP)

- **Status:** Aprovado (Pré-Onda Pós-MVP — 22/12/2026)
- **Contexto:** Alinhamento entre Coordenação (Prof. Abraão Henrique), Gestão/Tech Leader (Hermeson Alessandro) e Liderança Técnica (Paulo Henrique) sobre a evolução Pós-MVP do Tour Virtual pelo Campus até **07/02/2027**.
- **Documento Técnico de Apoio:** [`docs/SPEC_POS_MVP_GPS_PWA_ACESSIBILIDADE.html`](../SPEC_POS_MVP_GPS_PWA_ACESSIBILIDADE.html)

---

## 1. Contexto e Problema

Na Pré-Sprint ([`ROADMAP.md`](../../ROADMAP.md)), o uso de GPS foi descartado devido à atenuação de sinal em concreto (erro de 15–50 m), ausência de detecção de pavimento (`Z`) em navegadores e instabilidade de Wi-Fi/dados móveis no Campus Parangaba.

Com a conclusão do MVP em `apps/web` (OpenLayers georreferenciado em `EPSG:4326 -> EPSG:3857`, motor `packages/core/dijkstra.js` multi-andar com filtro PCD e `508 KB` totais de dados estáticos no Cenário B), a coordenação solicitou a inclusão de **GPS funcional** na fase Pós-MVP, somada às frentes paralelas já ativas:

- Adequação e mapeamento do **Campus Via Corpvs**;
- Reformulação visual de camadas no **GeoLibre** (destaque de corredores, quinas e entradas);
- Evolução contínua de interface no **Frontend (`apps/web`)**;
- Adequação em modelo **PWA** e integração de **voz acessível**.

Ao mesmo tempo, existem restrições reais que não podem ser ignoradas:

1. O navegador não identifica andar (`Z`) via `navigator.geolocation` e sofre erro de 15–50 m dentro de blocos fechados.
2. Existe confiança estimada de **85%** no alinhamento geográfico atual (perímetro ancorado por satélite, mas corredores internos traçados manualmente, sujeitos a desvio de 3–12 m).
3. O teste de contrato em [`tests/architecture-contracts.test.js`](../../tests/architecture-contracts.test.js) atualmente proíbe qualquer ocorrência de `navigator.geolocation` no repositório.

---

## 2. Decisão Arquitetural

Fica aprovada a adoção do **Modelo de GPS Híbrido Offline-First**, mantendo o princípio **zero API online / zero backend de rotas**, estruturado em cinco decisões vinculantes:

1. **GPS Híbrido Assistido (Sem GPS Puro Indoor e Sem Beacons):**
   - O sistema utiliza `navigator.geolocation.watchPosition` apenas como sensor local no navegador, sem APIs externas, WebSockets ou servidor de rotas.
   - Em áreas abertas (portaria, pátio, estacionamentos), aplica filtro de qualidade (_Quality Gate_ por `accuracy`, _bounding box_ e velocidade máxima), suavização, projeção (_snapping_) no corredor da etapa ativa, corte progressivo da `LineString` já percorrida e recálculo local em `dijkstra.js` para desvios confirmados.
   - Ao entrar em blocos fechados com degradação de sinal, o marcador **congela no último ponto confiável**, preserva a trava explícita de pavimento e entrega o controle à ancoragem por **QR Code** e avanço manual de etapas.

2. **Antecipação Obrigatória do PWA (Onda 1):**
   - O Service Worker e o Manifest deixam de ser etapa tardia e passam para a **Onda 1**, garantindo _precache_ do bundle Vite e dos arquivos em `/data/` para abertura e recálculo de rotas sem rede após o primeiro acesso.
   - _Talvez (Ideia Opcional de UX para Frontend / Victor):_ avaliar a inserção de um botão ou ícone discreto para instalação do PWA adaptado ao sistema (`beforeinstallprompt` com 1 toque no Android/Chromium e instrução curta de Compartilhar + Tela de Início no iOS Safari), exibido apenas quando ainda não estiver em `standalone` e sem bloquear a abertura rápida via QR Code.

3. **Voz Acessível Nativa Offline (`pt-BR`):**
   - A narração será implementada via `window.speechSynthesis` nativa do navegador (100% offline e gratuita) combinada com regiões `aria-live="polite"`, acionada por eventos de rota (início de trecho, proximidade de rampa/elevador, recálculo e aviso de sinal fraco) e respeitando estritamente o filtro PCD.

4. **Contrato Espacial e Aferição em Campo (Parangaba + Via Corpvs):**
   - A reformulação visual do GeoLibre deve separar estilização (`styles.js`) das coordenadas de eixo central navegável (_centerlines_), preservando IDs e alinhamento `EPSG:4326`.
   - Antes de habilitar _snapping_ em produção, será realizada aferição física com celulares em pontos externos do Parangaba para corrigir eventuais desvios dos corredores manuais. O Via Corpvs deve nascer ancorado em coordenadas reais.

5. **Isolamento no Core e Atualização de Contrato de Testes:**
   - Toda a matemática pura (filtros, projeção e fatiamento de linha) residirá em `packages/core/geolocalizacao.js` (zero dependência de DOM/OpenLayers, testável no Bun).
   - O contrato em [`tests/architecture-contracts.test.js`](../../tests/architecture-contracts.test.js) será ajustado na Onda 2 para permitir `navigator.geolocation` exclusivamente no adaptador autorizado em `apps/web/`.

---

## 3. Plano de Execução em Ondas (Até 07/02/2027)

- **Pré-Onda (Atual):** Formalização deste ADR, atualização de [`ROADMAP.md`](../../ROADMAP.md), [`docs/GOVERNANCA.md`](../GOVERNANCA.md) e [`README.md`](../../README.md) e abertura do PR de alinhamento.
- **Onda 1 — Fundação Segura:** Implementação do PWA (`apps/web`), travamento do contrato GeoLibre/Via Corpvs em `EPSG:4326` e visita curta de aferição física em Parangaba.
- **Onda 2: GPS Híbrido + Voz Base (Execução em Estudo com IA):** Implementação acoplada do núcleo puro `packages/core/geolocalizacao.js`, ajuste de contrato em `tests/architecture-contracts.test.js`, integração no OpenLayers (`apps/web`) e módulo de voz offline (`apps/web/src/voz.js` + testes Bun), conduzida pela **Isabelle Lara** em modelo de aprendizado assistido por IA, consumindo os dados reais de campo e passando por tutoria e inspeção técnica prévia do **Paulo Henrique (PH)** (com proteção do `bun run check` e Playwright E2E) antes da revisão final do PR pelo Tech Leader (**Hermeson Alessandro**).
- **Onda 3 — Campo e Polimento:** Testes assistidos sem Wi-Fi no Parangaba (calouros e PCD), validação externa de design e ativação do GPS no Via Corpvs após aferição local.

---

## 4. Consequências e Riscos Aceitos

- **Positivas:** Atende à demanda da coordenação sem quebrar o modelo offline-first, sem custos de infraestrutura/APIs e sem repetir a sobrecarga de escopo que levou à descontinuação do _EstacioGo_.
- **Trade-offs:** Exige disciplina de sequência entre frentes (estabilizar contrato GeoLibre e base de UI antes de plugar GPS em `main.js`) e alinhamento explícito com a coordenação de que navegação por GPS dentro de blocos fechados de concreto depende de âncora QR ou confirmação manual de andar.

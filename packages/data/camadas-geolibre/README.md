# Documentação Técnica — Modelagem Espacial em Camadas v4 (GeoLibre & `geolib`)

**Autor:** Yuri Lima (`@yuri`) · Consolidação v4: Equipe LTD Parangaba  
**Frente:** Aplicação 2 — Modelagem Espacial em Camadas (GeoLibre) e Snapping Trigonométrico (`geolib`)  
**Projeto:** Tour Virtual e Mapa Interativo Indoor — Campus Estácio Parangaba (LTD — Estácio Ceará)

---

## 1. Visão Geral da Arquitetura em Camadas (`v4`)

Para garantir que o mapa interativo seja **modular, leve (zero sobrecarga no cliente) e 100% fiel ao campus real**, a geometria do Campus Parangaba está estruturada em **11 camadas GeoJSON independentes (`00` a `10`)**, separadas por **responsabilidade semântica** (diferenciando rotas transitáveis de cômodos/obstáculos) e por **pavimento** (`0` = Térreo, `1` = 1º Andar, `2` = 2º Andar), com **19 polígonos estruturais** (perímetro + 18 edificações/áreas/rampas), **93 polígonos individuais de salas**, **231 trechos de corredores segmentados nó-a-nó** e **223 nós navegáveis** (com zero arestas sintéticas `AUTO-*`):

| Arquivo                             | Camada (`properties.camada`) | Geometria    |   Pavimento    | Descrição                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| :---------------------------------- | :--------------------------- | :----------- | :------------: | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `00_base_campus.geojson`            | `estruturas`                 | `Polygon`    |   `0` (Base)   | **1 polígono de perímetro total** do Campus Estácio Parangaba (`andares: 3`).                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `01_estruturas_blocos.geojson`      | `estruturas`                 | `Polygon`    |   `0` (Base)   | **18 polígonos físicos**: blocos (`Ala Frontal`, `Ala Esquerda`, `Bloco C`, `Bloco D`, `Bloco E`, `Bloco F`, `Bloco H`, `Torre Central`, `Auditório`), `Praça Principal`, `Área de Mesas`, `Estacionamentos 1 e 2`, `Áreas Verdes 1 e 2` e `Rampas PCD 1, 2 e NTI/Bloco F`.                                                                                                                                                                                                                         |
| `02_corredores_centerlines.geojson` | `corredores`                 | `LineString` |  `0` (Térreo)  | **105 trechos de corredores** segmentados nas junções reais do Térreo, ramais de salas, acesso ao `NAE` (em frente ao `SEP`) e `Bebedouro (Bloco E)`, Rampa PCD 2, acessos aos estacionamentos e passagem inferior sob o Bloco H.                                                                                                                                                                                                                                                                   |
| `03_entradas_acessos.geojson`       | `entradas`                   | `Point`      | `0`, `1`, `2`  | **123 pontos de entrada, acessos verticais e junções**: QR Codes (`ENTRADA`, `ESTACIONAMENTO`, `PRAÇA`, `Pilar Bloco F`), conectores verticais por andar (`Escada Central 0/1/2`, `Rampa NTI 0/1/2`, `Rampa PCD 1 0/1`, `Elevador PCD / Escada NAE 0/1`, `Elevador H 1/2`) e junções de corredores (`tipo: 'intersecao'`).                                                                                                                                                                          |
| `04_rotulos_salas.geojson`          | `rotulos_salas`              | `Point`      |  `0` (Térreo)  | **44 ambientes e facilidades do Térreo**: `Matrícula`, `Hub de Carreiras`, `LPG`, `NPJ`, `LTD`, `NAE` (em frente ao `SEP`), `SEP`, `Cantina`, `Coordenação`, `Refeitório dos Professores`, `Bloco D` (`D01..D04`, `DML`), `Bloco C` (`C01..C02`, `Biblioteca`, `NTI`), `Bloco E` (`E01..E09`, `1E02/2E02`, `Lab. Saúde`, `Vestiário`, `Bebedouro E`), `Bloco F` (`F01..F04`, `Banheiros F`), `Banheiros`, `Auditório` e `Estacionamentos 1 e 2`.                                                    |
| `05_corredores_1_andar.geojson`     | `corredores`                 | `LineString` | `1` (1º Andar) | **69 trechos** incluindo os corredores segmentados do 1º Andar (Ala isolada da Secretaria, Bloco H, Torre Central, Bloco E, Bloco F) e as 5 transições verticais `0 ↔ 1`.                                                                                                                                                                                                                                                                                                                           |
| `06_salas_1_andar.geojson`          | `rotulos_salas`              | `Point`      | `1` (1º Andar) | **30 ambientes do 1º Andar**: Ala Secretaria isolada (`Acesso Restrito`, `CPA`, `Área de Descanso`, `Mini Mercado`, `WCs`, `SPTI`, `P.E.`, `Coordenação Polo EAD`), Bloco H (`1H101`, `2H101`, `H102 Anatomia Sintética`, `H103`, `Bebedouro H`, bateria de `WCs`), Torre (`WC Masc / Bebedouro`, `WC Fem`), Bloco E (`E101..E104`) e Bloco F (`F101..F106`).                                                                                                                                       |
| `07_corredores_2_andar.geojson`     | `corredores`                 | `LineString` | `2` (2º Andar) | **57 trechos** incluindo corredores do 2º Andar (`Bloco H`, `Torre Central`, `Bloco E`, `Bloco F`) e as 3 transições verticais `1 ↔ 2` (`Elevador H`, `Escada Central`, `Rampa NTI`).                                                                                                                                                                                                                                                                                                               |
| `08_salas_2_andar.geojson`          | `rotulos_salas`              | `Point`      | `2` (2º Andar) | **26 ambientes do 2º Andar** (numeração pura): `H201..H205`, `Bebedouro H`, `WCs Bloco H`, Torre (`WC Masc / Bebedouro`, `WC Fem`), `E201..E206`, `1E207 / 2E207` e `F201..F206`.                                                                                                                                                                                                                                                                                                                   |
| `09_rotulos_blocos.geojson`         | `rotulos_blocos`             | `Point`      |      `—`       | **13 rótulos principais** dos blocos e estacionamentos (`Bloco A (Entrada)`, `Bloco A (Secretaria)`, `Bloco C..H`, `Torre Central`, `Praça Principal`, `Área de Mesas`, `Auditório` e `Estacionamentos 1 e 2`), exportados também para `apps/web/public/data/09_rotulos_blocos.geojson` e suportados por `CAMADAS_GEOLIBRE.ROTULOS_BLOCOS` em `packages/data/layers.js`.                                                                                                                            |
| `10_areas_salas.geojson`            | `areas_salas`                | `Polygon`    | `0`, `1`, `2`  | **93 polígonos individuais de salas** (`40` Térreo, `28` 1º Andar, `25` 2º Andar) alinhados à grade ortogonal, recuados dos eixos de corredor, com `0` sobreposições, `porta_id` apontando para o nó da sala e `subtipo` semântico (`sala`, `laboratorio`, `banheiro_pcd`, `alimentacao`, `atendimento`, `coordenacao`, `auditorio`, `biblioteca`, `servico`). Guia de integração visual do front-end em [`docs/GUIA_FRONTEND_VISUALIZACAO_2D.md`](../../../docs/GUIA_FRONTEND_VISUALIZACAO_2D.md). |

---

## 2. Como a Modelagem Foi Construída

### 2.1. Base Ortogonal Georreferenciada (`WGS84`)

Como os blocos do Campus Parangaba são rotacionados em relação ao Norte verdadeiro (acompanhando o alinhamento da Av. Senador Fernandes Távora), a base vetorial ortogonal utiliza:

- **Origem de Referência (`ORIGEM_ESQ`):** `[-38.574525, -3.766495]` (Portaria Principal)
- **Vetor Longitudinal (`VETOR_VERT`, eixo `t`):** `[-0.00036, -0.000702]` (avança da Portaria em direção ao Auditório/Fundo)
- **Vetor Transversal (`VETOR_HORIZ`, eixo `s`):** `[-0.00043, 0.0002215]` (avança da Ala Esquerda/Estacionamento 1 em direção ao Bloco C/Bloco F)

### 2.2. Regras Topológicas v3 para o Grafo de Rotas (`Dijkstra`)

1. **Corredores Segmentados Nó-a-Nó:** Cada corredor principal é segmentado exatamente nas interseções com corredores transversais e ramais de portas, eliminando teleportes entre blocos e dispensando arestas sintéticas (`AUTO-*`).
2. **Isolamento da Ala Secretaria (1º Andar):** A Ala da Secretaria no 1º andar conecta-se exclusivamente ao Térreo via `Elevador PCD` (`PAR-T-ELEVADOR-SECRETARIA`) e `Escada NAE` (`PAR-T-ESCADA-SECRETARIA`, `0 ↔ 1`), sem ligação horizontal com os blocos `H/E/F` no 1º andar.
3. **Matriz Real de Transições Verticais:**
   - `Elevador PCD` e `Escada NAE`: `0 ↔ 1` (Ala Secretaria / NAE)
   - `Rampa PCD 1` (Cantina): `0 ↔ 1` (Bloco H)
   - `Elevador H`: `1 ↔ 2` (exclusivo 1º/2º andar do Bloco H, `acessivel_pcd: true`)
   - `Rampa NTI / Bloco F`: `0 ↔ 1 ↔ 2` (`acessivel_pcd: true`)
   - `Escada Central` (Torre): `0 ↔ 1 ↔ 2` (`acessivel_pcd: false`)
4. **Passagens em Desnível (Pilotis sob o Bloco H):** O corredor `PAR-CORR-RAMAL-ESTACIONAMENTO` possui `"tipo_passagem": "sob_edificacao"`, representando a travessia sob os pilotis rumo ao Estacionamento 1.

---

## 3. Fluxo de Atualização e Validação

Para atualizar camadas, re-ingerir no PostGIS local, exportar os artefatos offline e validar qualidade:

```bash
bun run layers:generate
bun packages/data/scripts/gerar_areas_salas.js
bun run db:ingest
bun run db:export
bun run format
bun run check
```

Para processar um polo adicional sem afetar Parangaba, posicione as camadas (`00` a `09`) em `packages/data/camadas-geolibre/<polo>/` e informe `--polo` (os artefatos serão exportados em `apps/web/public/data/<polo>/`):

```bash
bun run db:ingest -- --polo=via_corpvs
bun run db:export -- --polo=via_corpvs
```

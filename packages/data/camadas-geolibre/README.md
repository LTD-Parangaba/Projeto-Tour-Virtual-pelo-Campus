# Documentação Técnica — Modelagem Espacial em Camadas (GeoLibre & `geolib`)

**Autor:** Yuri Lima (`@yuri`)  
**Frente:** Aplicação 2 — Modelagem Espacial em Camadas (GeoLibre) e Snapping Trigonométrico (`geolib`)  
**Projeto:** Tour Virtual e Mapa Interativo Indoor — Campus Estácio Parangaba (LTD — Estácio Ceará)

---

## 1. Visão Geral da Arquitetura em Camadas

Para garantir que o mapa interativo seja **modular, leve (zero sobrecarga no cliente) e fácil de manter**, a geometria do Campus Parangaba foi dividida em **8 camadas GeoJSON independentes**, separadas por **responsabilidade semântica** e por **pavimento** (`0` = Térreo, `1` = 1º Andar, `2` = 2º Andar), totalizando **15 estruturas**, **75 trechos de corredores** e **69 pontos navegáveis**:

| Arquivo                             | Camada (`properties.camada`) | Geometria    |   Pavimento    | Descrição                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| :---------------------------------- | :--------------------------- | :----------- | :------------: | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `01_estruturas_blocos.geojson`      | `estruturas`                 | `Polygon`    |   `0` (Base)   | **15 polígonos físicos**: blocos (`Ala Frontal`, `Ala Esquerda`, `Bloco C`, `Bloco D`, `Bloco E`, `Bloco F`, `Bloco H`, `Torre Central`, `Auditório`), `Praça Principal`, `Área de Mesas`, `Estacionamentos 1 e 2` e `Rampas PCD 1 e 2`. Define o limite de pavimentos de cada prédio (`andares: 1`, `2` ou `3`).                                                                                                                                                                                 |
| `02_corredores_centerlines.geojson` | `corredores`                 | `LineString` |  `0` (Térreo)  | **32 trechos de corredores**: eixos centrais (_centerlines_) navegáveis do Térreo, ramais de entrada das salas, travessia contínua pelas rampas acessíveis e passagem inferior sob o Bloco H.                                                                                                                                                                                                                                                                                                     |
| `03_entradas_acessos.geojson`       | `entradas`                   | `Point`      |  `0` (Térreo)  | **14 pontos de entrada/acesso**: QR Codes (`ENTRADA (QR Code)`, `ESTACIONAMENTO (QR)`, `PRAÇA (QR)`, `Pilar Bloco F (QR)`), portões de estacionamento, escadas (`Acesso 1º/2º Andar (H)` e `Escada 1º/2º Andar`), rampas (`Rampa PCD 1` e `Rampa PCD 2`), `Elevador PCD`, `Acesso 1º/2º Andar (PCD)` e `Passagem sob Bloco H`.                                                                                                                                                                    |
| `04_rotulos_salas.geojson`          | `rotulos_salas`              | `Point`      |  `0` (Térreo)  | **22 salas e setores do Térreo**: `Sala de Matrícula`, `Hub de Carreiras`, `Banheiros`, `Lab. Práticas de Gestão`, `LTD`, `Escritório de Assistência Jurídica`, `Coordenação`, `Entrada Secretaria do Aluno`, `SAP` (_Serviço de Apoio Psicopedagógico_), `Cantina`, `Refeitório dos Professores`, `Bloco D`, `Bloco C (Térreo)`, `Mesas`, `Biblioteca`, `Banheiro (Pátio)`, `Bloco H (Térreo)`, `Bloco E (Térreo)`, `Banheiros (Bloco F)`, `Auditório`, `Estacionamento 1` e `Estacionamento 2`. |
| `05_corredores_1_andar.geojson`     | `corredores`                 | `LineString` | `1` (1º Andar) | **22 trechos de corredores** do 1º Andar (Secretaria do Aluno, Bloco H, Torre Central, Bloco E e Bloco F).                                                                                                                                                                                                                                                                                                                                                                                        |
| `06_salas_1_andar.geojson`          | `rotulos_salas`              | `Point`      | `1` (1º Andar) | **17 salas e laboratórios do 1º Andar**: `Secretaria do Aluno (1º)`, `H101..H104`, `Banheiro 1º (Torre)`, `E101..E106`, `F101..F103`, `Banheiros F (1º)` e `Lab. Info 01 (1º Andar)`.                                                                                                                                                                                                                                                                                                             |
| `07_corredores_2_andar.geojson`     | `corredores`                 | `LineString` | `2` (2º Andar) | **21 trechos de corredores** do 2º Andar (Bloco H, Torre Central, Bloco E e Bloco F).                                                                                                                                                                                                                                                                                                                                                                                                             |
| `08_salas_2_andar.geojson`          | `rotulos_salas`              | `Point`      | `2` (2º Andar) | **16 salas e laboratórios do 2º Andar**: `H201..H204`, `Banheiro 2º (Torre)`, `E201..E206`, `F201..F203`, `Banheiros F (2º)` e `Lab. Info 02 (2º Andar)`.                                                                                                                                                                                                                                                                                                                                         |

---

## 2. Como a Modelagem Foi Construída

### 2.1. Base Ortogonal Georreferenciada (`WGS84`)

Como os blocos do Campus Parangaba são rotacionados em relação ao Norte verdadeiro (acompanhando o alinhamento da Av. Senador Fernandes Távora), foi extraída uma **base vetorial ortogonal exata** a partir das paredes reais dos prédios no GeoLibre Desktop / Google Earth:

- **Origem de Referência (`ORIGEM_ESQ`):** `[-38.574525, -3.766495]` (Portaria Principal)
- **Vetor Longitudinal (`VETOR_VERT`, eixo `t`):** `[-0.00036, -0.000702]` (avança da Portaria em direção ao Auditório/Fundo)
- **Vetor Transversal (`VETOR_HORIZ`, eixo `s`):** `[-0.00043, 0.0002215]` (avança da Ala Esquerda/Estacionamento 1 em direção ao Bloco C/Bloco F)

Com a função `grid(t, s)`:

```js
const grid = (t, s = 0) => [
  Number((ORIGEM_ESQ[0] + VETOR_VERT[0] * t + VETOR_HORIZ[0] * s).toFixed(6)),
  Number((ORIGEM_ESQ[1] + VETOR_VERT[1] * t + VETOR_HORIZ[1] * s).toFixed(6)),
];
```

- Qualquer ponto ou corredor com o **mesmo valor de `t`** fica **100% alinhado na horizontal** (ex.: `Entrada Secretaria do Aluno` em `grid(0.29, -0.15)` e `SAP` em frente a ela em `grid(0.29, 0.08)`, ou `Escada 1º/2º Andar`, `Bloco E (Térreo)` e `Banheiros (Bloco F)` alinhados em `t = 0.71`).
- Qualquer corredor com o **mesmo valor de `s`** fica **100% reto na vertical**, acompanhando a inclinação real dos prédios no mapa (`S_ESQ = -0.0139`, `S_RAMPA2 = 0.1009`, `S_DIR = 0.82`).

### 2.2. Regras Topológicas para o Grafo de Rotas (Dijkstra)

1. **Conexão por Vértice Compartilhado:** Duas linhas (`LineString`) só formam uma interseção navegável no grafo quando compartilham exatamente o mesmo par `[longitude, latitude]`.
2. **Passagens em Desnível (Pilotis sob o Bloco H):** O caminho `PAR-CORR-RAMAL-ESTACIONAMENTO` atravessa o polígono do Bloco H em `t = 0.805` (passando pelo ponto `PAR-T-PASSAGEM-BLOCO-H` — `"Passagem sob Bloco H"`) sem possuir vértice em `s = -0.14` (onde passa o corredor interno `PAR-CORR-RAMAL-BLOCO-H`). Além disso, possui `"tipo_passagem": "sob_edificacao"`, garantindo que o grafo saiba que o pedestre passa **por baixo do Bloco H** e sai na abertura ao lado da Torre Central (`t = 0.805, s = 0.1009`).
3. **Rampas e Praças como Caminhos Contínuos:** Tanto a `PRAÇA (QR)` quanto as rampas `Rampa PCD 1` e `Rampa PCD 2` possuem seus pontos posicionados exatamente como vértices intermediários dos corredores que as atravessam, permitindo rotas contínuas.
4. **Filtro de Acessibilidade PCD (`acessivel_pcd`):**
   - Escadas possuem `"acessivel_pcd": false`.
   - Rampas (`Rampa PCD 1`, `Rampa PCD 2`), elevadores (`Elevador PCD` próximo à Secretaria, `Acesso 1º/2º Andar (PCD)`) e corredores planos possuem `"acessivel_pcd": true`.
5. **Validação Geométrica Automatizada (Ray-Casting):** Todos os **69 pontos** são verificados contra os polígonos de `01_estruturas_blocos.geojson` para garantir que nenhum ponto caia fora da área construída e que o atributo `pavimento` respeite o limite `andares` de cada bloco:
   - `andares: 1` (Apenas Térreo): Ala Frontal, Área de Mesas, Bloco D, Praça Principal, Bloco C, Auditório, Estacionamentos 1 e 2, Rampas 1 e 2.
   - `andares: 2` (Térreo + 1º Andar): Ala Esquerda (onde fica a `Entrada Secretaria do Aluno` no Térreo e a `Secretaria do Aluno (1º)` no 1º Andar).
   - `andares: 3` (Térreo + 1º + 2º Andar): Bloco H, Torre Central, Bloco E e Bloco F.

---

## 3. Como Alterar, Modular ou Adicionar Novas Salas

Quando o mapeamento detalhado das salas de cada bloco for recebido, qualquer membro da equipe pode atualizar a modelagem de **duas formas**:

### Opção A — Pelo GeoLibre Desktop (Visual / Drag-and-Drop)

1. Abra o arquivo de projeto `estacio go.geolibre` no **GeoLibre Desktop** (ou importe os arquivos `.geojson` da pasta `camadas-geolibre/`).
2. No painel lateral de camadas, ative/desative a visibilidade das camadas desejadas (ex.: ocultar o 1º e 2º andar para editar apenas o Térreo).
3. Adicione ou mova pontos na camada de salas correspondente (`04_rotulos_salas`, `06_salas_1_andar` ou `08_salas_2_andar`) e conecte o ramal na camada de corredores correspondente (`02`, `05` ou `07`).
4. Exporte a camada atualizada em formato `.geojson`.

### Opção B — Via Código pelo Gerador Modular (`gerar_camadas.js`)

Para manter alinhamento matemático de 100%, recalcular automaticamente os pesos (`weight` em metros via Fórmula de Haversine) e validar os pontos com Ray-Casting:

1. Abra o script `gerar_camadas.js`.
2. Veja como o **`SAP`** foi adicionado em frente à **`Entrada Secretaria do Aluno`** (`t = 0.29`):
   - **Passo 1 (Definir coordenada na grade):**
     ```js
     const pL_Secretaria = grid(0.29, S_ESQ); // Nó no corredor esquerdo (s = -0.0139)
     const sSecretaria = grid(0.29, -0.15); // Entrada Secretaria do Aluno (à esquerda)
     const sSAP = grid(0.29, 0.08); // SAP (em frente, à direita do corredor)
     ```
   - **Passo 2 (Adicionar o ramal na camada de corredores `camada02`):**
     ```js
     criarCorredor('PAR-RAMAL-SAP', 'Acesso SAP — Serviço de Apoio Psicopedagógico', '', 'PAR-T-LTD', 'PAR-T-SAP', [pL_Secretaria, sSAP], 0, true),
     ```
   - **Passo 3 (Adicionar o ponto na camada de salas `camada04`):**
     ```js
     criarSala('PAR-T-SAP', 'SAP — Serviço de Apoio Psicopedagógico', 'SAP', sSAP, 'atendimento', 'A', 0, true),
     ```
3. Execute o gerador e a suíte de validação:
   ```bash
   bun run gerar_camadas.js
   bun run check
   ```

---

## 4. Integração com os Módulos do Projeto (`packages/data` e `packages/core`)

- **[`packages/data/layers.js`](../layers.js):**
  - `separarCamadasGeoLibre(featureCollection)`: separa um GeoJSON unificado nas camadas `estruturas`, `entradas`, `rotulos_salas` e `corredores`.
  - `extrairCamada(featureCollection, nomeCamada, pavimento)`: filtra qualquer camada pelo andar desejado (`0`, `1` ou `2`).
  - `listarNosNavegaveis(featureCollection, { pavimento, apenasAcessivelPCD })`: retorna todos os pontos candidatos para busca e ancoragem de clique.
- **[`packages/core/snapping.js`](../../core/snapping.js):**
  - `getDistance(origem, destino)`: calcula a distância exata em metros (usa Haversine para coordenadas WGS84 do GeoLibre e distância Euclidiana para testes cartesianos).
  - `findNearest(pontoClique, listaPontos)` e `ancorarCliqueNoGrafo(pontoClique, featureCollection, opcoes)`: realiza o _snapping_ trigonométrico do clique do usuário na tela para a sala ou acesso mais próximo.
  - `resolverOrigemPorQRCode(featureCollection, slug)`: resolve o parâmetro `?origem=...` lido do QR Code físico para o nó exato da camada `03_entradas_acessos.geojson`.

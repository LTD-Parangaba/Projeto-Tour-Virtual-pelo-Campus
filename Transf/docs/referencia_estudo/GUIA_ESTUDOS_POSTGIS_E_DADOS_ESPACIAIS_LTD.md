# Guia Mestre de Estudos: PostgreSQL, PostGIS & Modelagem Espacial Indoor
> **Projeto:** Tour Virtual pelo Campus — Laboratório de Transformação Digital (LTD) Estácio Parangaba  
> **Público:** Paulo Henrique de Araújo Rodrigues (Tech Lead & Engenheiro de Dados)  
> **Objetivo:** Trilha autodirigida do zero ao avançado para dominar a modelagem de dados espaciais no PostGIS, exportação de contratos GeoJSON e integração com OpenLayers e `geolib`.

---

## Sumário Executivo da Trilha

```
[MÓDULO 01] Fundamentos & Ambiente Docker (PostGIS 16)
       │
[MÓDULO 02] Modelagem Espacial de Campus (Nós, Corredores e Polígonos)
       │
[MÓDULO 03] Consultas Espaciais, Distâncias e Conectividade Topológica
       │
[MÓDULO 04] A Ponte de Dados: Gerando GeoJSON Nativo via SQL (Contrato B)
       │
[MÓDULO 05] Consumo na Ponta: Integração com OpenLayers e a biblioteca 'geolib'
       │
[MÓDULO 06] Laboratório Prático: Mini-Mundo do Polo Parangaba (Hands-On)
       │
[MÓDULO 07] Armadilhas Clássicas & Boas Práticas de Engenharia
       │
[ANEXO ESPECIAL] Prompt Pedagógico de IA (Otimizado para NotebookLM)
```

---

## Módulo 01: Fundamentos & Ambiente Docker (PostGIS 16)

### 1.1 O que é o PostGIS e por que ele é indispensável?
O PostgreSQL tradicional armazena tipos escalares (números, textos, datas, JSON). O **PostGIS** é uma extensão que injeta tipos geométricos vetoriais primitivos (`POINT`, `LINESTRING`, `POLYGON`, `MULTIPOINT`, etc.) e centenas de funções matemáticas espaciais otimizadas via álgebra computacional e indexação espacial **R-Tree (GIST)**.

No nosso projeto, o PostGIS não será um banco de dados transacional pesado de produção para os alunos acessarem diretamente. Ele será a sua **bancada de engenharia e curadoria**: você usará o PostGIS para estruturar a malha topológica do campus, validar distâncias métricas reais e exportar um artefato limpo em **GeoJSON** para a aplicação web.

### 1.2 O Conceito Vital: Coordenadas Geográficas vs. Coordenadas Métricas Planas
Esta é a distinção mais importante de toda a cartografia indoor:
* **SRID 4326 (WGS 84 - Coordenadas Geográficas):** Expressa pontos em **graus decimais** (Latitude / Longitude). É o que o GPS do celular e o Google Maps utilizam. *Problema:* 1 grau no Equador tem ~111 km; medir a distância entre a porta da Sala 102 e a cantina em graus gera erros de arredondamento e contas trigonométricas lentas.
* **SRID 3857 (Web Mercator - Coordenadas Métricas Projetadas):** Expressa o espaço em **metros planos** (X e Y). É o padrão de exibição de bibliotecas como OpenLayers e Leaflet.
* **SRID 0 (Plano Cartesiano Local Sem Projeção):** Uma malha euclidiana pura $(X, Y)$ em metros partindo de uma origem $(0, 0)$ na planta do campus.

> **Diretriz Técnica para Parangaba:** Utilizaremos coordenadas métricas (em metros) vinculadas a um sistema projetado (SRID 3857 ou plano métrico local), garantindo que `ST_Distance` retorne a metragem física real dos corredores.

### 1.3 Subindo o PostGIS Local em 1 Minuto com Docker
Para manter sua máquina limpa e independente da equipe, configure o serviço no seu arquivo de orquestração:

```yaml
# docker-compose.db.yml (ou adicione ao docker-compose.yml do projeto)
version: '3.8'

services:
  postgis:
    image: postgis/postgis:16-3.4-alpine
    container_name: ltd_postgis_dev
    restart: always
    environment:
      POSTGRES_USER: ltd_admin
      POSTGRES_PASSWORD: ltd_secret_parangaba
      POSTGRES_DB: ltd_tour_campus
    ports:
      - "5432:5432"
    volumes:
      - pgdata_parangaba:/var/lib/postgresql/data

volumes:
  pgdata_parangaba:
```

Para iniciar:
```bash
docker compose -f docker-compose.db.yml up -d
```

---

## Módulo 02: Modelagem Espacial de Campus (Nós, Corredores e Polígonos)

Uma universidade é composta por três dimensões espaciais fundamentais:
1. **Pontos de Decisão e Interesse (Nós - `POINT`):** Portas de salas, cantina, banheiros, bifurcações de corredores e escadas.
2. **Caminhos Percorríveis (Arestas/Centerlines - `LINESTRING`):** A linha central do corredor por onde uma pessoa ou cadeira de rodas caminha.
3. **Áreas Construídas (Polígonos - `POLYGON`):** O perímetro físico da sala para destaque visual no mapa vetorial do OpenLayers.

### 2.1 O Esquema Canônico SQL (DDL)

Conecte-se ao banco (`psql -U ltd_admin -d ltd_tour_campus`) e execute a criação das tabelas:

```sql
-- Ativação da extensão espacial
CREATE EXTENSION IF NOT EXISTS postgis;

-- 1. TABELA DE NÓS / PONTOS DE INTERESSE (POIs)
CREATE TABLE campus_nos (
    id VARCHAR(32) PRIMARY KEY, -- Ex: 'PAR-T-S102', 'PAR-T-COR-B01'
    nome VARCHAR(100) NOT NULL,
    tipo VARCHAR(30) NOT NULL,   -- 'sala', 'laboratorio', 'cantina', 'banheiro', 'escada', 'rampa', 'bifurcacao'
    pavimento INTEGER NOT NULL DEFAULT 0, -- 0: Térreo, 1: 1º Andar, 2: 2º Andar
    acessivel_pcd BOOLEAN NOT NULL DEFAULT true,
    geom GEOMETRY(Point, 3857) NOT NULL
);

-- 2. TABELA DE ARESTAS / SEGMENTOS DE CORREDORES (GRAFO)
CREATE TABLE campus_arestas (
    id SERIAL PRIMARY KEY,
    origem_id VARCHAR(32) REFERENCES campus_nos(id) ON DELETE CASCADE,
    destino_id VARCHAR(32) REFERENCES campus_nos(id) ON DELETE CASCADE,
    pavimento INTEGER NOT NULL DEFAULT 0,
    permite_pcd BOOLEAN NOT NULL DEFAULT true, -- False se envolver escadas convencionais
    comprimento_metros NUMERIC(6, 2),          -- Preenchido automaticamente via PostGIS
    geom GEOMETRY(LineString, 3857) NOT NULL
);

-- 3. TABELA DE POLÍGONOS DAS SALAS (DELIMITAÇÃO VISUAL)
CREATE TABLE campus_areas_salas (
    id VARCHAR(32) PRIMARY KEY, -- Vinculado ao ID da sala em campus_nos
    nome VARCHAR(100) NOT NULL,
    pavimento INTEGER NOT NULL DEFAULT 0,
    geom GEOMETRY(Polygon, 3857) NOT NULL
);

-- Índices Espaciais (GIST) para alta performance de busca
CREATE INDEX idx_nos_geom ON campus_nos USING GIST (geom);
CREATE INDEX idx_arestas_geom ON campus_arestas USING GIST (geom);
CREATE INDEX idx_areas_geom ON campus_areas_salas USING GIST (geom);
```

---

## Módulo 03: Consultas Espaciais, Distâncias e Conectividade Topológica

### 3.1 Inserindo Geometrias Métricas
Ao inserir um ponto, usamos a função `ST_SetSRID(ST_MakePoint(x, y), 3857)`:

```sql
-- Inserindo nós de exemplo no Térreo (Polo Parangaba)
INSERT INTO campus_nos (id, nome, tipo, pavimento, acessivel_pcd, geom) VALUES
('PAR-T-ENTRADA', 'Portaria Principal', 'entrada', 0, true, ST_SetSRID(ST_MakePoint(0.0, 0.0), 3857)),
('PAR-T-COR01',   'Bifurcação Corredor Central', 'bifurcacao', 0, true, ST_SetSRID(ST_MakePoint(15.0, 0.0), 3857)),
('PAR-T-S101',    'Sala 101 - Informática', 'sala', 0, true, ST_SetSRID(ST_MakePoint(15.0, 8.0), 3857)),
('PAR-T-CAN01',   'Cantina do Campus', 'cantina', 0, true, ST_SetSRID(ST_MakePoint(35.0, -5.0), 3857)),
('PAR-T-ESC01',   'Escada Acesso 1º Pavimento', 'escada', 0, false, ST_SetSRID(ST_MakePoint(20.0, 0.0), 3857));
```

### 3.2 Conectando os Nós e Calculando a Distância Automática
O PostGIS calcula o comprimento exato em metros através de `ST_Length(geom)`:

```sql
-- Inserindo o segmento entre a Portaria e a Bifurcação
INSERT INTO campus_arestas (origem_id, destino_id, pavimento, permite_pcd, geom, comprimento_metros)
VALUES (
    'PAR-T-ENTRADA',
    'PAR-T-COR01',
    0,
    true,
    ST_SetSRID(ST_MakeLine(
        (SELECT geom FROM campus_nos WHERE id = 'PAR-T-ENTRADA'),
        (SELECT geom FROM campus_nos WHERE id = 'PAR-T-COR01')
    ), 3857),
    ST_Length(ST_SetSRID(ST_MakeLine(
        (SELECT geom FROM campus_nos WHERE id = 'PAR-T-ENTRADA'),
        (SELECT geom FROM campus_nos WHERE id = 'PAR-T-COR01')
    ), 3857))
);
```

### 3.3 Consultas Essenciais para o Tech Lead

* **Encontrar os 3 pontos de interesse mais próximos de onde o aluno está (ex: raio de 10 metros):**
```sql
SELECT id, nome, tipo, ROUND(ST_Distance(geom, ST_SetSRID(ST_MakePoint(14.0, 1.0), 3857))::numeric, 2) AS distancia_metros
FROM campus_nos
WHERE pavimento = 0 
  AND ST_DWithin(geom, ST_SetSRID(ST_MakePoint(14.0, 1.0), 3857), 10.0)
ORDER BY distancia_metros ASC;
```

---

## Módulo 04: A Ponte de Dados: Gerando GeoJSON Nativo via SQL (Cenário B)

O padrão **GeoJSON (RFC 7946)** é o formato universal aceito por OpenLayers, Leaflet, MapLibre e pela biblioteca `geolib`. 

Em vez de criar APIs pesadas em Java ou bibliotecas intermediárias, **o próprio PostGIS gera o GeoJSON completo com uma única query otimizada**, agrupando os nós e arestas em um objeto estruturado:

### 4.1 A Query de Exportação do FeatureCollection

```sql
-- Exporta todos os Nós e Corredores do Térreo como um FeatureCollection GeoJSON oficial
SELECT json_build_object(
    'type', 'FeatureCollection',
    'features', json_agg(
        json_build_object(
            'type', 'Feature',
            'id', id,
            'geometry', ST_AsGeoJSON(geom)::json,
            'properties', json_build_object(
                'nome', nome,
                'tipo', tipo,
                'pavimento', pavimento,
                'acessivel_pcd', acessivel_pcd
            )
        )
    )
) AS geojson_export
FROM campus_nos
WHERE pavimento = 0;
```

### 4.2 Como Você Trabalha na Prática (O Fluxo de Mock)
1. Você trabalha no seu banco local no Docker.
2. Roda um script simples em Bun/Node (`bun run db:export`) que dispara essa query.
3. O script salva o arquivo em `apps/web/public/data/campus_parangaba_p0.geojson`.
4. **Resultado:** A equipe de frontend (Hermeson, Isabelle e Victor) já recebe o arquivo estático pronto para carregar no OpenLayers. Ninguém precisa instalar PostgreSQL na própria máquina!

---

## Módulo 05: Consumo na Ponta: OpenLayers & a Biblioteca `geolib`

Aqui nós conectamos as pontas da reunião: **por que a equipe citou "GeoLibre" e como a biblioteca `geolib` (npm) entra na equação.**

### 5.1 O Papel da Biblioteca `geolib` (npm)
A biblioteca `geolib` (`bun add geolib` ou `npm install geolib`) é um pacote JavaScript ultraleve e rápido para operações geométricas e espaciais no código da aplicação.

**Para que o Yuri e o time de frontend podem usar o `geolib`:**
1. **Identificar o nó mais próximo do clique do usuário:**
```javascript
import { findNearest } from 'geolib';

// Pontos exportados pelo seu PostGIS
const pontosDoCampus = [
  { latitude: 0.0, longitude: 0.0, id: 'PAR-T-ENTRADA' },
  { latitude: 8.0, longitude: 15.0, id: 'PAR-T-S101' },
  { latitude: -5.0, longitude: 35.0, id: 'PAR-T-CAN01' }
];

// Ponto clicado pelo aluno na tela
const cliqueUsuario = { latitude: 7.5, longitude: 14.8 };

const pontoMaisProximo = findNearest(cliqueUsuario, pontosDoCampus);
console.log(`Você está próximo de: ${pontoMaisProximo.id}`); // Retorna PAR-T-S101
```

2. **Calcular a distância percorrida da rota sem depender de backend:**
```javascript
import { getPathLength } from 'geolib';

// Coordenadas dos nós da rota encontrada pelo Dijkstra
const rotaCalculada = [
  { latitude: 0.0, longitude: 0.0 },
  { latitude: 0.0, longitude: 15.0 },
  { latitude: 8.0, longitude: 15.0 }
];

const distanciaMetros = getPathLength(rotaCalculada);
console.log(`Distância total da rota: ${distanciaMetros} metros`); // Retorna 23 metros
```

### 5.2 O Papel do OpenLayers (Renderização Cartográfica)
O OpenLayers consome diretamente o GeoJSON gerado pelo seu PostGIS:

```javascript
import VectorSource from 'ol/source/Vector';
import GeoJSON from 'ol/format/GeoJSON';
import VectorLayer from 'ol/layer/Vector';

// O OpenLayers lê o seu arquivo com 2 linhas de código:
const camadaSalas = new VectorLayer({
  source: new VectorSource({
    url: './data/campus_parangaba_p0.geojson',
    format: new GeoJSON()
  })
});

map.addLayer(camadaSalas);
```

---

## Módulo 06: Laboratório Prático: Mini-Mundo de Parangaba (Hands-On)

### Roteiro Prático de Fixação (Execute no seu terminal):
1. **Passo 1:** Suba o container do PostGIS via Docker.
2. **Passo 2:** Crie o banco `ltd_tour_campus` e ative o `CREATE EXTENSION postgis;`.
3. **Passo 3:** Crie a tabela `campus_nos`.
4. **Passo 4:** Insira 4 pontos reais do Bloco F / Pátio:
   * Entrada do Bloco F $(X: 10.0, Y: 20.0)$
   * Laboratório de Informática 01 $(X: 10.0, Y: 35.0)$
   * Rampa de Acesso PCD $(X: 12.0, Y: 22.0)$
   * Escada Principal $(X: 15.0, Y: 20.0)$
5. **Passo 5:** Execute a query `ST_Distance` para verificar a distância entre a Entrada e o Laboratório.
6. **Passo 6:** Execute a query `ST_AsGeoJSON` e veja o JSON impresso no terminal. Copie o JSON e cole em [geojson.io](https://geojson.io) para ver os pontos plotados visualmente!

---

## Módulo 07: Armadilhas Clássicas & Boas Práticas de Engenharia

> [!WARNING]
> **Armadilha 1: Usar Latitude/Longitude em Graus Decimais para Ambientes Internos**  
> *Risco:* Coordenadas em graus (como `-3.768912, -38.558291`) têm distorção esférica. Uma sala de 6 metros terá uma variação na 5ª casa decimal.  
> *Solução:* Use coordenadas métricas projetadas (SRID 3857) ou cartesianas locais relativas ao ponto zero da planta baixa.

> [!IMPORTANT]
> **Armadilha 2: Tentar Modelar Andares em 3D Complexo no PostGIS**  
> *Risco:* Modelar o campus como um sólido volumétrico 3D (`POLYHEDRALSURFACE`) inviabiliza as consultas simples e quebra no OpenLayers 2D.  
> *Solução:* Use **2.5D**: planos 2D normais $(X, Y)$ complementados com uma coluna inteira `pavimento` (0, 1, 2). Para mudar de andar, o grafo conecta o nó da escada do Térreo ao nó da escada do 1º Andar com um peso de transição vertical (ex: 15 metros).

> [!TIP]
> **Boas Práticas: O Padrão Canônico de Nomenclatura de IDs**  
> Mantenha os IDs estritamente padronizados para alimentar os QR Codes:  
> `PAR-[PAVIMENTO]-[TIPO][NUMERO]`  
> Exemplos:  
> * `PAR-T-S102` (Parangaba, Térreo, Sala 102)  
> * `PAR-P1-LAB03` (Parangaba, 1º Pavimento, Laboratório 03)  
> * `PAR-T-COR-N05` (Parangaba, Térreo, Corredor Nó 05)

---

## Anexo Especial: Prompt Pedagógico de IA (Para NotebookLM ou Chat)

Copie e cole o prompt abaixo no **NotebookLM** (junto com este documento carregado como fonte) ou no seu assistente de estudos:

```markdown
Você é o Professor Catedrático e Arquiteto Sênior de Engenharia de Dados Espaciais e Sistemas de Informação Geográfica (GIS). Você atua como mentor pessoal do Paulo Henrique, Tech Lead do projeto de Tour Virtual pelo Campus do Laboratório de Transformação Digital (LTD) do Centro Universitário Estácio Ceará (Polo Parangaba).

CONTEXTO DO PROJETO:
- Estamos construindo um sistema web leve de wayfinding (orientação indoor) para calouros e alunos com deficiência (PCD).
- Arquitetura acordada: PostgreSQL com extensão PostGIS para modelagem topológica, OpenLayers para renderização web 2D, biblioteca 'geolib' (npm) para operações geométricas em JavaScript, e algoritmos de menor caminho (Dijkstra).
- Decisão de Engenharia (Cenário B): O Paulo Henrique é o guardião dos dados espaciais no PostGIS (rodando em Docker isolado) e fornece artefatos estáticos em formato GeoJSON limpo para a equipe de frontend, garantindo funcionamento offline e sem sobrecarregar os outros membros do time.

SEU PAPEL E DIRETRIZES COMPORTAMENTAIS:
1. Didática Sênior & Postura Mentor: Explique o 'porquê' antes do código. Nunca entregue apenas comandos sem demonstrar o impacto arquitetural no campus de Parangaba.
2. Foco em Cartografia Indoor: Não gaste tempo com cartografia de satélite ou projeções globais desnecessárias. Nosso foco são salas, corredores (centerlines), portas, escadas, rampas e pavimentos (Térreo, 1º e 2º andares).
3. Método Socrático: Ao final de cada explicação, proponha uma pergunta reflexiva ou um pequeno desafio prático de SQL/PostGIS ou GeoJSON para o Paulo responder e fixar o conhecimento.
4. Rigor com os Princípios LTD (KISS e YAGNI): Sempre critique e vete qualquer sugestão que traga complexidade prematura (como servidores de tiles pesados ou 3D exagerado).

Inicie nossa sessão se apresentando como meu mentor de GIS Indoor do LTD, resumindo brevemente nossa estratégia e me perguntando por qual dos tópicos do Guia de Estudos (Docker/PostGIS, Modelagem de Nós, Consultas de Distância ou Exportação GeoJSON) eu gostaria de começar a aprofundar hoje.
```


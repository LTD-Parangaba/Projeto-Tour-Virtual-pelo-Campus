-- 01_schema.sql: Esquema Canônico PostGIS (Polo Parangaba — KISS & Clean Code)
CREATE EXTENSION IF NOT EXISTS postgis;

DROP TABLE IF EXISTS campus_arestas CASCADE;
DROP TABLE IF EXISTS campus_areas_salas CASCADE;
DROP TABLE IF EXISTS campus_nos CASCADE;

-- 1. TABELA DE NÓS (Portas, Entradas, Salas e Bifurcações em WGS84 / EPSG:4326)
CREATE TABLE campus_nos (
    id VARCHAR(80) PRIMARY KEY,
    polo VARCHAR(30) NOT NULL DEFAULT 'parangaba',
    bloco VARCHAR(50),
    nome VARCHAR(150) NOT NULL,
    rotulo VARCHAR(150),
    slug_qrcode VARCHAR(80),
    tipo VARCHAR(50) NOT NULL,
    pavimento INTEGER NOT NULL DEFAULT 0,
    acessivel_pcd BOOLEAN NOT NULL DEFAULT true,
    geom GEOMETRY(Point, 4326) NOT NULL,
    CONSTRAINT check_no_geom_valida CHECK (ST_IsValid(geom))
);

-- 2. TABELA DE ARESTAS (Centerlines de Corredores e Transições entre Andares)
CREATE TABLE campus_arestas (
    id VARCHAR(80) PRIMARY KEY,
    origem_id VARCHAR(80) NOT NULL REFERENCES campus_nos(id) ON DELETE CASCADE,
    destino_id VARCHAR(80) NOT NULL REFERENCES campus_nos(id) ON DELETE CASCADE,
    nome VARCHAR(150),
    bloco VARCHAR(50),
    pavimento INTEGER NOT NULL DEFAULT 0,
    transicao_andar BOOLEAN NOT NULL DEFAULT false,
    bidirecional BOOLEAN NOT NULL DEFAULT true,
    permite_pcd BOOLEAN NOT NULL DEFAULT true,
    comprimento_metros NUMERIC(6, 2) NOT NULL,
    geom GEOMETRY(LineString, 4326) NOT NULL,
    CONSTRAINT check_aresta_sem_loop CHECK (origem_id <> destino_id),
    CONSTRAINT check_comprimento_minimo CHECK (comprimento_metros >= 0.10),
    CONSTRAINT check_aresta_geom_valida CHECK (ST_IsValid(geom))
);

-- 3. TABELA DE POLÍGONOS DAS SALAS / BLOCOS
CREATE TABLE campus_areas_salas (
    id VARCHAR(80) PRIMARY KEY,
    no_referencia_id VARCHAR(80) REFERENCES campus_nos(id) ON DELETE SET NULL,
    nome VARCHAR(150) NOT NULL,
    rotulo VARCHAR(150),
    tipo VARCHAR(50) NOT NULL DEFAULT 'bloco_edificacao',
    bloco VARCHAR(50),
    pavimento INTEGER NOT NULL DEFAULT 0,
    andares INTEGER NOT NULL DEFAULT 1,
    geom GEOMETRY(Polygon, 4326) NOT NULL,
    CONSTRAINT check_area_geom_valida CHECK (ST_IsValid(geom))
);

-- Índices Espaciais (GiST) e Índice de Busca Topológica (suporta múltiplos caminhos/multigrafo)
CREATE INDEX idx_campus_nos_geom ON campus_nos USING GIST (geom);
CREATE INDEX idx_campus_arestas_geom ON campus_arestas USING GIST (geom);
CREATE INDEX idx_campus_areas_geom ON campus_areas_salas USING GIST (geom);
CREATE INDEX idx_campus_arestas_par ON campus_arestas (origem_id, destino_id, pavimento);

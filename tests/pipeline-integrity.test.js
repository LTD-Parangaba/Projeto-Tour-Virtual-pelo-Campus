import { describe, expect, it } from 'bun:test';
import fs from 'fs';
import path from 'path';
import {
  CAMADAS_GEOLIBRE,
  extrairCamada,
  listarNosNavegaveis,
  separarCamadasGeoLibre,
} from '../packages/data/layers.js';

const dataDir = path.resolve(import.meta.dir, '../apps/web/public/data');
const grafoP0Path = path.join(dataDir, 'grafo_parangaba_p0.json');
const grafoCompletoPath = path.join(dataDir, 'grafo_parangaba_completo.json');
const geojsonP0Path = path.join(dataDir, 'campus_parangaba_p0.geojson');
const geojsonP1Path = path.join(dataDir, 'campus_parangaba_p1.geojson');
const geojsonP2Path = path.join(dataDir, 'campus_parangaba_p2.geojson');

describe('Quality Gate: Integridade Topológica e Sanidade do Pipeline (5 Gaps)', () => {
  const grafo = JSON.parse(fs.readFileSync(grafoP0Path, 'utf8'));
  const geojson = JSON.parse(fs.readFileSync(geojsonP0Path, 'utf8'));

  const nodesInGeo = geojson.features.filter((f) => f.geometry.type === 'Point');
  const nodeIds = new Set(nodesInGeo.map((n) => n.properties.id || n.id));

  it('Gap 1 (Bug da String): deve exportar metros e distancia estritamente como number (float)', () => {
    expect(grafo.length).toBeGreaterThan(0);
    for (const aresta of grafo) {
      expect(typeof aresta.metros).toBe('number');
      expect(typeof aresta.distancia).toBe('number');
      expect(Number.isFinite(aresta.metros)).toBe(true);
      expect(aresta.metros).toBeGreaterThanOrEqual(0.1);
    }
  });

  it('Gap 2 (Telefone Sem Fio): deve conter tanto (metros, pcd) quanto (distancia, acessivel) para compatibilidade com Dijkstra', () => {
    for (const aresta of grafo) {
      expect(aresta.distancia).toBe(aresta.metros);
      expect(typeof aresta.pcd).toBe('boolean');
      expect(typeof aresta.acessivel).toBe('boolean');
      expect(aresta.acessivel).toBe(aresta.pcd);
    }
  });

  it('Gap 3 (Rua de Mão Única): corredores bidirecionais devem possuir aresta de ida (A->B) e de volta (B->A)', () => {
    const pares = new Set(grafo.map((a) => `${a.origem}->${a.destino}`));
    for (const aresta of grafo) {
      const reversa = `${aresta.destino}->${aresta.origem}`;
      expect(pares.has(reversa)).toBe(true);
    }
  });

  it('Gap 4 (Sanidade Topológica): não deve conter auto-loops (origem === destino) nem nós órfãos', () => {
    const nosConectados = new Set();
    for (const aresta of grafo) {
      expect(aresta.origem).not.toBe(aresta.destino);
      expect(nodeIds.has(aresta.origem)).toBe(true);
      expect(nodeIds.has(aresta.destino)).toBe(true);
      nosConectados.add(aresta.origem);
      nosConectados.add(aresta.destino);
    }

    for (const no of nodesInGeo) {
      const id = no.properties.id || no.id;
      expect(nosConectados.has(id)).toBe(true);
    }
  });

  it('Gap 5 (Coordenadas de 4 Milhões): GeoJSON deve estar em graus WGS84 (RFC 7946) compatíveis com geolib e sem bloco crs obsoleto', () => {
    for (const feature of geojson.features) {
      expect(feature.geometry.crs).toBeUndefined();

      if (feature.geometry.type === 'Point') {
        const [lon, lat] = feature.geometry.coordinates;
        expect(lon).toBeGreaterThanOrEqual(-180);
        expect(lon).toBeLessThanOrEqual(180);
        expect(lat).toBeGreaterThanOrEqual(-90);
        expect(lat).toBeLessThanOrEqual(90);
      }
    }
  });

  it('Multi-Andar: deve gerar os 3 GeoJSONs por pavimento (p0, p1, p2) e o grafo unificado com 100% dos nós conectados', () => {
    expect(fs.existsSync(grafoCompletoPath)).toBe(true);
    expect(fs.existsSync(geojsonP1Path)).toBe(true);
    expect(fs.existsSync(geojsonP2Path)).toBe(true);

    const grafoCompleto = JSON.parse(fs.readFileSync(grafoCompletoPath, 'utf8'));
    expect(Array.isArray(grafoCompleto)).toBe(true);
    expect(grafoCompleto.length).toBeGreaterThanOrEqual(grafo.length);

    const nosMultiAndar = new Set();
    for (const aresta of grafoCompleto) {
      nosMultiAndar.add(aresta.origem);
      nosMultiAndar.add(aresta.destino);
    }

    const todosNosGeo = new Set();
    for (const gjPath of [geojsonP0Path, geojsonP1Path, geojsonP2Path]) {
      const gj = JSON.parse(fs.readFileSync(gjPath, 'utf8'));
      for (const f of gj.features) {
        if (f.geometry.type === 'Point') {
          todosNosGeo.add(f.properties.id || f.id);
        }
      }
    }
    expect(nosMultiAndar.size).toBe(todosNosGeo.size);
    for (const noId of todosNosGeo) {
      expect(nosMultiAndar.has(noId)).toBe(true);
    }
  });

  it('Camadas Atualizadas (Modelagem v3): valida NAE, bebedouros, SEP, Secretaria 1º Andar, Elevador H (1<->2) e separador de camadas', () => {
    expect(nodeIds.has('PAR-T-CANTINA')).toBe(true);
    expect(nodeIds.has('PAR-T-MESAS')).toBe(true);
    expect(nodeIds.has('PAR-T-RAMPA-PCD-2')).toBe(true);
    expect(nodeIds.has('PAR-T-SEP')).toBe(true);
    expect(nodeIds.has('PAR-T-NAE')).toBe(true);
    expect(nodeIds.has('PAR-T-BEBEDOURO-E')).toBe(true);
    expect(nodeIds.has('PAR-T-ELEVADOR-SECRETARIA')).toBe(true);
    expect(nodeIds.has('PAR-T-PASSAGEM-BLOCO-H')).toBe(true);
    expect(nodeIds.has('PAR-1-ELEVADOR-H')).toBe(false);

    // Valida os 2 caminhos reais partindo da Cantina (corredor esquerdo e Rampa PCD 2)
    const temArestaCantina = grafo.some((a) => a.origem === 'PAR-T-CANTINA');
    expect(temArestaCantina).toBe(true);

    // Valida integração do módulo packages/data/layers.js sobre os GeoJSONs exportados pelo PostGIS
    const camadasP0 = separarCamadasGeoLibre(geojson, 0);
    expect(camadasP0.estruturas.features.length).toBeGreaterThanOrEqual(17);
    expect(camadasP0.entradas.features.length).toBeGreaterThanOrEqual(14);
    expect(camadasP0.rotulos_salas.features.length).toBe(44);
    expect(camadasP0.corredores.features.length).toBeGreaterThanOrEqual(60);

    // Valida alinhamento v4: DML (Bloco D) substituindo sigla legada DHL
    const dmlFeature = camadasP0.rotulos_salas.features.find((f) => f.id === 'PAR-T-DML');
    expect(dmlFeature).toBeDefined();
    expect(dmlFeature.properties.rotulo).toBe('DML');
    expect(dmlFeature.properties.tipo).toBe('servico');
    expect(nodeIds.has('PAR-T-DHL')).toBe(false);

    // Valida posicionamento atualizado do NAE em frente ao SEP e Escada NAE
    const naeFeature = camadasP0.rotulos_salas.features.find((f) => f.id === 'PAR-T-NAE');
    expect(naeFeature).toBeDefined();
    expect(naeFeature.geometry.coordinates).toEqual([-38.574565, -3.766732]);
    const escadaNae = camadasP0.entradas.features.find((f) => f.id === 'PAR-T-ESCADA-SECRETARIA');
    expect(escadaNae).toBeDefined();
    expect(escadaNae.properties.rotulo).toBe('Escada NAE');

    const geojsonP1 = JSON.parse(fs.readFileSync(geojsonP1Path, 'utf8'));
    const idsP1 = new Set(
      geojsonP1.features.filter((f) => f.geometry.type === 'Point').map((f) => f.properties.id)
    );
    expect(idsP1.has('PAR-1-1H101')).toBe(true);
    expect(idsP1.has('PAR-1-2H101')).toBe(true);
    expect(idsP1.has('PAR-1-BEBEDOURO-H')).toBe(true);
    expect(idsP1.has('PAR-1-ELEVADOR-H')).toBe(true);
    expect(idsP1.has('PAR-1-SPTI')).toBe(true);
    expect(idsP1.has('PAR-1-SEC-ACESSO-RESTRITO')).toBe(true);
    const camadasP1 = separarCamadasGeoLibre(geojsonP1, 1);
    expect(camadasP1.rotulos_salas.features.length).toBe(30);

    const geojsonP2 = JSON.parse(fs.readFileSync(geojsonP2Path, 'utf8'));
    const idsP2 = new Set(
      geojsonP2.features.filter((f) => f.geometry.type === 'Point').map((f) => f.properties.id)
    );
    expect(idsP2.has('PAR-2-ELEVADOR-H')).toBe(true);
    expect(idsP2.has('PAR-1-ELEVADOR-SEC')).toBe(false);

    const passagemBlocoH = extrairCamada(geojson, CAMADAS_GEOLIBRE.CORREDORES, 0).find((f) =>
      String(f.id).startsWith('PAR-CORR-RAMAL-ESTACIONAMENTO')
    );
    expect(passagemBlocoH).toBeDefined();
    expect(passagemBlocoH.properties.tipo_passagem).toBe('sob_edificacao');

    const nosP0 = listarNosNavegaveis(geojson, { pavimento: 0 });
    expect(nosP0.length).toBeGreaterThanOrEqual(90);

    // Valida desinversão e exportação dos rótulos do Bloco A em 09_rotulos_blocos.geojson
    const rotulosPath = path.join(dataDir, '09_rotulos_blocos.geojson');
    expect(fs.existsSync(rotulosPath)).toBe(true);
    const rotulosBlocos = JSON.parse(fs.readFileSync(rotulosPath, 'utf8'));
    const portariaRotulo = rotulosBlocos.features.find(
      (f) => f.id === 'PAR-ESTRUTURA-PORTARIA-RECEPCAO-ROTULO'
    );
    const alaEsqRotulo = rotulosBlocos.features.find(
      (f) => f.id === 'PAR-ESTRUTURA-ALA-ESQUERDA-ROTULO'
    );
    expect(portariaRotulo.properties.rotulo).toBe('Bloco A (Entrada)');
    expect(alaEsqRotulo.properties.rotulo).toBe('Bloco A (Secretaria)');

    // Valida suporte a ROTULOS_BLOCOS em layers.js e exclusão de rótulos visuais de listarNosNavegaveis
    expect(CAMADAS_GEOLIBRE.ROTULOS_BLOCOS).toBe('rotulos_blocos');
    expect(CAMADAS_GEOLIBRE.AREAS_SALAS).toBe('areas_salas');
    expect(separarCamadasGeoLibre(rotulosBlocos, 0).rotulos_blocos.features.length).toBe(13);
    expect(separarCamadasGeoLibre(rotulosBlocos, 1).rotulos_blocos.features.length).toBe(5);
    expect(listarNosNavegaveis(rotulosBlocos).length).toBe(0);

    // Valida camada areas_salas v4 (93 cômodos isolados por pavimento e vinculados por porta_id)
    const camadasP2 = separarCamadasGeoLibre(geojsonP2, 2);
    expect(camadasP0.areas_salas.features.length).toBe(40);
    expect(camadasP1.areas_salas.features.length).toBe(28);
    expect(camadasP2.areas_salas.features.length).toBe(25);

    const todosNosIds = new Set([...nodeIds, ...idsP1, ...idsP2]);
    for (const [pavEsperado, col] of [
      [0, camadasP0.areas_salas.features],
      [1, camadasP1.areas_salas.features],
      [2, camadasP2.areas_salas.features],
    ]) {
      for (const area of col) {
        expect(area.geometry.type).toBe('Polygon');
        expect(area.properties.pavimento).toBe(pavEsperado);
        expect(typeof area.properties.subtipo).toBe('string');
        expect(todosNosIds.has(area.properties.porta_id)).toBe(true);
      }
    }
    expect(listarNosNavegaveis(geojson).some((n) => n.camada === 'areas_salas')).toBe(false);
  });
});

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

  it('Multi-Andar: deve gerar os 3 GeoJSONs por pavimento (p0, p1, p2) e o grafo unificado com todos os 69 nós conectados', () => {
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
    expect(nosMultiAndar.size).toBe(69);
  });

  it('Camadas Atualizadas (2º Envio GeoLibre): valida Bifurcação da Cantina (Rampa PCD 2), SAP, Passagem sob Bloco H e separador de camadas', () => {
    expect(nodeIds.has('PAR-T-CANTINA')).toBe(true);
    expect(nodeIds.has('PAR-T-MESAS')).toBe(true);
    expect(nodeIds.has('PAR-T-RAMPA-PCD-2')).toBe(true);
    expect(nodeIds.has('PAR-T-SAP')).toBe(true);
    expect(nodeIds.has('PAR-T-ELEVADOR-SECRETARIA')).toBe(true);
    expect(nodeIds.has('PAR-T-PASSAGEM-BLOCO-H')).toBe(true);

    // Valida os 2 caminhos reais partindo da Cantina (via Mesas/Escada e via Rampa PCD 2 -> Bloco E)
    const caminhoMesas = grafo.some(
      (a) => a.origem === 'PAR-T-CANTINA' && a.destino === 'PAR-T-MESAS'
    );
    const caminhoRampaPcd2 = grafo.some(
      (a) =>
        a.origem === 'PAR-T-CANTINA' &&
        (a.destino === 'PAR-T-BLOCO-E' || a.destino === 'PAR-T-RAMPA-PCD-2')
    );
    expect(caminhoMesas).toBe(true);
    expect(caminhoRampaPcd2).toBe(true);

    // Valida integração do módulo packages/data/layers.js sobre o GeoJSON exportado pelo PostGIS
    const camadasP0 = separarCamadasGeoLibre(geojson, 0);
    expect(camadasP0.estruturas.features.length).toBe(15);
    expect(camadasP0.entradas.features.length).toBe(14);
    expect(camadasP0.rotulos_salas.features.length).toBe(22);
    expect(camadasP0.corredores.features.length).toBe(32);

    const geojsonP1 = JSON.parse(fs.readFileSync(geojsonP1Path, 'utf8'));
    const camadasP1 = separarCamadasGeoLibre(geojsonP1, 1);
    expect(camadasP1.entradas.features.length).toBe(4);

    const passagemBlocoH = extrairCamada(geojson, CAMADAS_GEOLIBRE.CORREDORES, 0).find(
      (f) => f.id === 'PAR-CORR-RAMAL-ESTACIONAMENTO'
    );
    expect(passagemBlocoH).toBeDefined();
    expect(passagemBlocoH.properties.tipo_passagem).toBe('sob_edificacao');

    const nosP0 = listarNosNavegaveis(geojson, { pavimento: 0 });
    expect(nosP0.length).toBe(36);
  });
});

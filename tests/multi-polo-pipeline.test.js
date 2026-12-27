import { afterEach, describe, expect, it } from 'bun:test';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { calcularMenorCaminho } from '../packages/core/dijkstra.js';
import { resolverOrigemPorQRCode } from '../packages/core/snapping.js';
import { parseCliPolo, resolverConfigPolo, validarSlugPolo } from '../packages/data/polos.js';
import { exportarPolo } from '../packages/data/scripts/export.js';
import { ingerirPolo } from '../packages/data/scripts/ingest.js';

const tempDirs = [];

function criarTempDir(prefixo) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefixo));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('Pipeline Multi-Polo (SOLID + YAGNI)', () => {
  it('polos.js: deve preservar caminhos retrocompatíveis para Parangaba e isolar novos polos em subpastas', () => {
    expect(validarSlugPolo(' Via_Corpvs ')).toBe('via_corpvs');
    expect(() => validarSlugPolo('')).toThrow();
    expect(() => validarSlugPolo('../etc/passwd')).toThrow();
    expect(() => validarSlugPolo('via corpvs')).toThrow();

    expect(parseCliPolo([], {}).polo).toBe('parangaba');
    expect(parseCliPolo(['--polo=via_corpvs'], {}).polo).toBe('via_corpvs');
    expect(parseCliPolo(['--polo', 'centro'], {}).polo).toBe('centro');
    expect(parseCliPolo([], { POLO: 'via_corpvs' }).polo).toBe('via_corpvs');

    const cfgPar = resolverConfigPolo('parangaba');
    expect(cfgPar.camadasDir.endsWith(path.join('packages', 'data', 'camadas-geolibre'))).toBe(
      true
    );
    expect(cfgPar.outputDir.endsWith(path.join('apps', 'web', 'public', 'data'))).toBe(true);
    expect(cfgPar.noPortariaPrincipal).toBe('PAR-T-PORTARIA');
    expect(cfgPar.arquivosSaida.grafoCompleto).toBe('grafo_parangaba_completo.json');

    const cfgVia = resolverConfigPolo('via_corpvs');
    expect(
      cfgVia.camadasDir.endsWith(path.join('packages', 'data', 'camadas-geolibre', 'via_corpvs'))
    ).toBe(true);
    expect(
      cfgVia.outputDir.endsWith(path.join('apps', 'web', 'public', 'data', 'via_corpvs'))
    ).toBe(true);
    expect(cfgVia.noPortariaPrincipal).toBeNull();
    expect(cfgVia.nosTransicaoVertical.size).toBe(0);
    expect(cfgVia.arquivosSaida.geojsonPorPavimento(0)).toBe('campus_via_corpvs_p0.geojson');
    expect(cfgVia.arquivosSaida.grafoP0).toBe('grafo_via_corpvs_p0.json');
    expect(cfgVia.arquivosSaida.grafoCompleto).toBe('grafo_via_corpvs_completo.json');
  });

  it('ingest.js: deve isolar transações por polo sem TRUNCATE nem hardcodes PAR-*', async () => {
    const camadasDir = criarTempDir('ltd-multi-polo-camadas-');

    fs.writeFileSync(
      path.join(camadasDir, '01_estruturas_blocos.geojson'),
      JSON.stringify({
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            id: 'VIA-ESTRUTURA-SEDE',
            geometry: {
              type: 'Polygon',
              coordinates: [
                [
                  [-38.5, -3.75],
                  [-38.499, -3.75],
                  [-38.499, -3.749],
                  [-38.5, -3.749],
                  [-38.5, -3.75],
                ],
              ],
            },
            properties: {
              id: 'VIA-ESTRUTURA-SEDE',
              nome: 'Sede Via Corpvs',
              rotulo: 'Sede',
              tipo: 'bloco_edificacao',
              bloco: 'A',
              pavimento: 0,
              andares: 2,
              acessivel_pcd: false,
            },
          },
        ],
      })
    );

    fs.writeFileSync(
      path.join(camadasDir, '03_entradas_acessos.geojson'),
      JSON.stringify({
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            id: 'VIA-T-PORTARIA',
            geometry: { type: 'Point', coordinates: [-38.5, -3.75] },
            properties: {
              id: 'VIA-T-PORTARIA',
              nome: 'Portaria Via Corpvs',
              rotulo: 'Portaria',
              slug_qrcode: 'portaria_principal',
              tipo: 'qrcode',
              bloco: 'A',
              pavimento: 0,
              acessivel_pcd: true,
            },
          },
        ],
      })
    );

    fs.writeFileSync(
      path.join(camadasDir, '04_rotulos_salas.geojson'),
      JSON.stringify({
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            id: 'VIA-T-ATENDIMENTO',
            geometry: { type: 'Point', coordinates: [-38.4999, -3.75] },
            properties: {
              id: 'VIA-T-ATENDIMENTO',
              nome: 'Atendimento',
              rotulo: 'Atendimento',
              tipo: 'atendimento',
              bloco: 'A',
              pavimento: 0,
              acessivel_pcd: true,
            },
          },
        ],
      })
    );

    fs.writeFileSync(
      path.join(camadasDir, '02_corredores_centerlines.geojson'),
      JSON.stringify({
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            id: 'VIA-CORR-01',
            geometry: {
              type: 'LineString',
              coordinates: [
                [-38.5, -3.75],
                [-38.4999, -3.75],
              ],
            },
            properties: {
              id: 'VIA-CORR-01',
              nome: 'Corredor Portaria <-> Atendimento',
              source: 'VIA-T-PORTARIA',
              target: 'VIA-T-ATENDIMENTO',
              bloco: 'A',
              pavimento: 0,
              acessivel_pcd: true,
              tipo_passagem: 'sob_edificacao',
              weight: 11.1,
            },
          },
        ],
      })
    );

    const chamadasSql = [];
    const mockClient = {
      async query(sql, params = []) {
        chamadasSql.push({ sql, params });
        return { rowCount: 1, rows: [] };
      },
    };

    const config = resolverConfigPolo('via_corpvs', { camadasDir });
    const resumo = await ingerirPolo(mockClient, config);

    expect(resumo).toMatchObject({ polo: 'via_corpvs', totalNos: 2, totalAreas: 1 });
    expect(resumo.totalArestas).toBeGreaterThanOrEqual(1);

    // Garante ausência total de TRUNCATE, uso de DELETE escopado e ON CONFLICT (polo, id)
    const todosSql = chamadasSql.map((c) => c.sql).join('\n');
    expect(todosSql).not.toContain('TRUNCATE');
    expect(todosSql).not.toContain('PAR-T-PORTARIA');
    expect(todosSql).toContain('ON CONFLICT (polo, id) DO UPDATE');
    expect(todosSql).toContain('ON CONFLICT (polo, id) DO NOTHING');
    expect(todosSql).not.toContain('ON CONFLICT (id)');

    const deletes = chamadasSql.filter((c) => c.sql.startsWith('DELETE FROM'));
    expect(deletes.map((d) => d.sql)).toEqual([
      'DELETE FROM campus_arestas WHERE polo = $1;',
      'DELETE FROM campus_areas_salas WHERE polo = $1;',
      'DELETE FROM campus_nos WHERE polo = $1;',
    ]);
    for (const del of deletes) {
      expect(del.params).toEqual(['via_corpvs']);
    }

    // Garante persistência de polo e tipo_passagem na aresta
    const insertAresta = chamadasSql.find((c) => c.sql.includes('INSERT INTO campus_arestas'));
    expect(insertAresta.params[1]).toBe('via_corpvs');
    expect(insertAresta.params[9]).toBe('sob_edificacao');

    // Garante persistência de polo e acessivel_pcd=false na área + ingestão de 10_areas_salas.geojson
    const insertArea = chamadasSql.find((c) => c.sql.includes('INSERT INTO campus_areas_salas'));
    expect(insertArea.params[1]).toBe('via_corpvs');
    expect(insertArea.params[9]).toBe(false);

    fs.writeFileSync(
      path.join(camadasDir, '10_areas_salas.geojson'),
      JSON.stringify({
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            id: 'VIA-T-ATENDIMENTO-AREA',
            geometry: {
              type: 'Polygon',
              coordinates: [
                [
                  [-38.49995, -3.75005],
                  [-38.49985, -3.75005],
                  [-38.49985, -3.74995],
                  [-38.49995, -3.74995],
                  [-38.49995, -3.75005],
                ],
              ],
            },
            properties: {
              id: 'VIA-T-ATENDIMENTO-AREA',
              porta_id: 'VIA-T-ATENDIMENTO',
              no_referencia_id: 'VIA-T-ATENDIMENTO',
              nome: 'Atendimento',
              rotulo: 'Atendimento',
              camada: 'areas_salas',
              tipo: 'atendimento',
              pavimento: 1,
              andares: 0,
              acessivel_pcd: true,
            },
          },
        ],
      })
    );
    chamadasSql.length = 0;
    const resumoComSalas = await ingerirPolo(mockClient, config);
    expect(resumoComSalas.totalAreas).toBe(2);
    const insertsAreas = chamadasSql.filter((c) =>
      c.sql.includes('INSERT INTO campus_areas_salas')
    );
    expect(insertsAreas[1].params[2]).toBe('VIA-T-ATENDIMENTO');
    expect(insertsAreas[1].params[7]).toBe(1);
    expect(insertsAreas[1].params[8]).toBe(0);

    // Valida falha antes da transação quando pasta do polo não existe
    const cfgInexistente = resolverConfigPolo('polo_inexistente', {
      camadasDir: path.join(camadasDir, 'nao-existe'),
    });
    await expect(ingerirPolo(mockClient, cfgInexistente)).rejects.toThrow(
      'Diretório de camadas não encontrado'
    );
  });

  it('export.js: deve filtrar todas as queries por polo e exportar exclusivamente no diretório do polo', async () => {
    const camadasDir = criarTempDir('ltd-export-camadas-');
    const outputDir = criarTempDir('ltd-export-output-');

    fs.writeFileSync(
      path.join(camadasDir, '09_rotulos_blocos.geojson'),
      JSON.stringify({
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            id: 'VIA-BLOCO-A-ROTULO',
            geometry: { type: 'Point', coordinates: [-38.5, -3.75] },
            properties: {
              id: 'VIA-BLOCO-A-ROTULO',
              nome: 'Sede Via Corpvs',
              rotulo: 'Sede',
              camada: 'rotulos_blocos',
              tipo: 'rotulo_bloco',
            },
          },
        ],
      })
    );

    const queriesExecutadas = [];
    const mockClient = {
      async query(sql, params = []) {
        queriesExecutadas.push({ sql, params });
        if (sql.includes('SELECT DISTINCT pavimento')) {
          return { rows: [{ pavimento: 0 }] };
        }
        if (sql.includes('AS geojson')) {
          return {
            rows: [
              {
                geojson: {
                  type: 'FeatureCollection',
                  features: [],
                },
              },
            ],
          };
        }
        return {
          rows: [
            {
              origem: 'VIA-T-PORTARIA',
              destino: 'VIA-T-ATENDIMENTO',
              metros: 10,
              distancia: 10,
              pcd: true,
              acessivel: true,
              pavimento: 0,
              transicao_andar: false,
              instrucao: 'Siga até Atendimento',
            },
          ],
        };
      },
    };

    const config = resolverConfigPolo('via_corpvs', { camadasDir, outputDir });
    const resultado = await exportarPolo(mockClient, config);

    expect(resultado.polo).toBe('via_corpvs');
    expect(resultado.pavimentos).toEqual([0]);

    for (const q of queriesExecutadas) {
      expect(q.params).toContain('via_corpvs');
      expect(q.sql).not.toContain('PAR-CORR-RAMAL-ESTACIONAMENTO');
    }

    const queryGeojson = queriesExecutadas.find((q) => q.sql.includes('AS geojson'));
    expect(queryGeojson.sql).toContain("WHEN no_referencia_id IS NOT NULL THEN 'areas_salas'");
    expect(queryGeojson.sql).toContain('(pavimento = $1 OR (pavimento = 0 AND andares > $1))');

    expect(fs.existsSync(path.join(outputDir, 'campus_via_corpvs_p0.geojson'))).toBe(true);
    expect(fs.existsSync(path.join(outputDir, 'grafo_via_corpvs_p0.json'))).toBe(true);
    expect(fs.existsSync(path.join(outputDir, 'grafo_via_corpvs_completo.json'))).toBe(true);
    expect(fs.existsSync(path.join(outputDir, '09_rotulos_blocos.geojson'))).toBe(true);

    // Erro explícito se tentar exportar polo sem nós no banco
    const clientVazio = {
      async query() {
        return { rows: [] };
      },
    };
    await expect(exportarPolo(clientVazio, config)).rejects.toThrow(
      'Nenhum nó encontrado no PostGIS para o polo "via_corpvs"'
    );
  });

  it('Core (dijkstra.js + snapping.js): deve calcular rota PCD e resolver QR Code em polo genérico sem depender de IDs PAR-*', () => {
    const fcVia = {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          id: 'VIA-T-PORTARIA',
          geometry: { type: 'Point', coordinates: [-38.5005, -3.75] },
          properties: {
            id: 'VIA-T-PORTARIA',
            nome: 'Portaria Via Corpvs',
            rotulo: 'Portaria',
            slug_qrcode: 'portaria_principal',
            camada: 'entradas',
            tipo: 'qrcode',
            pavimento: 0,
            acessivel_pcd: true,
          },
        },
        {
          type: 'Feature',
          id: 'VIA-T-ESCADA',
          geometry: { type: 'Point', coordinates: [-38.5002, -3.75] },
          properties: {
            id: 'VIA-T-ESCADA',
            nome: 'Escada Principal',
            camada: 'entradas',
            tipo: 'escada',
            pavimento: 0,
            acessivel_pcd: false,
          },
        },
        {
          type: 'Feature',
          id: 'VIA-1-ESCADA',
          geometry: { type: 'Point', coordinates: [-38.5002, -3.75] },
          properties: {
            id: 'VIA-1-ESCADA',
            nome: 'Escada 1º Andar',
            camada: 'entradas',
            tipo: 'escada',
            pavimento: 1,
            acessivel_pcd: false,
          },
        },
        {
          type: 'Feature',
          id: 'VIA-T-ELEVADOR',
          geometry: { type: 'Point', coordinates: [-38.5001, -3.7501] },
          properties: {
            id: 'VIA-T-ELEVADOR',
            nome: 'Elevador PCD',
            camada: 'entradas',
            tipo: 'rampa_elevador',
            pavimento: 0,
            acessivel_pcd: true,
          },
        },
        {
          type: 'Feature',
          id: 'VIA-1-ELEVADOR',
          geometry: { type: 'Point', coordinates: [-38.5001, -3.7501] },
          properties: {
            id: 'VIA-1-ELEVADOR',
            nome: 'Elevador PCD 1º',
            camada: 'entradas',
            tipo: 'rampa_elevador',
            pavimento: 1,
            acessivel_pcd: true,
          },
        },
        {
          type: 'Feature',
          id: 'VIA-1-SALA-101',
          geometry: { type: 'Point', coordinates: [-38.5, -3.7501] },
          properties: {
            id: 'VIA-1-SALA-101',
            nome: 'Sala 101',
            camada: 'rotulos_salas',
            tipo: 'sala',
            pavimento: 1,
            acessivel_pcd: true,
          },
        },
      ],
    };

    const origemQr = resolverOrigemPorQRCode(fcVia, 'portaria_principal');
    expect(origemQr).not.toBeNull();
    expect(origemQr.id).toBe('VIA-T-PORTARIA');

    const pontos = fcVia.features.map((f) => ({
      id: f.properties.id,
      nome: f.properties.nome,
      andar: f.properties.pavimento,
      tipo: f.properties.tipo,
      acessivel_pcd: f.properties.acessivel_pcd,
    }));

    const conexoes = [
      {
        origem: 'VIA-T-PORTARIA',
        destino: 'VIA-T-ESCADA',
        distancia: 5,
        acessivel: true,
        pavimento: 0,
      },
      {
        origem: 'VIA-T-ESCADA',
        destino: 'VIA-1-ESCADA',
        distancia: 4,
        acessivel: false,
        pavimento: 1,
      },
      {
        origem: 'VIA-1-ESCADA',
        destino: 'VIA-1-SALA-101',
        distancia: 5,
        acessivel: true,
        pavimento: 1,
      },
      {
        origem: 'VIA-T-PORTARIA',
        destino: 'VIA-T-ELEVADOR',
        distancia: 12,
        acessivel: true,
        pavimento: 0,
      },
      {
        origem: 'VIA-T-ELEVADOR',
        destino: 'VIA-1-ELEVADOR',
        distancia: 4,
        acessivel: true,
        pavimento: 1,
      },
      {
        origem: 'VIA-1-ELEVADOR',
        destino: 'VIA-1-SALA-101',
        distancia: 6,
        acessivel: true,
        pavimento: 1,
      },
    ];

    const rotaPadrao = calcularMenorCaminho(
      { pontos, conexoes },
      'VIA-T-PORTARIA',
      'VIA-1-SALA-101',
      false
    );
    expect(rotaPadrao.sucesso).toBe(true);
    expect(rotaPadrao.caminho.some((p) => p.id === 'VIA-T-ESCADA')).toBe(true);

    const rotaPcd = calcularMenorCaminho(
      { pontos, conexoes },
      'VIA-T-PORTARIA',
      'VIA-1-SALA-101',
      true
    );
    expect(rotaPcd.sucesso).toBe(true);
    expect(rotaPcd.caminho.some((p) => p.id === 'VIA-T-ESCADA')).toBe(false);
    expect(rotaPcd.caminho.some((p) => p.id === 'VIA-T-ELEVADOR')).toBe(true);
  });
});

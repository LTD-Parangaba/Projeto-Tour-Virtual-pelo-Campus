import { describe, expect, it } from 'bun:test';
import fs from 'fs';
import path from 'path';
import { calcularMenorCaminho, NOS_ESCADA_CONHECIDOS } from '../packages/core/dijkstra.js';
import {
  ancorarCliqueNoGrafo,
  findNearest,
  getDistance,
  normalizarCoordenada,
  resolverOrigemPorQRCode,
} from '../packages/core/snapping.js';

const dataDir = path.resolve(import.meta.dir, '../apps/web/public/data');
const grafoP0Path = path.join(dataDir, 'grafo_parangaba_p0.json');
const grafoCompletoPath = path.join(dataDir, 'grafo_parangaba_completo.json');
const geojsonP0Path = path.join(dataDir, 'campus_parangaba_p0.geojson');
const geojsonP1Path = path.join(dataDir, 'campus_parangaba_p1.geojson');
const geojsonP2Path = path.join(dataDir, 'campus_parangaba_p2.geojson');

describe('Quality Gate: Estresse de Wayfinding, Integração Dijkstra & Casos Adversos', () => {
  it('Integração Real PostGIS -> Dijkstra (Térreo): deve calcular rota de ida e de volta somando números reais (sem concatenar strings)', () => {
    const grafo = JSON.parse(fs.readFileSync(grafoP0Path, 'utf8'));
    const geojson = JSON.parse(fs.readFileSync(geojsonP0Path, 'utf8'));

    const pontos = geojson.features
      .filter((f) => f.geometry.type === 'Point')
      .map((f) => ({
        id: f.properties.id || f.id,
        nome: f.properties.nome,
        andar: f.properties.pavimento,
      }));

    const dadosCampus = {
      pontos,
      conexoes: grafo,
    };

    // Ida e Volta reais: Portaria Principal -> Cantina pelo corredor esquerdo segmentado
    const rotaIda = calcularMenorCaminho(dadosCampus, 'PAR-T-PORTARIA', 'PAR-T-CANTINA', true);
    expect(rotaIda.sucesso).toBe(true);
    expect(typeof rotaIda.distanciaTotal).toBe('number');
    expect(rotaIda.distanciaTotal).toBeCloseTo(44.0, 2);

    const rotaVolta = calcularMenorCaminho(dadosCampus, 'PAR-T-CANTINA', 'PAR-T-PORTARIA', true);
    expect(rotaVolta.sucesso).toBe(true);
    expect(typeof rotaVolta.distanciaTotal).toBe('number');
    expect(rotaVolta.distanciaTotal).toBeCloseTo(44.0, 2);
  });

  it('Integração Multi-Andar Real (Térreo -> 1º e 2º Andar): deve desviar de escadas no modo PCD e respeitar isolamento da Secretaria', () => {
    const grafoCompleto = JSON.parse(fs.readFileSync(grafoCompletoPath, 'utf8'));
    const geojsons = [geojsonP0Path, geojsonP1Path, geojsonP2Path].map((p) =>
      JSON.parse(fs.readFileSync(p, 'utf8'))
    );

    const mapaPontos = new Map();
    for (const gj of geojsons) {
      for (const f of gj.features) {
        if (f.geometry.type === 'Point') {
          const id = f.properties.id || f.id;
          if (!mapaPontos.has(id)) {
            mapaPontos.set(id, {
              id,
              nome: f.properties.nome,
              andar: f.properties.pavimento,
              tipo: f.properties.tipo,
              acessivel_pcd: f.properties.acessivel_pcd,
            });
          }
        }
      }
    }

    const dadosMultiAndar = {
      pontos: Array.from(mapaPontos.values()),
      conexoes: grafoCompleto,
    };

    // Sem restrição PCD (Portaria -> H202 no 2º Andar): usa Escada Central
    const rotaPadrao = calcularMenorCaminho(dadosMultiAndar, 'PAR-T-PORTARIA', 'PAR-2-H202', false);
    expect(rotaPadrao.sucesso).toBe(true);
    expect(rotaPadrao.caminho.some((p) => p.id === 'PAR-T-ESCADA-F')).toBe(true);

    // Com filtro PCD ativo: ignora todas as escadas e sobe por Rampa PCD 1 (0->1) + Elevador H (1<->2)
    const rotaPcd = calcularMenorCaminho(dadosMultiAndar, 'PAR-T-PORTARIA', 'PAR-2-H202', true);
    expect(rotaPcd.sucesso).toBe(true);
    expect(rotaPcd.caminho.some((p) => NOS_ESCADA_CONHECIDOS.has(p.id))).toBe(false);
    expect(rotaPcd.caminho.some((p) => p.id === 'PAR-T-RAMPA-PCD-1')).toBe(true);
    expect(rotaPcd.caminho.some((p) => p.id === 'PAR-1-ELEVADOR-H')).toBe(true);

    // Rota Ala Isolada Secretaria / NAE 1º Andar (Portaria -> Coord. EAD via Elevador PCD)
    const rotaSecretaria1Andar = calcularMenorCaminho(
      dadosMultiAndar,
      'PAR-T-PORTARIA',
      'PAR-1-COORD-EAD',
      true
    );
    expect(rotaSecretaria1Andar.sucesso).toBe(true);
    expect(rotaSecretaria1Andar.caminho.some((p) => p.id === 'PAR-T-ELEVADOR-SECRETARIA')).toBe(
      true
    );
    expect(rotaSecretaria1Andar.caminho.some((p) => p.id === 'PAR-1-ELEVADOR-SEC')).toBe(true);

    // Vertentes do NAE (Térreo <-> 1º Andar): NAE -> P.E. via Escada NAE (padrão) vs Mini Mercado via Elevador PCD
    const rotaNaeViaEscada = calcularMenorCaminho(dadosMultiAndar, 'PAR-T-NAE', 'PAR-1-PE', false);
    expect(rotaNaeViaEscada.sucesso).toBe(true);
    expect(rotaNaeViaEscada.caminho.some((p) => p.id === 'PAR-T-ESCADA-SECRETARIA')).toBe(true);
    expect(rotaNaeViaEscada.caminho.some((p) => p.id === 'PAR-1-ESCADA-SEC')).toBe(true);

    const rotaNaePcdMercado = calcularMenorCaminho(
      dadosMultiAndar,
      'PAR-T-NAE',
      'PAR-1-MERCADO',
      true
    );
    expect(rotaNaePcdMercado.sucesso).toBe(true);
    expect(rotaNaePcdMercado.caminho.some((p) => NOS_ESCADA_CONHECIDOS.has(p.id))).toBe(false);
    expect(rotaNaePcdMercado.caminho.some((p) => p.id === 'PAR-T-ELEVADOR-SECRETARIA')).toBe(true);
    expect(rotaNaePcdMercado.caminho.some((p) => p.id === 'PAR-1-ELEVADOR-SEC')).toBe(true);

    // Garante isolamento da Ala Secretaria no 1º Andar: para ir de CPA (1º) até H102 (1º) deve descer ao Térreo
    const rotaSecParaH102 = calcularMenorCaminho(dadosMultiAndar, 'PAR-1-CPA', 'PAR-1-H102', true);
    expect(rotaSecParaH102.sucesso).toBe(true);
    expect(rotaSecParaH102.caminho.some((p) => p.andar === 0)).toBe(true);

    // Rota 1º Andar -> 2º Andar Bloco H no Modo PCD (1H101 -> H201): usa Elevador H (1<->2) sem usar escadas
    const rota1Para2Pcd = calcularMenorCaminho(dadosMultiAndar, 'PAR-1-1H101', 'PAR-2-H201', true);
    expect(rota1Para2Pcd.sucesso).toBe(true);
    expect(rota1Para2Pcd.caminho.some((p) => NOS_ESCADA_CONHECIDOS.has(p.id))).toBe(false);
    expect(rota1Para2Pcd.caminho.some((p) => p.id === 'PAR-1-ELEVADOR-H')).toBe(true);
    expect(rota1Para2Pcd.caminho.some((p) => p.id === 'PAR-2-ELEVADOR-H')).toBe(true);
  });

  it('Bifurcação da Cantina no Térreo (2 Caminhos Reais): alterna entre Escada Central e Rampa PCD 2 / NAE sem atalhos ilegais', () => {
    const grafo = JSON.parse(fs.readFileSync(grafoP0Path, 'utf8'));
    const geojson = JSON.parse(fs.readFileSync(geojsonP0Path, 'utf8'));

    const pontos = geojson.features
      .filter((f) => f.geometry.type === 'Point')
      .map((f) => ({
        id: f.properties.id || f.id,
        nome: f.properties.nome,
        andar: f.properties.pavimento,
        tipo: f.properties.tipo,
        acessivel_pcd: f.properties.acessivel_pcd,
      }));

    // Caminho 1 (Sem restrição PCD): PAR-T-CANTINA -> PAR-T-ESCADA-F pelo corredor real
    const rotaEscada = calcularMenorCaminho(
      { pontos, conexoes: grafo },
      'PAR-T-CANTINA',
      'PAR-T-ESCADA-F',
      false
    );
    expect(rotaEscada.sucesso).toBe(true);
    expect(rotaEscada.distanciaTotal).toBeCloseTo(41.7, 2);

    // Caminho 2 (Acessível PCD): PAR-T-CANTINA -> PAR-T-BEBEDOURO-E via Rampa PCD 2 -> Bloco E
    const rotaRampaPcd2 = calcularMenorCaminho(
      { pontos, conexoes: grafo },
      'PAR-T-CANTINA',
      'PAR-T-BEBEDOURO-E',
      true
    );
    expect(rotaRampaPcd2.sucesso).toBe(true);
    expect(rotaRampaPcd2.caminho.some((p) => p.id === 'PAR-T-RAMPA-PCD-2')).toBe(true);

    // Caminho para o NAE (Térreo) partindo da Cantina e travessia direta NAE <-> SEP pela junção única (t = 0.29)
    const rotaNae = calcularMenorCaminho(
      { pontos, conexoes: grafo },
      'PAR-T-CANTINA',
      'PAR-T-NAE',
      true
    );
    expect(rotaNae.sucesso).toBe(true);
    expect(rotaNae.caminho.some((p) => p.id === 'PAR-T-JUNC-NAE')).toBe(true);

    const rotaNaeSep = calcularMenorCaminho(
      { pontos, conexoes: grafo },
      'PAR-T-NAE',
      'PAR-T-SEP',
      true
    );
    expect(rotaNaeSep.sucesso).toBe(true);
    expect(rotaNaeSep.caminho.map((p) => p.id)).toEqual([
      'PAR-T-NAE',
      'PAR-T-JUNC-NAE',
      'PAR-T-SEP',
    ]);
    expect(rotaNaeSep.distanciaTotal).toBeCloseTo(12.4, 1);
  });

  it('Snapping Trigonométrico (packages/core/snapping.js): deve calcular Haversine, ancorar cliques e resolver QR Codes', () => {
    const geojson = JSON.parse(fs.readFileSync(geojsonP0Path, 'utf8'));

    // Normalização de coordenadas em 3 formatos
    expect(normalizarCoordenada([-38.5745, -3.7665])).toEqual({ x: -38.5745, y: -3.7665 });
    expect(normalizarCoordenada({ x: 10, y: 20 })).toEqual({ x: 10, y: 20 });
    expect(normalizarCoordenada({ longitude: -38.57, latitude: -3.76 })).toEqual({
      x: -38.57,
      y: -3.76,
    });

    // Distância Euclidiana vs Haversine WGS84
    expect(getDistance([0, 0], [3, 4])).toBe(5);
    const distPortariaLtd = getDistance([-38.574519, -3.766498], [-38.574532, -3.766669]);
    expect(distPortariaLtd).toBeGreaterThan(15);
    expect(distPortariaLtd).toBeLessThan(25);

    // Snapping de clique próximo ao SEP (grid(0.29, 0.08) = [-38.574664, -3.766681]) e ao NAE ([-38.574565, -3.766732])
    const noAncorado = ancorarCliqueNoGrafo([-38.574664, -3.766681], geojson, {
      pavimento: 0,
      apenasAcessivelPCD: true,
    });
    expect(noAncorado).not.toBeNull();
    expect(noAncorado.id).toBe('PAR-T-SEP');
    expect(noAncorado.distanciaMetros).toBe(0);

    const noAncoradoNae = ancorarCliqueNoGrafo([-38.574565, -3.766732], geojson, {
      pavimento: 0,
      apenasAcessivelPCD: true,
    });
    expect(noAncoradoNae).not.toBeNull();
    expect(noAncoradoNae.id).toBe('PAR-T-NAE');
    expect(noAncoradoNae.distanciaMetros).toBe(0);

    // Resolução de QR Code por slug e por ID canônico (incluindo Escada NAE e Elevador PCD)
    const qrPortaria = resolverOrigemPorQRCode(geojson, 'portaria_principal');
    expect(qrPortaria).not.toBeNull();
    expect(qrPortaria.id).toBe('PAR-T-PORTARIA');

    const qrEscadaNae = resolverOrigemPorQRCode(geojson, 'escada_secretaria');
    expect(qrEscadaNae).not.toBeNull();
    expect(qrEscadaNae.id).toBe('PAR-T-ESCADA-SECRETARIA');
    expect(qrEscadaNae.rotulo).toBe('Escada NAE');

    const qrPassagemH = resolverOrigemPorQRCode(geojson, 'passagem_bloco_h');
    expect(qrPassagemH).not.toBeNull();
    expect(qrPassagemH.id).toBe('PAR-T-PASSAGEM-BLOCO-H');

    expect(findNearest([0, 0], [])).toBeNull();
    expect(resolverOrigemPorQRCode(geojson, '')).toBeNull();
    expect(resolverOrigemPorQRCode(geojson, "<script>alert('xss')</script>")).toBeNull();

    // Blindagem contra coerção silenciosa e CRS misto
    expect(() => normalizarCoordenada([null, null])).toThrow();
    expect(() => normalizarCoordenada([false, true])).toThrow();
    expect(() => normalizarCoordenada(['', ''])).toThrow();
    expect(() => normalizarCoordenada([NaN, NaN])).toThrow();
    expect(() => normalizarCoordenada({ x: Infinity, y: 0 })).toThrow();
    expect(() => getDistance([-38.5745, -3.7665], [0, 0])).toThrow();

    // Coordenadas WGS84 fora do Ceará (ex: São Paulo) devem continuar usando Haversine (> 2000 km)
    expect(getDistance([-38.5745, -3.7665], [-46.6333, -23.5505])).toBeGreaterThan(2000000);
  });

  it('Estresse PCD: deve retornar falha estruturada em < 15ms sem loop infinito quando só houver escada', () => {
    const campusMock = {
      pontos: [
        { id: 'PAR-T-PORTARIA', nome: 'Entrada', andar: 0 },
        { id: 'PAR-T-ESCADA', nome: 'Escada Térreo', andar: 0 },
        { id: 'PAR-1-ESCADA', nome: 'Escada 1º Andar', andar: 1 },
        { id: 'PAR-1-S201', nome: 'Sala 201', andar: 1 },
      ],
      conexoes: [
        { origem: 'PAR-T-PORTARIA', destino: 'PAR-T-ESCADA', distancia: 15, acessivel: true },
        {
          origem: 'PAR-T-ESCADA',
          destino: 'PAR-1-ESCADA',
          distancia: 5,
          acessivel: false,
          tipo: 'escada',
        },
        { origem: 'PAR-1-ESCADA', destino: 'PAR-1-S201', distancia: 10, acessivel: true },
      ],
    };

    const inicio = Date.now();
    const resultado = calcularMenorCaminho(campusMock, 'PAR-T-PORTARIA', 'PAR-1-S201', true);
    const duracao = Date.now() - inicio;

    expect(duracao).toBeLessThan(15);
    expect(resultado.sucesso).toBe(false);
    expect(resultado.mensagemErro).toContain('livre de escadas');
  });

  it('Estresse QR Code (?loc=...): deve neutralizar payloads XSS e fazer fallback para PAR-T-PORTARIA', () => {
    const nosValidos = new Set(['PAR-T-PORTARIA', 'PAR-T-CANTINA', 'PAR-T-LTD']);

    function sanitizarParametroLoc(rawLoc) {
      if (!rawLoc || typeof rawLoc !== 'string') {
        return { valido: false, id: 'PAR-T-PORTARIA' };
      }
      const limpo = rawLoc
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9_-]/g, '');
      if (!limpo || !nosValidos.has(limpo)) {
        return { valido: false, id: 'PAR-T-PORTARIA' };
      }
      return { valido: true, id: limpo };
    }

    const xss = sanitizarParametroLoc("<script>alert('xss')</script>");
    expect(xss.valido).toBe(false);
    expect(xss.id).toBe('PAR-T-PORTARIA');

    const validoSujo = sanitizarParametroLoc('  par-t-ltd ');
    expect(validoSujo.valido).toBe(true);
    expect(validoSujo.id).toBe('PAR-T-LTD');
  });
});

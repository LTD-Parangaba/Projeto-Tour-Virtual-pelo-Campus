import { describe, expect, it } from 'bun:test';
import fs from 'fs';
import path from 'path';
import { calcularMenorCaminho } from '../packages/core/dijkstra.js';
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

    // Ida: Portaria Principal -> Cantina (PAR-T-PORTARIA -> PAR-T-LTD [7.3m] -> PAR-T-SECRETARIA [7.3m] -> PAR-T-CANTINA [7.3m] = 21.9m)
    const rotaIda = calcularMenorCaminho(dadosCampus, 'PAR-T-PORTARIA', 'PAR-T-CANTINA', true);
    expect(rotaIda.sucesso).toBe(true);
    expect(typeof rotaIda.distanciaTotal).toBe('number');
    expect(rotaIda.distanciaTotal).toBeCloseTo(21.9, 2);

    // Volta: Cantina -> Portaria Principal
    const rotaVolta = calcularMenorCaminho(dadosCampus, 'PAR-T-CANTINA', 'PAR-T-PORTARIA', true);
    expect(rotaVolta.sucesso).toBe(true);
    expect(typeof rotaVolta.distanciaTotal).toBe('number');
    expect(rotaVolta.distanciaTotal).toBeCloseTo(21.9, 2);
  });

  it('Integração Multi-Andar Real (Térreo -> 1º e 2º Andar): deve desviar de escadas no modo PCD e acessar Secretaria 1º Andar via Elevador', () => {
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
            });
          }
        }
      }
    }

    const dadosMultiAndar = {
      pontos: Array.from(mapaPontos.values()),
      conexoes: grafoCompleto,
    };

    // Sem restrição PCD (Portaria -> Lab. Hardware H202 no 2º Andar): sobe direto pela escada do Bloco H (PAR-T-ACESSO-H), sem precisar da Rampa F
    const rotaPadrao = calcularMenorCaminho(dadosMultiAndar, 'PAR-T-PORTARIA', 'PAR-2-H202', false);
    expect(rotaPadrao.sucesso).toBe(true);
    expect(rotaPadrao.caminho.some((p) => p.id === 'PAR-T-ACESSO-H')).toBe(true);
    expect(rotaPadrao.caminho.some((p) => p.id === 'PAR-T-RAMPA-F')).toBe(false);

    // Com filtro PCD ativo: ignora o acesso de escada no Térreo (PAR-T-BLOCO-H -> PAR-T-ACESSO-H) e sobe obrigatoriamente pela Rampa/Elevador (PAR-T-RAMPA-F)
    const rotaPcd = calcularMenorCaminho(dadosMultiAndar, 'PAR-T-PORTARIA', 'PAR-2-H202', true);
    expect(rotaPcd.sucesso).toBe(true);
    expect(rotaPcd.caminho.some((p) => p.id === 'PAR-T-RAMPA-F')).toBe(true);
    expect(rotaPcd.caminho.some((p) => p.id === 'PAR-T-BLOCO-H')).toBe(false);
    expect(rotaPcd.distanciaTotal).toBeGreaterThan(rotaPadrao.distanciaTotal);

    // Nova Rota 1º Andar (Secretaria do Aluno 1º Andar via Elevador PCD da Secretaria)
    const rotaSecretaria1Andar = calcularMenorCaminho(
      dadosMultiAndar,
      'PAR-T-PORTARIA',
      'PAR-1-SECRETARIA',
      true
    );
    expect(rotaSecretaria1Andar.sucesso).toBe(true);
    expect(rotaSecretaria1Andar.caminho.some((p) => p.id === 'PAR-T-ELEVADOR-SECRETARIA')).toBe(
      true
    );

    // Rota 1º Andar -> 2º Andar no Modo PCD (PAR-1-H101 -> PAR-2-H201): proibido trocar de andar pela escada PAR-T-ACESSO-H; deve usar PAR-T-RAMPA-F
    const rota1Para2Pcd = calcularMenorCaminho(dadosMultiAndar, 'PAR-1-H101', 'PAR-2-H201', true);
    expect(rota1Para2Pcd.sucesso).toBe(true);
    expect(rota1Para2Pcd.caminho.some((p) => p.id === 'PAR-T-RAMPA-F')).toBe(true);
  });

  it('Bifurcação da Cantina no Térreo (2 Caminhos Reais): alterna entre Escada Central (7.3m) e Rampa PCD 2 quando filtro PCD é ativado', () => {
    const grafo = JSON.parse(fs.readFileSync(grafoP0Path, 'utf8'));
    const geojson = JSON.parse(fs.readFileSync(geojsonP0Path, 'utf8'));

    const pontos = geojson.features
      .filter((f) => f.geometry.type === 'Point')
      .map((f) => ({
        id: f.properties.id || f.id,
        nome: f.properties.nome,
        andar: f.properties.pavimento,
      }));

    // Caminho 1 (Sem restrição PCD): PAR-T-CANTINA -> PAR-T-MESAS (4.6m) -> PAR-T-ESCADA-F (2.7m) = 7.3m
    const rotaEscada = calcularMenorCaminho(
      { pontos, conexoes: grafo },
      'PAR-T-CANTINA',
      'PAR-T-ESCADA-F',
      false
    );
    expect(rotaEscada.sucesso).toBe(true);
    expect(rotaEscada.distanciaTotal).toBeCloseTo(7.3, 2);

    // Caminho 2 (Acessível PCD): PAR-T-CANTINA -> PAR-T-BLOCO-E passando pelo corredor da Rampa PCD 2 (31.7m)
    const rotaRampaPcd2 = calcularMenorCaminho(
      { pontos, conexoes: grafo },
      'PAR-T-CANTINA',
      'PAR-T-BLOCO-E',
      true
    );
    expect(rotaRampaPcd2.sucesso).toBe(true);
    expect(rotaRampaPcd2.distanciaTotal).toBeCloseTo(31.7, 2);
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

    // Snapping de clique próximo ao SAP (grid(0.29, 0.08) = [-38.574664, -3.766681])
    const noAncorado = ancorarCliqueNoGrafo([-38.574664, -3.766681], geojson, {
      pavimento: 0,
      apenasAcessivelPCD: true,
    });
    expect(noAncorado).not.toBeNull();
    expect(noAncorado.id).toBe('PAR-T-SAP');
    expect(noAncorado.distanciaMetros).toBe(0);

    // Resolução de QR Code por slug e por ID canônico
    const qrPortaria = resolverOrigemPorQRCode(geojson, 'portaria_principal');
    expect(qrPortaria).not.toBeNull();
    expect(qrPortaria.id).toBe('PAR-T-PORTARIA');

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

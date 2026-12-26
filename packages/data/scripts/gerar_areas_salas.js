import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../../..');
const DIR_CAMADAS_PADRAO = path.join(ROOT, 'packages/data/camadas-geolibre');
const DIR_WEB_DATA_PADRAO = path.join(ROOT, 'apps/web/public/data');

// Base ortogonal canônica da Estácio Parangaba (mesma de gerar_camadas.js)
const ORIGEM_ESQ = [-38.574525, -3.766495];
const VETOR_VERT = [-0.00036, -0.000702];
const VETOR_HORIZ = [-0.00043, 0.0002215];
const DET = VETOR_VERT[0] * VETOR_HORIZ[1] - VETOR_VERT[1] * VETOR_HORIZ[0];

const TIPOS_IGNORADOS_COMO_POLIGONO_SALA = new Set([
  'estacionamento',
  'convivencia',
  'intersecao',
  'corredor',
  'qrcode',
  'acesso',
  'passagem_inferior',
  'rampa',
  'rampa_elevador',
]);

const IDS_IGNORADOS = new Set([
  'PAR-T-ESTACIONAMENTO',
  'PAR-T-ESTACIONAMENTO-2',
  'PAR-T-PRACA',
  'PAR-T-MESAS',
]);

const PAVIMENTOS_CONFIG = [
  {
    pav: 0,
    salasFile: '04_rotulos_salas.geojson',
    corrFile: '02_corredores_centerlines.geojson',
    webFile: 'campus_parangaba_p0.geojson',
  },
  {
    pav: 1,
    salasFile: '06_salas_1_andar.geojson',
    corrFile: '05_corredores_1_andar.geojson',
    webFile: 'campus_parangaba_p1.geojson',
  },
  {
    pav: 2,
    salasFile: '08_salas_2_andar.geojson',
    corrFile: '07_corredores_2_andar.geojson',
    webFile: 'campus_parangaba_p2.geojson',
  },
];

function toGrid([lon, lat]) {
  const dx = lon - ORIGEM_ESQ[0];
  const dy = lat - ORIGEM_ESQ[1];
  const t = (dx * VETOR_HORIZ[1] - dy * VETOR_HORIZ[0]) / DET;
  const s = (VETOR_VERT[0] * dy - VETOR_VERT[1] * dx) / DET;
  return [t, s];
}

function fromGrid(t, s) {
  return [
    Number((ORIGEM_ESQ[0] + VETOR_VERT[0] * t + VETOR_HORIZ[0] * s).toFixed(6)),
    Number((ORIGEM_ESQ[1] + VETOR_VERT[1] * t + VETOR_HORIZ[1] * s).toFixed(6)),
  ];
}

function retanguloGrid(tMin, tMax, sMin, sMax) {
  return [
    [
      fromGrid(tMin, sMin),
      fromGrid(tMin, sMax),
      fromGrid(tMax, sMax),
      fromGrid(tMax, sMin),
      fromGrid(tMin, sMin),
    ],
  ];
}

function pontoEmAnel(pt, anel) {
  const [x, y] = pt;
  let inside = false;
  for (let i = 0, j = anel.length - 1; i < anel.length; j = i++) {
    const [xi, yi] = anel[i];
    const [xj, yj] = anel[j];
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) {
      inside = !inside;
    }
  }
  return inside;
}

function pontoEmPoligono(pt, geometry) {
  if (!geometry) {
    return false;
  }
  if (geometry.type === 'Polygon') {
    return pontoEmAnel(pt, geometry.coordinates[0]);
  }
  if (geometry.type === 'MultiPolygon') {
    return geometry.coordinates.some((poly) => pontoEmAnel(pt, poly[0]));
  }
  return false;
}

function obterRotuloCurto(props) {
  const rotulo = String(props?.rotulo || props?.nome || '').trim();
  const semSub = rotulo.split('—')[0].split(' - ')[0].split(' (')[0].trim();
  return semSub.length > 18 ? `${semSub.slice(0, 17)}…` : semSub;
}

function carregarJson(caminho) {
  return JSON.parse(fs.readFileSync(caminho, 'utf8').replace(/^\uFEFF/, ''));
}

function ehSalaElegivel(feature) {
  const id = String(feature?.properties?.id || feature?.id || '').trim();
  const tipo = String(feature?.properties?.tipo || 'sala').toLowerCase();
  return (
    Boolean(id) &&
    !IDS_IGNORADOS.has(id) &&
    !TIPOS_IGNORADOS_COMO_POLIGONO_SALA.has(tipo) &&
    !/bebedouro/i.test(id)
  );
}

function obterSegmentosCorredorGrid(corredoresGeo) {
  const segmentos = [];
  for (const feat of corredoresGeo.features || []) {
    if (feat.geometry?.type !== 'LineString') {
      continue;
    }
    const coords = feat.geometry.coordinates;
    if (coords.length < 2) {
      continue;
    }
    const origemId = String(feat.properties?.origem_id || feat.properties?.source || '');
    const destinoId = String(feat.properties?.destino_id || feat.properties?.target || '');
    for (let i = 0; i < coords.length - 1; i++) {
      segmentos.push({
        a: toGrid(coords[i]),
        b: toGrid(coords[i + 1]),
        origemId,
        destinoId,
      });
    }
  }
  return segmentos;
}

function encontrarDistanciaAteParede(t0, s0, dirT, dirS, maxDist, blocoGeom) {
  if (!blocoGeom) {
    return maxDist;
  }
  let lo = 0.005;
  let hi = maxDist;
  if (pontoEmPoligono(fromGrid(t0 + dirT * hi, s0 + dirS * hi), blocoGeom)) {
    return hi;
  }
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) / 2;
    if (pontoEmPoligono(fromGrid(t0 + dirT * mid, s0 + dirS * mid), blocoGeom)) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return Math.max(0.008, lo - 0.004);
}

function limitarPorCorredor(bounds, id, t0, s0, segmentosGrid) {
  const ramal = segmentosGrid.find((seg) => seg.origemId === id || seg.destinoId === id);
  if (!ramal) {
    return;
  }
  const outro = ramal.origemId === id ? ramal.b : ramal.a;
  const dtCorr = outro[0] - t0;
  const dsCorr = outro[1] - s0;
  const folgaCorrT = 0.015;
  const folgaCorrS = 0.024;

  if (Math.abs(dtCorr) > Math.abs(dsCorr) && Math.abs(dtCorr) > 0.005) {
    const limite = Math.max(0.012, Math.abs(dtCorr) - folgaCorrT);
    if (dtCorr > 0) {
      bounds.dTPos = Math.min(bounds.dTPos, limite);
    } else {
      bounds.dTNeg = Math.min(bounds.dTNeg, limite);
    }
    return;
  }
  if (Math.abs(dsCorr) > 0.005) {
    const limite = Math.max(0.018, Math.abs(dsCorr) - folgaCorrS);
    if (dsCorr > 0) {
      bounds.dSPos = Math.min(bounds.dSPos, limite);
    } else {
      bounds.dSNeg = Math.min(bounds.dSNeg, limite);
    }
  }
}

function limitarPorVizinhas(bounds, id, t0, s0, todasSalasPav) {
  const paredeDiv = 0.0025;
  for (const outra of todasSalasPav) {
    const outroId = String(outra.properties?.id || outra.id || '').trim();
    if (outroId === id || !ehSalaElegivel(outra)) {
      continue;
    }
    const [to, so] = toGrid(outra.geometry.coordinates);
    const dt = to - t0;
    const ds = so - s0;

    if (Math.abs(dt) < 0.032 && Math.abs(ds) > 0.005) {
      const meio = Math.max(0.012, Math.abs(ds) / 2 - paredeDiv);
      if (ds > 0) {
        bounds.dSPos = Math.min(bounds.dSPos, meio);
      } else {
        bounds.dSNeg = Math.min(bounds.dSNeg, meio);
      }
    }
    if (Math.abs(ds) < 0.048 && Math.abs(dt) > 0.005) {
      const meio = Math.max(0.01, Math.abs(dt) / 2 - paredeDiv);
      if (dt > 0) {
        bounds.dTPos = Math.min(bounds.dTPos, meio);
      } else {
        bounds.dTNeg = Math.min(bounds.dTNeg, meio);
      }
    }
  }
}

function garantirContencaoNoBloco(t0, s0, bounds, blocoGeom) {
  let tMin = t0 - bounds.dTNeg;
  let tMax = t0 + bounds.dTPos;
  let sMin = s0 - bounds.dSNeg;
  let sMax = s0 + bounds.dSPos;

  if (!blocoGeom) {
    return { tMin, tMax, sMin, sMax };
  }

  for (let tentativa = 0; tentativa < 8; tentativa++) {
    const cantos = [
      fromGrid(tMin, sMin),
      fromGrid(tMin, sMax),
      fromGrid(tMax, sMax),
      fromGrid(tMax, sMin),
    ];
    if (cantos.every((pt) => pontoEmPoligono(pt, blocoGeom))) {
      break;
    }
    tMin = t0 - (t0 - tMin) * 0.88;
    tMax = t0 + (tMax - t0) * 0.88;
    sMin = s0 - (s0 - sMin) * 0.88;
    sMax = s0 + (sMax - s0) * 0.88;
  }

  return { tMin, tMax, sMin, sMax };
}

function construirPoligonoSala(salaFeat, todasSalasPav, segmentosGrid, estruturasEdif) {
  if (!ehSalaElegivel(salaFeat)) {
    return null;
  }

  const props = salaFeat.properties || {};
  const id = String(props.id || salaFeat.id || '').trim();
  const tipo = String(props.tipo || 'sala').toLowerCase();
  const coord = salaFeat.geometry?.coordinates;
  if (!Array.isArray(coord) || coord.length < 2) {
    return null;
  }

  const [t0, s0] = toGrid(coord);
  const blocoGeom =
    estruturasEdif.find((e) => pontoEmPoligono(coord, e.geometry))?.geometry || null;

  const ehAuditorio = tipo === 'auditorio';
  const maxProfT = ehAuditorio ? 0.075 : 0.058;
  const maxProfS = ehAuditorio ? 0.24 : 0.14;

  const bounds = {
    dTNeg: encontrarDistanciaAteParede(t0, s0, -1, 0, maxProfT, blocoGeom),
    dTPos: encontrarDistanciaAteParede(t0, s0, 1, 0, maxProfT, blocoGeom),
    dSNeg: encontrarDistanciaAteParede(t0, s0, 0, -1, maxProfS, blocoGeom),
    dSPos: encontrarDistanciaAteParede(t0, s0, 0, 1, maxProfS, blocoGeom),
  };

  limitarPorCorredor(bounds, id, t0, s0, segmentosGrid);
  limitarPorVizinhas(bounds, id, t0, s0, todasSalasPav);

  if (id === 'PAR-T-DML') {
    bounds.dSPos = Math.min(bounds.dSPos, 0.036);
    bounds.dSNeg = Math.min(bounds.dSNeg, 0.024);
  }
  if (id === 'PAR-T-LAB-GESTAO') {
    bounds.dTPos = Math.min(bounds.dTPos, 0.04);
  }

  const limites = garantirContencaoNoBloco(t0, s0, bounds, blocoGeom);
  return {
    id,
    props,
    pavimento: Number(props.pavimento ?? 0),
    t0,
    s0,
    ...limites,
  };
}

function resolverSobreposicoesPavimento(caixas) {
  const folga = 0.0025;
  for (let pass = 0; pass < 4; pass++) {
    let mudou = false;
    for (let i = 0; i < caixas.length; i++) {
      for (let j = i + 1; j < caixas.length; j++) {
        const a = caixas[i];
        const b = caixas[j];
        const ovT = Math.min(a.tMax, b.tMax) - Math.max(a.tMin, b.tMin);
        const ovS = Math.min(a.sMax, b.sMax) - Math.max(a.sMin, b.sMin);
        if (ovT <= 0 || ovS <= 0) {
          continue;
        }
        mudou = true;
        if (Math.abs(a.s0 - b.s0) >= Math.abs(a.t0 - b.t0)) {
          const corteS = (a.s0 + b.s0) / 2;
          if (a.s0 < b.s0) {
            a.sMax = Math.min(a.sMax, corteS - folga);
            b.sMin = Math.max(b.sMin, corteS + folga);
          } else {
            b.sMax = Math.min(b.sMax, corteS - folga);
            a.sMin = Math.max(a.sMin, corteS + folga);
          }
        } else {
          const corteT = (a.t0 + b.t0) / 2;
          if (a.t0 < b.t0) {
            a.tMax = Math.min(a.tMax, corteT - folga);
            b.tMin = Math.max(b.tMin, corteT + folga);
          } else {
            b.tMax = Math.min(b.tMax, corteT - folga);
            a.tMin = Math.max(a.tMin, corteT + folga);
          }
        }
      }
    }
    if (!mudou) {
      break;
    }
  }
}

function caixaParaFeature(caixa) {
  const { id, props, pavimento, tMin, tMax, sMin, sMax } = caixa;
  const areaId = `${id}-AREA`;
  const tipoNormalizado = String(props.tipo || 'sala').toLowerCase();

  return {
    type: 'Feature',
    id: areaId,
    geometry: {
      type: 'Polygon',
      coordinates: retanguloGrid(tMin, tMax, sMin, sMax),
    },
    properties: {
      id: areaId,
      porta_id: id,
      no_referencia_id: id,
      nome: props.nome || props.rotulo || id,
      rotulo: obterRotuloCurto(props),
      camada: 'areas_salas',
      tipo: tipoNormalizado,
      subtipo: tipoNormalizado,
      bloco: props.bloco || null,
      pavimento,
      andares: pavimento === 0 ? 1 : 0,
      acessivel_pcd: props.acessivel_pcd !== false,
    },
  };
}

function mesclarAreasNoWebGeojson(webPath, areasPav) {
  if (!fs.existsSync(webPath)) {
    return;
  }
  const webGeo = carregarJson(webPath);
  const semAreasAntigas = (webGeo.features || []).filter(
    (f) => f.properties?.camada !== 'areas_salas'
  );
  const estruturasWeb = semAreasAntigas.filter(
    (f) => f.geometry?.type === 'Polygon' || f.geometry?.type === 'MultiPolygon'
  );
  const restoWeb = semAreasAntigas.filter(
    (f) => f.geometry?.type !== 'Polygon' && f.geometry?.type !== 'MultiPolygon'
  );

  webGeo.features = [...estruturasWeb, ...areasPav, ...restoWeb];
  fs.writeFileSync(webPath, JSON.stringify(webGeo, null, 2), 'utf8');
}

/**
 * Gera a camada canônica `10_areas_salas.geojson` com os polígonos individuais das salas
 * a partir das camadas de blocos, corredores e rótulos por pavimento.
 *
 * @param {object} [opcoes={}] Opções de diretórios e atualização opcional do front offline
 * @returns {{ total: number, outPath: string, porPavimento: Record<number, number> }} Resumo gerado
 */
export function gerarAreasSalas(opcoes = {}) {
  const camadasDir = opcoes.camadasDir || DIR_CAMADAS_PADRAO;
  const webDataDir = opcoes.webDataDir || DIR_WEB_DATA_PADRAO;
  const atualizarWeb = Boolean(opcoes.atualizarWeb);

  const estruturas = carregarJson(path.join(camadasDir, '01_estruturas_blocos.geojson'));
  const estruturasEdif = (estruturas.features || []).filter((f) => {
    const t = String(f.properties?.tipo || '').toLowerCase();
    return t === 'bloco_edificacao' || t === 'patio_coberto';
  });

  const todasAreas = [];
  const porPavimento = {};

  for (const cfg of PAVIMENTOS_CONFIG) {
    const salasGeo = carregarJson(path.join(camadasDir, cfg.salasFile));
    const corrGeo = carregarJson(path.join(camadasDir, cfg.corrFile));
    const segmentosGrid = obterSegmentosCorredorGrid(corrGeo);
    const salasValidas = (salasGeo.features || []).filter((f) => f.geometry?.type === 'Point');

    const caixasPav = [];
    for (const sala of salasValidas) {
      const caixa = construirPoligonoSala(sala, salasValidas, segmentosGrid, estruturasEdif);
      if (caixa) {
        caixasPav.push(caixa);
      }
    }
    resolverSobreposicoesPavimento(caixasPav);

    const areasPav = caixasPav.map(caixaParaFeature);
    todasAreas.push(...areasPav);
    porPavimento[cfg.pav] = areasPav.length;

    if (atualizarWeb) {
      mesclarAreasNoWebGeojson(path.join(webDataDir, cfg.webFile), areasPav);
    }
  }

  const outPath = path.join(camadasDir, '10_areas_salas.geojson');
  fs.writeFileSync(
    outPath,
    JSON.stringify({ type: 'FeatureCollection', features: todasAreas }, null, 2),
    'utf8'
  );

  return { total: todasAreas.length, outPath, porPavimento };
}

if (import.meta.main) {
  const atualizarWeb = process.argv.includes('--atualizar-web');
  const resumo = gerarAreasSalas({ atualizarWeb });
  console.info(
    `📐 Camada 10_areas_salas.geojson gerada com ${resumo.total} salas (p0=${resumo.porPavimento[0]}, p1=${resumo.porPavimento[1]}, p2=${resumo.porPavimento[2]}).`
  );
}

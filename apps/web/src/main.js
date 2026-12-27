import 'ol/ol.css';
import './css/base.css';
import './css/layout.css';
import './css/modal.css';
import './css/mobile.css';
import OlMap from 'ol/Map';
import View from 'ol/View';
import Feature from 'ol/Feature';
import { buffer, createEmpty, extend, getCenter, getHeight, getWidth, isEmpty } from 'ol/extent';
import Point from 'ol/geom/Point';
import MultiPoint from 'ol/geom/MultiPoint';
import LineString from 'ol/geom/LineString';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import GeoJSON from 'ol/format/GeoJSON';
import { CAMPUSES, CAMPUS_PADRAO } from './campuses.js';
import { normalizarTexto } from './constants.js';
import { estiloPlanta, estiloRotulosBlocos, estiloUsuario, estiloRota } from './styles.js';
import { planejarRotaCompleta } from './routing.js';
import { buscarLocalPorChave } from './url-state.js';
import { criarControladorUI } from './ui.js';
import { registrarServiceWorker } from './pwa.js';

const btnOrientation = document.getElementById('btn-toggle-orientation');
const btnZoomIn = document.getElementById('btn-zoom-in');
const btnZoomOut = document.getElementById('btn-zoom-out');
const btnCenterUser = document.getElementById('btn-center-user');

const formatoGeoJSON = new GeoJSON({
  dataProjection: 'EPSG:4326',
  featureProjection: 'EPSG:3857',
});

// Parâmetros de enquadramento, zoom e contenção espacial (EPSG:3857)
const ZOOM_MINIMO_MAPA = 18.8;
const ZOOM_INICIAL_MAPA = 19.2;
const ZOOM_MAXIMO_MAPA = 20.8;
const ZOOM_ENQUADRAMENTO_ROTA = 20.4;
const ZOOM_FOCO_PONTO = 20.4;
const ZOOM_FOCO_SALA = 20.6;
const FATOR_BUFFER_EXTENT = 0.18; // Margem de respiro de 18% ao redor do extent real da planta

let campusAtual = CAMPUSES[CAMPUS_PADRAO];
let andarAtual = 0;
let orientacaoVerticalAtiva = true;
let destinoSelecionado = null;
let rotaAtiva = null;
let etapaAtivaIdx = 0;
let aguardandoDestinoNoMapa = false;

let extentNavegavelAtual = campusAtual.extentInicial ? [...campusAtual.extentInicial] : null;
let centroPlantaAtual = [...campusAtual.coordCentro];
let geometriaPlantaCampus = null;
let enquadramentoPendente = null;

function obterRotacaoVerticalCampus(campus) {
  return campus?.rotacaoVertical ?? campus?.rotacaoEntradaBaixo ?? 0;
}

function obterRotacaoAtiva() {
  return orientacaoVerticalAtiva ? obterRotacaoVerticalCampus(campusAtual) : 0;
}

function criarViewCampus({
  center = centroPlantaAtual,
  minZoom = ZOOM_MINIMO_MAPA,
  maxZoom = ZOOM_MAXIMO_MAPA,
  zoom = ZOOM_INICIAL_MAPA,
  rotation = obterRotacaoAtiva(),
  extent = extentNavegavelAtual,
} = {}) {
  return new View({
    center,
    zoom: Math.min(maxZoom, Math.max(minZoom, zoom)),
    minZoom,
    maxZoom,
    rotation,
    extent: extent || undefined,
    constrainOnlyCenter: true,
    smoothExtentConstraint: false,
    smoothResolutionConstraint: false,
  });
}

let origemAtual = {
  id: 'PAR-T-PORTARIA',
  slugQrcode: 'portaria_principal',
  rotulo: 'Entrada Principal',
  nome: 'Entrada Principal (Catracas)',
  andar: 0,
  coord: campusAtual.coordEntrada,
};

let entradaPrincipalCampus = { ...origemAtual };
let camadasAndares = {};
let camadaRotulosBlocos = null;
const catalogoLocais = [];
const origensQROcultas = [];
let grafoCampus = { pontos: [], conexoes: [] };
const geometriasCorredor = new Map();

const featureUsuario = new Feature({ geometry: new Point(campusAtual.coordEntrada) });
const camadaUsuario = new VectorLayer({
  source: new VectorSource({ features: [featureUsuario] }),
  style: estiloUsuario,
  zIndex: 25,
});

const sourceRota = new VectorSource();
const camadaRota = new VectorLayer({
  source: sourceRota,
  style: estiloRota,
  zIndex: 20,
});

const mapElement = document.getElementById('map');

const map = new OlMap({
  target: mapElement,
  layers: [camadaRota, camadaUsuario],
  view: criarViewCampus(),
});

function sincronizarTamanhoMapa() {
  if (!mapElement) {
    return null;
  }
  const rect = mapElement.getBoundingClientRect();
  const largura = Math.round(rect.width);
  const altura = Math.round(rect.height);
  if (largura > 0 && altura > 0) {
    const atual = map.getSize();
    if (!atual || atual[0] !== largura || atual[1] !== altura) {
      map.setSize([largura, altura]);
    } else {
      map.updateSize();
    }
    return [largura, altura];
  }
  map.updateSize();
  const fallback = map.getSize();
  return fallback && fallback[0] > 0 && fallback[1] > 0 ? fallback : null;
}

function obterGeometriaPlantaAtiva() {
  if (geometriaPlantaCampus) {
    return geometriaPlantaCampus;
  }
  const source = camadasAndares[andarAtual]?.getSource();
  if (!source) {
    return null;
  }
  const vertices = [];
  source.getFeatures().forEach((feat) => {
    const geom = feat.getGeometry();
    if (!geom) {
      return;
    }
    const gType = geom.getType();
    if (gType === 'Polygon') {
      geom.getCoordinates()[0]?.forEach((coord) => vertices.push(coord));
    } else if (gType === 'MultiPolygon') {
      geom.getCoordinates().forEach((poly) => poly[0]?.forEach((coord) => vertices.push(coord)));
    } else if (gType === 'Point') {
      vertices.push(geom.getCoordinates());
    }
  });
  return vertices.length >= 2 ? new MultiPoint(vertices) : null;
}

function atualizarLimitesZoomView() {
  const view = map.getView();
  if (!view) {
    return ZOOM_MINIMO_MAPA;
  }
  view.setMinZoom(ZOOM_MINIMO_MAPA);
  view.setMaxZoom(ZOOM_MAXIMO_MAPA);

  const zoomAtual = view.getZoom();
  if (Number.isFinite(zoomAtual) && zoomAtual < ZOOM_MINIMO_MAPA) {
    view.setZoom(ZOOM_MINIMO_MAPA);
  } else if (Number.isFinite(zoomAtual) && zoomAtual > ZOOM_MAXIMO_MAPA) {
    view.setZoom(ZOOM_MAXIMO_MAPA);
  }

  return ZOOM_MINIMO_MAPA;
}

function obterPaddingMapa(tamanhoViewport, emRota = false) {
  const largura = tamanhoViewport?.[0] ?? window.innerWidth;
  const isMobile = largura <= 768;
  if (emRota) {
    return isMobile ? [68, 32, 68, 32] : [64, 56, 64, 56];
  }
  return isMobile ? [68, 24, 68, 24] : [56, 48, 56, 48];
}

function obterGeometriaRotaAtiva() {
  const vertices = [];
  sourceRota.getFeatures().forEach((feat) => {
    const geom = feat.getGeometry();
    if (!geom) {
      return;
    }
    const gType = geom.getType();
    if (gType === 'LineString') {
      geom.getCoordinates().forEach((coord) => vertices.push(coord));
    } else if (gType === 'Point') {
      vertices.push(geom.getCoordinates());
    }
  });

  if (vertices.length === 1) {
    return new Point(vertices[0]);
  }
  if (vertices.length >= 2) {
    return new MultiPoint(vertices);
  }
  return null;
}

function animarView(opcoes) {
  const view = map.getView();
  view.cancelAnimations();
  const duracao = ui.isAnimacaoReduzida() ? 0 : (opcoes.duration ?? 380);
  view.animate({ ...opcoes, duration: duracao });
}

function enquadrarPlantaCampus({ animar = false } = {}) {
  const geometria = obterGeometriaPlantaAtiva();
  if (!geometria) {
    return;
  }

  const tamanho = sincronizarTamanhoMapa();
  if (!tamanho) {
    enquadramentoPendente = { tipo: 'planta' };
    return;
  }

  enquadramentoPendente = null;
  const view = map.getView();
  view.cancelAnimations();
  const rotacaoAlvo = obterRotacaoAtiva();
  if (Math.abs((view.getRotation() || 0) - rotacaoAlvo) > 1e-4) {
    view.setRotation(rotacaoAlvo);
  }
  atualizarLimitesZoomView();
  const duracao = animar && !ui.isAnimacaoReduzida() ? 360 : 0;

  view.fit(geometria, {
    size: tamanho,
    padding: obterPaddingMapa(tamanho, false),
    maxZoom: ZOOM_MAXIMO_MAPA,
    duration: duracao,
  });
  map.renderSync();
}

function enquadrarRotaAtiva({ zoomFocadoEtapa = false, animar = true } = {}) {
  const geometriaRota = obterGeometriaRotaAtiva();
  if (!geometriaRota) {
    return;
  }

  const tamanho = sincronizarTamanhoMapa();
  if (!tamanho) {
    enquadramentoPendente = { tipo: 'rota', zoomFocadoEtapa };
    return;
  }

  enquadramentoPendente = null;
  const view = map.getView();
  view.cancelAnimations();
  const rotacaoAlvo = obterRotacaoAtiva();
  if (Math.abs((view.getRotation() || 0) - rotacaoAlvo) > 1e-4) {
    view.setRotation(rotacaoAlvo);
  }
  atualizarLimitesZoomView();
  const duracao = animar && !ui.isAnimacaoReduzida() ? 420 : 0;

  view.fit(geometriaRota, {
    size: tamanho,
    padding: obterPaddingMapa(tamanho, true),
    maxZoom: zoomFocadoEtapa ? ZOOM_MAXIMO_MAPA : ZOOM_ENQUADRAMENTO_ROTA,
    duration: duracao,
  });
  map.renderSync();
}

function aplicarEnquadramentoPendente() {
  if (!enquadramentoPendente) {
    return;
  }
  const pendente = enquadramentoPendente;
  enquadramentoPendente = null;
  if (pendente.tipo === 'rota') {
    enquadrarRotaAtiva({ zoomFocadoEtapa: Boolean(pendente.zoomFocadoEtapa), animar: false });
  } else if (pendente.tipo === 'ponto' && Array.isArray(pendente.coord)) {
    atualizarLimitesZoomView();
    animarView({ center: pendente.coord, zoom: pendente.zoom ?? ZOOM_FOCO_PONTO, duration: 0 });
    map.renderSync();
  } else {
    enquadrarPlantaCampus({ animar: false });
  }
}

if (mapElement && typeof ResizeObserver === 'function') {
  const mapResizeObserver = new ResizeObserver((entries) => {
    const rect = entries[0]?.contentRect;
    if (rect && rect.width > 0 && rect.height > 0) {
      const tamanho = [Math.round(rect.width), Math.round(rect.height)];
      map.setSize(tamanho);
      atualizarLimitesZoomView();
      if (enquadramentoPendente) {
        aplicarEnquadramentoPendente();
      } else {
        map.renderSync();
      }
    }
  });
  mapResizeObserver.observe(mapElement);
}

window.addEventListener('resize', () => {
  const tamanho = sincronizarTamanhoMapa();
  if (tamanho) {
    atualizarLimitesZoomView();
  }
});

async function lerJSONSeguro(url) {
  if (!url) {
    return null;
  }
  try {
    const resp = await fetch(url);
    if (!resp.ok) {
      return null;
    }
    const texto = await resp.text();
    if (texto.trim().startsWith('<')) {
      return null;
    }
    return JSON.parse(texto);
  } catch {
    return null;
  }
}

async function lerGeoJSONSeguro(url) {
  const dados = await lerJSONSeguro(url);
  if (!dados) {
    return [];
  }
  try {
    return formatoGeoJSON.readFeatures(dados);
  } catch {
    return [];
  }
}

function renderizarRotaNoAndar(andar) {
  sourceRota.clear();
  if (!rotaAtiva || !Array.isArray(rotaAtiva.etapas) || rotaAtiva.etapas.length === 0) {
    return;
  }

  const etapa = rotaAtiva.etapas[etapaAtivaIdx];
  if (!etapa || etapa.andar !== andar) {
    return;
  }

  const modoPCD = Boolean(rotaAtiva.modoPCD);

  if (Array.isArray(etapa.coords) && etapa.coords.length >= 2) {
    sourceRota.addFeature(
      new Feature({
        geometry: new LineString(etapa.coords),
        modoPCD,
      })
    );
  }

  if (etapa.ehTransicaoVertical && etapa.transicao && Array.isArray(etapa.transicao.coord)) {
    sourceRota.addFeature(
      new Feature({
        geometry: new Point(etapa.transicao.coord),
        marcadorTipo: 'transicao',
        modoPCD,
        label: `${etapa.direcaoVertical} via ${etapa.transicao.rotulo}`,
      })
    );
  }

  if (etapa.ehFinal && etapa.destinoNo && Array.isArray(etapa.destinoNo.coord)) {
    sourceRota.addFeature(
      new Feature({
        geometry: new Point(etapa.destinoNo.coord),
        marcadorTipo: 'destino',
        modoPCD,
        label: rotaAtiva.destino.rotulo,
      })
    );
  }
}

function irParaCoordenacao() {
  const coordLocal =
    catalogoLocais.find((c) => normalizarTexto(c.id) === 'par-t-coord') ||
    catalogoLocais.find(
      (c) => c.camada === 'rotulos_salas' && c.buscaNormalizada.includes('coordenacao')
    ) ||
    catalogoLocais.find((c) => c.buscaNormalizada.includes('nae'));
  if (coordLocal) {
    tracarRotaPara(coordLocal);
  }
}

const ui = criarControladorUI({
  catalogoLocais,
  origensQROcultas,
  getEstado: () => ({
    campusAtual,
    andarAtual,
    origemAtual,
    destinoSelecionado,
    rotaAtiva,
    etapaAtivaIdx,
  }),
  onTrocarCampus: (novoCampusId) => carregarCampus(novoCampusId),
  onDefinirOrigem: (local, opcoes = {}) => definirOrigem(local, opcoes),
  onSelecionarAndar: (andar, ajustarZoom) => selecionarAndar(andar, ajustarZoom),
  onTracarRota: tracarRotaPara,
  onProximaEtapa: () => {
    if (!rotaAtiva) {
      return;
    }
    if (etapaAtivaIdx < rotaAtiva.etapas.length - 1) {
      selecionarEtapaRota(etapaAtivaIdx + 1, true);
    } else {
      const destinoFinal = rotaAtiva.destino;
      limparRota();
      ui.notificarRotaFinalizada(destinoFinal);
    }
  },
  onSelecionarEtapa: (indice) => {
    selecionarEtapaRota(indice, true);
  },
  onEtapaAnterior: () => {
    if (!rotaAtiva || etapaAtivaIdx <= 0) {
      return;
    }
    selecionarEtapaRota(etapaAtivaIdx - 1, true);
  },
  onIrParaCoordenacao: irParaCoordenacao,
  onLimparRota: limparRota,
  onAlterarTema: () => {
    Object.values(camadasAndares).forEach((layer) => layer.changed());
    if (camadaRotulosBlocos) {
      camadaRotulosBlocos.changed();
    }
    camadaRota.changed();
  },
  onAbrirMapaExploracao: () => {
    aguardandoDestinoNoMapa = false;
    limparRota();
    orientacaoVerticalAtiva = true;
    map.getView().setRotation(obterRotacaoVerticalCampus(campusAtual));
    ui.abrirVisaoMapa();
    selecionarAndar(origemAtual.andar, false);
    enquadramentoPendente = { tipo: 'planta' };
    requestAnimationFrame(() => {
      enquadrarPlantaCampus({ animar: false });
    });
  },
  onFocarSalaNoMapa: (sala) => {
    aguardandoDestinoNoMapa = false;
    limparRota();
    orientacaoVerticalAtiva = true;
    map.getView().setRotation(obterRotacaoVerticalCampus(campusAtual));
    ui.abrirVisaoMapa();
    selecionarAndar(sala.andar, false);
    ui.exibirPoiNoMapa(sala);
    enquadramentoPendente = { tipo: 'ponto', coord: sala.coord, zoom: ZOOM_FOCO_SALA };
    requestAnimationFrame(() => {
      const tamanho = sincronizarTamanhoMapa();
      if (tamanho) {
        enquadramentoPendente = null;
        atualizarLimitesZoomView();
        animarView({ center: sala.coord, zoom: ZOOM_FOCO_SALA, duration: 380 });
      }
    });
  },
  onMapaVisivel: () => {
    requestAnimationFrame(() => {
      const tamanho = sincronizarTamanhoMapa();
      if (tamanho) {
        atualizarLimitesZoomView();
        map.renderSync();
      }
    });
  },
  onResolverChaveQR: (chave) => buscarNoCampus(chave),
});

function selecionarAndar(numeroAndar, ajustarZoomRota = false, zoomFocadoEtapa = false) {
  andarAtual = numeroAndar;
  Object.entries(camadasAndares).forEach(([andar, camada]) => {
    camada.setVisible(Number(andar) === numeroAndar);
  });

  const etapaAtual = rotaAtiva?.etapas?.[etapaAtivaIdx] || null;
  const andarMarcadorUsuario = etapaAtual ? etapaAtual.andar : origemAtual.andar;
  camadaUsuario.setVisible(numeroAndar === andarMarcadorUsuario);

  renderizarRotaNoAndar(numeroAndar);
  ui.atualizarEstadoAndarUI(numeroAndar);

  if (ajustarZoomRota && sourceRota.getFeatures().length > 0) {
    enquadramentoPendente = { tipo: 'rota', zoomFocadoEtapa };
    requestAnimationFrame(() => {
      enquadrarRotaAtiva({ zoomFocadoEtapa, animar: true });
    });
  }
}

function selecionarEtapaRota(indice, ajustarZoom = true) {
  if (!rotaAtiva || !Array.isArray(rotaAtiva.etapas) || rotaAtiva.etapas.length === 0) {
    return;
  }

  etapaAtivaIdx = Math.max(0, Math.min(indice, rotaAtiva.etapas.length - 1));
  const etapa = rotaAtiva.etapas[etapaAtivaIdx];
  if (etapa.origemNo && Array.isArray(etapa.origemNo.coord)) {
    featureUsuario.setGeometry(new Point(etapa.origemNo.coord));
  }

  selecionarAndar(etapa.andar, ajustarZoom, etapaAtivaIdx > 0);
  ui.atualizarEtapaAtivaUI(rotaAtiva, etapaAtivaIdx);
}

function definirOrigem(local, opcoes = {}) {
  if (!local) {
    return;
  }
  origemAtual = local.id === 'PAR-T-PORTARIA' ? { ...local, rotulo: 'Entrada Principal' } : local;
  aguardandoDestinoNoMapa = Boolean(opcoes.aguardarDestino);
  if (!rotaAtiva) {
    ui.fecharPoiNoMapa();
  }
  ui.setSelectOrigem(origemAtual);
  featureUsuario.setGeometry(new Point(origemAtual.coord));
  selecionarAndar(origemAtual.andar, false);
  if (opcoes.focar !== false) {
    animarView({ center: origemAtual.coord, zoom: ZOOM_FOCO_PONTO, duration: 380 });
  }
}

function tracarRotaPara(local) {
  if (!local) {
    return;
  }
  aguardandoDestinoNoMapa = false;
  destinoSelecionado = local;
  const resultado = planejarRotaCompleta({
    origem: origemAtual,
    destino: local,
    modoPCD: ui.isModoPCD(),
    grafoCampus,
    geometriasCorredor,
  });

  if (!resultado.sucesso) {
    rotaAtiva = null;
    etapaAtivaIdx = 0;
    sourceRota.clear();
    featureUsuario.setGeometry(new Point(origemAtual.coord));
    selecionarAndar(origemAtual.andar, false);
    ui.exibirErroRotaNaUI(resultado);
    enquadramentoPendente = { tipo: 'planta' };
    requestAnimationFrame(() => {
      enquadrarPlantaCampus({ animar: false });
    });
    return;
  }

  rotaAtiva = resultado;
  etapaAtivaIdx = 0;
  ui.exibirRotaNaUI(rotaAtiva, etapaAtivaIdx);
  selecionarEtapaRota(0, true);
}

function limparRota() {
  rotaAtiva = null;
  destinoSelecionado = null;
  etapaAtivaIdx = 0;
  aguardandoDestinoNoMapa = false;
  sourceRota.clear();
  featureUsuario.setGeometry(new Point(origemAtual.coord));
  ui.resetarRotaUI();
  selecionarAndar(origemAtual.andar, false);
}

function buscarNoCampus(termo) {
  return buscarLocalPorChave(termo, {
    catalogoLocais,
    origensQROcultas,
    nosGrafo: grafoCampus.pontos,
    entradaPrincipal: entradaPrincipalCampus,
  });
}

function recalcularLimitesEspaciaisCampus(featuresBlocos = []) {
  const extentBruto = createEmpty();
  const verticesPlanta = [];

  Object.values(camadasAndares).forEach((layer) => {
    const source = layer.getSource();
    if (!source) {
      return;
    }
    const extCamada = source.getExtent();
    if (extCamada && !isEmpty(extCamada) && !extCamada.includes(Infinity)) {
      extend(extentBruto, extCamada);
    }

    source.getFeatures().forEach((feat) => {
      const geom = feat.getGeometry();
      if (!geom) {
        return;
      }
      const gType = geom.getType();
      if (gType === 'Polygon') {
        geom.getCoordinates()[0]?.forEach((coord) => verticesPlanta.push(coord));
      } else if (gType === 'MultiPolygon') {
        geom
          .getCoordinates()
          .forEach((poly) => poly[0]?.forEach((coord) => verticesPlanta.push(coord)));
      }
    });
  });

  featuresBlocos.forEach((feat) => {
    const extBloco = feat.getGeometry()?.getExtent();
    if (extBloco && !isEmpty(extBloco) && !extBloco.includes(Infinity)) {
      extend(extentBruto, extBloco);
    }
  });

  geometriaPlantaCampus = verticesPlanta.length >= 2 ? new MultiPoint(verticesPlanta) : null;

  if (!isEmpty(extentBruto) && !extentBruto.includes(Infinity)) {
    const fatorBuffer = campusAtual.fatorBufferExtent ?? FATOR_BUFFER_EXTENT;
    const maiorDimensao = Math.max(getWidth(extentBruto), getHeight(extentBruto));
    const margemBuffer = Number((maiorDimensao * fatorBuffer).toFixed(2));
    extentNavegavelAtual = buffer(extentBruto, margemBuffer).map((v) => Number(v.toFixed(2)));
    centroPlantaAtual = getCenter(extentBruto);
  } else {
    extentNavegavelAtual = campusAtual.extentInicial ? [...campusAtual.extentInicial] : null;
    centroPlantaAtual = [...campusAtual.coordCentro];
  }
}

async function carregarCampus(campusId, opcoesIniciais = {}) {
  const candidato = CAMPUSES[campusId];
  campusAtual = candidato && candidato.disponivel !== false ? candidato : CAMPUSES[CAMPUS_PADRAO];
  rotaAtiva = null;
  destinoSelecionado = null;
  etapaAtivaIdx = 0;
  aguardandoDestinoNoMapa = false;
  sourceRota.clear();
  catalogoLocais.length = 0;
  origensQROcultas.length = 0;
  geometriasCorredor.clear();
  grafoCampus = { pontos: [], conexoes: [] };

  Object.values(camadasAndares).forEach((layer) => map.removeLayer(layer));
  if (camadaRotulosBlocos) {
    map.removeLayer(camadaRotulosBlocos);
  }
  camadasAndares = {};

  ui.configurarCampusNaUI(campusAtual);

  const nosGrafoMap = new Map();

  const [andaresCarregados, conexoesGrafo, featuresBlocos] = await Promise.all([
    Promise.all(
      campusAtual.andares.map(async (andarCfg) => ({
        andar: andarCfg.id,
        features: [...(await lerGeoJSONSeguro(andarCfg.url))],
      }))
    ),
    lerJSONSeguro(campusAtual.grafoUrl),
    lerGeoJSONSeguro(campusAtual.urlBlocos),
  ]);

  for (const { andar, features } of andaresCarregados) {
    features.forEach((feat) => {
      const geom = feat.getGeometry();
      if (!geom) {
        return;
      }
      const gType = geom.getType();

      if (gType === 'LineString') {
        const origemId = String(feat.get('origem_id') || feat.get('source') || '').trim();
        const destinoId = String(feat.get('destino_id') || feat.get('target') || '').trim();
        if (origemId && destinoId) {
          const coords = geom.getCoordinates();
          geometriasCorredor.set(`${origemId}->${destinoId}`, coords);
          geometriasCorredor.set(`${destinoId}->${origemId}`, [...coords].reverse());
        }
        return;
      }

      const camada = String(feat.get('camada') || '').toLowerCase();
      const idBruto = String(feat.get('ID') || feat.get('id') || '').trim();
      const rotulo = feat.get('Rótulo') || feat.get('rotulo') || '';
      const nome = feat.get('Nome') || feat.get('nome') || rotulo;
      const tipo = (feat.get('Tipo') || feat.get('tipo') || '').toLowerCase();
      const bloco = String(feat.get('bloco') || '').trim();
      const slugQrcode = String(feat.get('slug_qrcode') || '').trim();
      const acessivelPcd = feat.get('acessivel_pcd');

      if (
        gType !== 'Point' ||
        camada === 'corredores' ||
        camada === 'estruturas' ||
        camada === 'rotulos_blocos' ||
        tipo === 'corredor' ||
        tipo === 'rotulo_bloco' ||
        tipo === 'bloco' ||
        !nome ||
        /^corredor/i.test(String(nome).trim())
      ) {
        return;
      }

      const idBase = idBruto || `${andar}-${nome}`;
      const rotuloFinal =
        idBase === 'PAR-T-PORTARIA' ? 'Entrada Principal' : String(rotulo || nome).trim();
      const nomeFinal =
        idBase === 'PAR-T-PORTARIA' ? 'Entrada Principal (Catracas)' : String(nome).trim();
      const coord = geom.getCoordinates();
      const noGrafo = {
        id: idBase,
        camada,
        bloco,
        slugQrcode,
        slug_qrcode: slugQrcode,
        rotulo: rotuloFinal,
        nome: nomeFinal,
        tipo,
        andar,
        pavimento: andar,
        acessivel_pcd: acessivelPcd !== false,
        coord,
        buscaNormalizada: normalizarTexto(`${rotuloFinal} ${nomeFinal} ${tipo} bloco ${bloco}`),
      };

      if (!nosGrafoMap.has(idBase)) {
        nosGrafoMap.set(idBase, noGrafo);
      }

      const jaExisteMesmoId = catalogoLocais.some((item) => item.id === idBase);
      const idFinal = jaExisteMesmoId ? `${idBase}-andar-${andar}` : idBase;
      const itemLocal = idFinal === idBase ? noGrafo : { ...noGrafo, id: idFinal };

      const ehJuncaoInterna =
        tipo === 'intersecao' ||
        /junc/i.test(idBase) ||
        /<->/.test(String(rotulo)) ||
        /^jun[cç][aã]o/i.test(normalizarTexto(nome));

      if (ehJuncaoInterna) {
        if (slugQrcode) {
          origensQROcultas.push(itemLocal);
        }
        return;
      }

      catalogoLocais.push(itemLocal);
    });

    const layer = new VectorLayer({
      source: new VectorSource({ features }),
      style: estiloPlanta,
      visible: andar === 0,
      declutter: true,
    });
    camadasAndares[andar] = layer;
    map.addLayer(layer);
  }

  grafoCampus = {
    pontos: Array.from(nosGrafoMap.values()),
    conexoes: Array.isArray(conexoesGrafo) ? conexoesGrafo : [],
  };

  camadaRotulosBlocos = new VectorLayer({
    source: new VectorSource({ features: featuresBlocos }),
    style: estiloRotulosBlocos,
    zIndex: 10,
    declutter: true,
  });
  map.addLayer(camadaRotulosBlocos);

  const entradaGeo =
    nosGrafoMap.get('PAR-T-PORTARIA') ||
    catalogoLocais.find(
      (c) =>
        c.andar === 0 &&
        (normalizarTexto(c.id) === 'par-t-portaria' ||
          normalizarTexto(c.id) === 'par-t-entrada' ||
          /entrada\s*principal/i.test(c.buscaNormalizada))
    );

  entradaPrincipalCampus = {
    id: entradaGeo ? entradaGeo.id : 'PAR-T-PORTARIA',
    slugQrcode: entradaGeo?.slugQrcode || 'portaria_principal',
    rotulo: 'Entrada Principal',
    nome: entradaGeo?.nome || 'Entrada Principal (Catracas)',
    andar: 0,
    coord: entradaGeo ? entradaGeo.coord : campusAtual.coordEntrada,
  };
  origemAtual = { ...entradaPrincipalCampus };
  featureUsuario.setGeometry(new Point(origemAtual.coord));
  ui.atualizarSelectOrigem();
  ui.setSelectOrigem(origemAtual);

  orientacaoVerticalAtiva = true;
  const rotacaoInicial = obterRotacaoVerticalCampus(campusAtual);
  recalcularLimitesEspaciaisCampus(featuresBlocos);

  sincronizarTamanhoMapa();
  map.setView(
    criarViewCampus({
      center: centroPlantaAtual,
      minZoom: ZOOM_MINIMO_MAPA,
      maxZoom: ZOOM_MAXIMO_MAPA,
      zoom: ZOOM_INICIAL_MAPA,
      rotation: rotacaoInicial,
      extent: extentNavegavelAtual,
    })
  );

  ui.resetarRotaUI();
  selecionarAndar(0, false);

  let abriuViaUrl = false;
  if (opcoesIniciais.origem) {
    const locOrigem = buscarNoCampus(opcoesIniciais.origem);
    if (locOrigem) {
      definirOrigem(locOrigem, { focar: false });
      abriuViaUrl = true;
    }
  }
  if (opcoesIniciais.destino) {
    const locDestino = buscarNoCampus(opcoesIniciais.destino);
    if (locDestino) {
      tracarRotaPara(locDestino);
      return;
    }
  }

  // Se aberto via QR Code com origem explícita na URL (sem destino), abre o mapa ancorado na origem
  if (abriuViaUrl) {
    ui.abrirVisaoMapa();
    aguardandoDestinoNoMapa = true;
    ui.atualizarDicaMapa(`De: ${origemAtual.rotulo} · Toque no destino`);
    enquadramentoPendente = { tipo: 'ponto', coord: origemAtual.coord, zoom: ZOOM_FOCO_PONTO };
    requestAnimationFrame(() => {
      const tamanho = sincronizarTamanhoMapa();
      if (tamanho) {
        enquadramentoPendente = null;
        atualizarLimitesZoomView();
        animarView({ center: origemAtual.coord, zoom: ZOOM_FOCO_PONTO, duration: 350 });
      }
    });
  }
}

// Clique direto no mapa OpenLayers:
// - Sem rota ativa: 1º clique define "De:" e 2º clique define "Para:" e traça rota
// - Com rota ativa: abre modal de confirmação para trocar rota ou cancelar
map.on('singleclick', (evt) => {
  if (controladorCampoAtivo) {
    return;
  }
  map.forEachFeatureAtPixel(
    evt.pixel,
    (feature) => {
      if (feature.getGeometry()?.getType() !== 'Point') {
        return false;
      }
      const featId = String(feature.get('id') || feature.get('ID') || '').trim();
      const rotulo =
        feature.get('Rótulo') ||
        feature.get('rotulo') ||
        feature.get('Nome') ||
        feature.get('nome');
      if (!featId && !rotulo) {
        return false;
      }

      const encontrado =
        (featId && catalogoLocais.find((c) => c.andar === andarAtual && c.id === featId)) ||
        (featId && origensQROcultas.find((c) => c.andar === andarAtual && c.id === featId)) ||
        (rotulo &&
          catalogoLocais.find((c) => c.andar === andarAtual && c.rotulo === String(rotulo).trim()));

      if (!encontrado) {
        return false;
      }

      if (rotaAtiva) {
        if (encontrado.id === origemAtual.id) {
          ui.showToast('Esse já é seu ponto de partida atual.');
          return true;
        }
        ui.exibirModalTrocaRota(encontrado, () => tracarRotaPara(encontrado));
        return true;
      }

      if (!aguardandoDestinoNoMapa) {
        definirOrigem(encontrado, { focar: false, aguardarDestino: true });
        ui.atualizarDicaMapa(`De: ${origemAtual.rotulo} · Toque no destino`);
        ui.showToast(`Origem: ${origemAtual.rotulo}. Agora toque no destino.`);
        return true;
      }

      if (encontrado.id === origemAtual.id) {
        ui.showToast('Toque em outro local para definir o destino.');
        return true;
      }

      tracarRotaPara(encontrado);
      return true;
    },
    { hitTolerance: 10 }
  );
});

btnZoomIn?.addEventListener('click', () => {
  const view = map.getView();
  const limiteMax = Number.isFinite(view.getMaxZoom()) ? view.getMaxZoom() : ZOOM_MAXIMO_MAPA;
  const zoomAtual = view.getZoom() ?? ZOOM_INICIAL_MAPA;
  animarView({ zoom: Math.min(limiteMax, zoomAtual + 0.5), duration: 220 });
});

btnZoomOut?.addEventListener('click', () => {
  const view = map.getView();
  const limiteMin = Number.isFinite(view.getMinZoom()) ? view.getMinZoom() : ZOOM_MINIMO_MAPA;
  const zoomAtual = view.getZoom() ?? ZOOM_INICIAL_MAPA;
  animarView({ zoom: Math.max(limiteMin, zoomAtual - 0.5), duration: 220 });
});

btnOrientation?.addEventListener('click', () => {
  orientacaoVerticalAtiva = !orientacaoVerticalAtiva;
  const novaRotacao = obterRotacaoAtiva();
  atualizarLimitesZoomView();
  animarView({
    rotation: novaRotacao,
    duration: 360,
  });
  ui.showToast(
    orientacaoVerticalAtiva ? 'Orientação: Planta na vertical' : 'Orientação: Norte acima'
  );
});

btnCenterUser?.addEventListener('click', () => {
  const etapaAtual = rotaAtiva?.etapas?.[etapaAtivaIdx] || null;
  if (etapaAtual && sourceRota.getFeatures().length > 0) {
    enquadrarRotaAtiva({ zoomFocadoEtapa: etapaAtivaIdx > 0, animar: true });
    return;
  }

  if (aguardandoDestinoNoMapa) {
    selecionarAndar(origemAtual.andar, false);
    animarView({ center: origemAtual.coord, zoom: ZOOM_FOCO_PONTO, duration: 360 });
    return;
  }

  orientacaoVerticalAtiva = true;
  enquadrarPlantaCampus({ animar: true });
});

const params = new URLSearchParams(window.location.search);
if (params.get('pcd') === '1' || params.get('pcd') === 'true') {
  ui.setModoPCD(true);
}

const modoCampoSolicitado =
  window.location.pathname.replace(/\/+$/, '') === '/campo' || params.get('campo') === '1';

const cargaCampus = carregarCampus(params.get('polo') || params.get('campus') || CAMPUS_PADRAO, {
  origem: params.get('origem') || params.get('loc'),
  destino: params.get('destino'),
});

let controladorCampoAtivo = null;
let carregandoCampo = false;

function sairModoCampo() {
  carregandoCampo = false;
  controladorCampoAtivo?.destruir?.();
  controladorCampoAtivo = null;
  document.body?.classList?.remove('modo-campo-ativo');
  ui.fecharVisaoMapa();
  const url = new URL(window.location.href);
  const eraCampoPath = url.pathname.replace(/\/+$/, '') === '/campo';
  const tinhaCampoQuery = url.searchParams.has('campo');
  if (eraCampoPath || tinhaCampoQuery) {
    if (eraCampoPath) {
      url.pathname = '/';
    }
    url.searchParams.delete('campo');
    window.history.replaceState({}, '', `${url.pathname}${url.search}`);
  }
}

function ativarModoCampo() {
  document.body?.classList?.add('modo-campo-ativo');
  if (controladorCampoAtivo) {
    ui.abrirVisaoMapa();
    sincronizarTamanhoMapa();
    return;
  }
  if (carregandoCampo) {
    return;
  }
  carregandoCampo = true;

  Promise.all([cargaCampus, import('./css/campo.css'), import('./campo-afericao.js')])
    .then(([, , { iniciarModoCampo }]) => {
      carregandoCampo = false;
      if (!document.body?.classList?.contains('modo-campo-ativo')) {
        return;
      }
      if (rotaAtiva) {
        limparRota();
      }
      controladorCampoAtivo = iniciarModoCampo({
        map,
        camadasAndares,
        nosGrafoMap: new Map((grafoCampus?.pontos || []).map((p) => [p.id, p])),
        campusAtual,
        ui,
        abrirMapa: () => {
          ui.abrirVisaoMapa();
          sincronizarTamanhoMapa();
          enquadrarPlantaCampus({ animar: false });
        },
        selecionarAndar,
        onSair: sairModoCampo,
      });
      requestAnimationFrame(() => {
        sincronizarTamanhoMapa();
        enquadrarPlantaCampus({ animar: false });
      });
    })
    .catch((err) => {
      carregandoCampo = false;
      document.body?.classList?.remove('modo-campo-ativo');
      console.warn('[Campo] Falha ao iniciar modo de aferição:', err);
    });
}

document.getElementById('btn-map-back')?.addEventListener(
  'click',
  (evt) => {
    if (controladorCampoAtivo) {
      evt.stopImmediatePropagation();
      sairModoCampo();
    }
  },
  true
);

document.getElementById('btn-open-campo-home')?.addEventListener('click', ativarModoCampo);

if (modoCampoSolicitado) {
  ativarModoCampo();
}

registrarServiceWorker();

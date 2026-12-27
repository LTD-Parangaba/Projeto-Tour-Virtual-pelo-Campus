import Feature from 'ol/Feature';
import CircleGeom from 'ol/geom/Circle';
import LineString from 'ol/geom/LineString';
import Point from 'ol/geom/Point';
import VectorLayer from 'ol/layer/Vector';
import { fromLonLat, toLonLat } from 'ol/proj';
import VectorSource from 'ol/source/Vector';
import { Circle as CircleStyle, Fill, Stroke, Style, Text } from 'ol/style';
import { getDistance } from '../../../packages/core/snapping.js';

const STORAGE_KEY_CAMPO = 'ltd_campo_percurso_v2';
const DISTANCIA_MIN_TRILHA_METROS = 1.5;

export const ID_ENTRADA_PADRAO = 'PAR-T-PORTARIA';
export const RAIO_ENTRADA_METROS = 25;
export const RAIO_PASSAGEM_METROS = 12;
export const ZOOM_SEGUIMENTO_CAMPO = 20.4;
export const MAX_IDADE_GPS_MS = 20_000;
export const MAX_ACCURACY_AUTO_METROS = 25;

/**
 * Verifica se a leitura GPS foi recebida recentemente dentro da janela de tolerância.
 *
 * @param {object|null} leitura Objeto de leitura armazenado em memória
 * @param {number} [agora=Date.now()] Timestamp atual em ms
 * @returns {boolean} True quando a leitura ainda está fresca
 */
export function ehLeituraFresca(leitura, agora = Date.now()) {
  if (!leitura || !Number.isFinite(leitura.latitude) || !Number.isFinite(leitura.longitude)) {
    return false;
  }
  const refTempo = Number.isFinite(leitura.recebidoEm) ? leitura.recebidoEm : leitura.timestamp;
  if (!Number.isFinite(refTempo)) {
    return false;
  }
  return agora - refTempo <= MAX_IDADE_GPS_MS;
}

export const ANDARES_PERCURSO = Object.freeze([
  { andar: 0, titulo: 'Térreo', instrucao: 'Percorra todos os corredores destacados do Térreo.' },
  {
    andar: 1,
    titulo: '1º Andar',
    instrucao: 'Suba ao 1º Andar e percorra todos os pontos destacados.',
  },
  {
    andar: 2,
    titulo: '2º Andar',
    instrucao: 'Suba ao 2º Andar e finalize os pontos destacados.',
  },
]);

/**
 * Verifica se a URL atual ativa o modo de aferição presencial `/campo` ou `?campo=1`.
 *
 * @param {string} [pathname] Caminho da URL
 * @param {string} [search] Query string da URL
 * @returns {boolean} True se o modo campo deve ser carregado
 */
export function ehModoCampoUrl(
  pathname = typeof window !== 'undefined' ? window.location.pathname : '/',
  search = typeof window !== 'undefined' ? window.location.search : ''
) {
  const normalizado = String(pathname || '/').replace(/\/+$/, '') || '/';
  if (normalizado === '/campo') {
    return true;
  }
  return new URLSearchParams(search || '').get('campo') === '1';
}

/**
 * Classifica a qualidade do sinal GPS conforme a margem `accuracy` em metros.
 *
 * @param {number|null|undefined} accuracyMetros Raio de incerteza informado pelo GPS
 * @returns {{ nivel: 'bom' | 'medio' | 'fraco' | 'indisponivel', label: string }}
 */
export function classificarSinalGps(accuracyMetros) {
  if (!Number.isFinite(accuracyMetros) || accuracyMetros < 0) {
    return { nivel: 'indisponivel', label: 'Sem sinal' };
  }
  const arredondado = Math.round(accuracyMetros);
  if (accuracyMetros <= 10) {
    return { nivel: 'bom', label: `Bom (${arredondado} m)` };
  }
  if (accuracyMetros <= 20) {
    return { nivel: 'medio', label: `Médio (${arredondado} m)` };
  }
  return { nivel: 'fraco', label: `Fraco (${arredondado} m)` };
}

/**
 * Calcula erro trigonométrico em metros entre uma leitura GPS e uma referência `[lon, lat]`.
 *
 * @param {object} leituraGps Leituras GPS (`latitude`, `longitude`, `accuracy`, etc.)
 * @param {Array<number>|null} [referenciaLonLat=null] Coordenada `[lon, lat]` de referência
 * @returns {object} Métrica normalizada
 */
export function calcularMetricaPonto(leituraGps, referenciaLonLat = null) {
  const latitude = Number(leituraGps?.latitude);
  const longitude = Number(leituraGps?.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    throw new Error('Leitura GPS inválida para cálculo de métrica de campo.');
  }

  const accuracy = Number.isFinite(leituraGps?.accuracy) ? Number(leituraGps.accuracy) : null;
  const sinal = classificarSinalGps(accuracy);
  let erroDistanciaMetros = null;

  if (
    Array.isArray(referenciaLonLat) &&
    referenciaLonLat.length >= 2 &&
    Number.isFinite(referenciaLonLat[0]) &&
    Number.isFinite(referenciaLonLat[1])
  ) {
    erroDistanciaMetros = getDistance(
      { longitude, latitude },
      { longitude: referenciaLonLat[0], latitude: referenciaLonLat[1] }
    );
  }

  return {
    latitude: Number(latitude.toFixed(7)),
    longitude: Number(longitude.toFixed(7)),
    accuracy: accuracy !== null ? Number(accuracy.toFixed(2)) : null,
    erroDistanciaMetros,
    sinal,
    speed: Number.isFinite(leituraGps?.speed) ? Number(leituraGps.speed.toFixed(2)) : null,
    heading: Number.isFinite(leituraGps?.heading) ? Number(leituraGps.heading.toFixed(1)) : null,
    timestamp: Number.isFinite(leituraGps?.timestamp) ? leituraGps.timestamp : Date.now(),
  };
}

/**
 * Extrai todos os corredores (`LineString`) e pontos estruturais de rota (`camada === 'entradas'`)
 * para um pavimento específico a partir da camada OpenLayers ou do mapa de nós.
 *
 * @param {object|null} layerAndar VectorLayer do pavimento no OpenLayers
 * @param {number} andar Número do pavimento (0, 1, 2)
 * @param {Map<string, object>} [nosGrafoMap] Fallback caso layerAndar não esteja disponível
 * @returns {{ pontosRota: Array<object>, corredores: Array<object> }}
 */
export function extrairRotaAndar(layerAndar, andar, nosGrafoMap = new Map()) {
  const pontosRota = [];
  const pontosVistos = new Set();
  const corredores = [];

  const features = layerAndar?.getSource?.()?.getFeatures?.() || [];
  for (const feat of features) {
    const geom = feat.getGeometry?.();
    if (!geom) {
      continue;
    }
    const gType = geom.getType();
    const camada = String(feat.get('camada') || '').toLowerCase();

    if (gType === 'LineString' && camada === 'corredores') {
      const origemId = String(feat.get('origem_id') || feat.get('source') || '').trim();
      const destinoId = String(feat.get('destino_id') || feat.get('target') || '').trim();
      const coords3857 = geom.getCoordinates();
      if (Array.isArray(coords3857) && coords3857.length >= 2) {
        corredores.push({
          id: String(feat.get('id') || `${origemId}-${destinoId}`),
          origemId,
          destinoId,
          coords3857,
        });
      }
      continue;
    }

    if (gType === 'Point' && camada === 'entradas') {
      const id = String(feat.get('id') || feat.get('ID') || '').trim();
      if (!id || pontosVistos.has(id)) {
        continue;
      }
      pontosVistos.add(id);
      const coord3857 = geom.getCoordinates();
      const [lon, lat] = toLonLat(coord3857);
      pontosRota.push({
        id,
        andar,
        rotulo: String(feat.get('rotulo') || feat.get('nome') || id),
        coord3857,
        lonLat: [Number(lon.toFixed(7)), Number(lat.toFixed(7))],
      });
    }
  }

  if (pontosRota.length === 0 && nosGrafoMap?.size > 0) {
    for (const no of nosGrafoMap.values()) {
      if (no.andar === andar && no.camada === 'entradas' && Array.isArray(no.coord)) {
        const [lon, lat] = toLonLat(no.coord);
        pontosRota.push({
          id: no.id,
          andar,
          rotulo: no.rotulo || no.nome || no.id,
          coord3857: no.coord,
          lonLat: [Number(lon.toFixed(7)), Number(lat.toFixed(7))],
        });
      }
    }
  }

  return { pontosRota, corredores };
}

/**
 * Avalia quais pontos pendentes de rota no andar foram alcançados pela leitura GPS atual.
 *
 * @param {object} params
 * @param {{ latitude: number, longitude: number, accuracy?: number, timestamp?: number }} params.leituraGps
 * @param {Array<object>} [params.pontosPendentes=[]]
 * @param {number} [params.raioMetros=RAIO_PASSAGEM_METROS]
 * @returns {{ capturados: Array<object>, restantes: Array<object>, maisProximo: object|null }}
 */
export function processarPassagemAutomatica({
  leituraGps,
  pontosPendentes = [],
  raioMetros = RAIO_PASSAGEM_METROS,
} = {}) {
  if (!Number.isFinite(leituraGps?.latitude) || !Number.isFinite(leituraGps?.longitude)) {
    return { capturados: [], restantes: pontosPendentes, maisProximo: null };
  }

  const capturados = [];
  const restantes = [];
  let maisProximo = null;

  for (const ponto of pontosPendentes) {
    if (!Array.isArray(ponto.lonLat)) {
      restantes.push(ponto);
      continue;
    }
    const metrica = calcularMetricaPonto(leituraGps, ponto.lonLat);
    const dist = metrica.erroDistanciaMetros;

    if (maisProximo === null || (Number.isFinite(dist) && dist < maisProximo.distanciaMetros)) {
      maisProximo = { ponto, distanciaMetros: dist };
    }

    if (Number.isFinite(dist) && dist <= raioMetros) {
      capturados.push({
        pontoId: ponto.id,
        rotulo: ponto.rotulo,
        andar: ponto.andar,
        modo: 'gps_automatico',
        referenciaLonLat: ponto.lonLat,
        ...metrica,
      });
    } else {
      restantes.push(ponto);
    }
  }

  return { capturados, restantes, maisProximo };
}

/**
 * Monta link `https://wa.me/?text=...` com resumo compacto do percurso para envio no WhatsApp.
 *
 * @param {string} texto Texto de resumo da aferição
 * @returns {string} URL pronta para abrir no WhatsApp
 */
export function gerarUrlWhatsapp(texto) {
  return `https://wa.me/?text=${encodeURIComponent(String(texto || ''))}`;
}

/**
 * Monta o pacote JSON/GeoJSON consolidado de todos os andares para calibração e compartilhamento.
 *
 * @param {object} dados
 * @returns {object} Payload estruturado da coleta em campo
 */
export function gerarPayloadExportacaoCampo({
  campusId = 'parangaba',
  registrosPorId = {},
  trilhaContinua = [],
  totaisPorAndar = {},
  userAgent = '',
} = {}) {
  const registros = Object.values(registrosPorId);
  const erros = registros.map((r) => r.erroDistanciaMetros).filter((v) => Number.isFinite(v));
  const erroMedioMetros =
    erros.length > 0
      ? Number((erros.reduce((acc, v) => acc + v, 0) / erros.length).toFixed(2))
      : null;

  const features = registros.map((item) => ({
    type: 'Feature',
    geometry: {
      type: 'Point',
      coordinates: [item.longitude, item.latitude],
    },
    properties: {
      tipo_registro: 'ponto_rota',
      ponto_id: item.pontoId,
      rotulo: item.rotulo,
      andar: item.andar,
      modo: item.modo,
      accuracy_metros: item.accuracy,
      erro_mapa_metros: item.erroDistanciaMetros,
      referencia_lonlat: item.referenciaLonLat || null,
      timestamp_iso: new Date(item.timestamp).toISOString(),
    },
  }));

  if (trilhaContinua.length >= 2) {
    features.push({
      type: 'Feature',
      geometry: {
        type: 'LineString',
        coordinates: trilhaContinua.map((p) => [p.longitude, p.latitude]),
      },
      properties: {
        tipo_registro: 'trilha_continua',
        total_pontos: trilhaContinua.length,
      },
    });
  }

  return {
    versao: 2,
    campusId,
    geradoEm: new Date().toISOString(),
    dispositivo: userAgent,
    resumo: {
      totalPontosConcluidos: registros.length,
      totalAmostrasTrilha: trilhaContinua.length,
      erroMedioMetros,
      totaisPorAndar,
    },
    registros,
    trilha: trilhaContinua,
    geojson: {
      type: 'FeatureCollection',
      features,
    },
  };
}

function carregarEstadoLocal(storage) {
  const padrao = {
    fase: 'aguardando_entrada',
    andarIdx: 0,
    registrosPorId: {},
    trilha: [],
  };
  if (!storage) {
    return padrao;
  }
  try {
    const bruto = storage.getItem(STORAGE_KEY_CAMPO);
    if (!bruto) {
      return padrao;
    }
    const parsed = JSON.parse(bruto);
    const andarIdx =
      Number.isInteger(parsed?.andarIdx) &&
      parsed.andarIdx >= 0 &&
      parsed.andarIdx < ANDARES_PERCURSO.length
        ? parsed.andarIdx
        : 0;
    const fase = ['aguardando_entrada', 'em_rota', 'transicao_andar', 'concluido'].includes(
      parsed?.fase
    )
      ? parsed.fase
      : 'aguardando_entrada';
    return {
      fase,
      andarIdx,
      registrosPorId:
        parsed?.registrosPorId && typeof parsed.registrosPorId === 'object'
          ? parsed.registrosPorId
          : {},
      trilha: Array.isArray(parsed?.trilha) ? parsed.trilha : [],
    };
  } catch {
    return padrao;
  }
}

function salvarEstadoLocal(storage, estado) {
  if (!storage) {
    return;
  }
  try {
    storage.setItem(STORAGE_KEY_CAMPO, JSON.stringify(estado));
  } catch {
    // Storage indisponível: mantém sessão em memória
  }
}

function criarElemento(tag, className = '', textContent = '') {
  const el = document.createElement(tag);
  if (className) {
    el.className = className;
  }
  if (textContent) {
    el.textContent = textContent;
  }
  return el;
}

function estiloCamadaCampo(feature) {
  const papel = feature.get('papel');
  if (papel === 'corredor_pendente') {
    return new Style({
      stroke: new Stroke({ color: '#f59e0b', width: 5, lineDash: [8, 6] }),
      zIndex: 28,
    });
  }
  if (papel === 'corredor_concluido') {
    return new Style({
      stroke: new Stroke({ color: '#10b981', width: 5.5 }),
      zIndex: 29,
    });
  }
  if (papel === 'ponto_pendente') {
    return new Style({
      image: new CircleStyle({
        radius: 6.5,
        fill: new Fill({ color: '#f59e0b' }),
        stroke: new Stroke({ color: '#ffffff', width: 2 }),
      }),
      zIndex: 31,
    });
  }
  if (papel === 'ponto_concluido') {
    return new Style({
      image: new CircleStyle({
        radius: 5.5,
        fill: new Fill({ color: '#10b981' }),
        stroke: new Stroke({ color: '#ffffff', width: 1.8 }),
      }),
      zIndex: 31,
    });
  }
  if (papel === 'entrada_obrigatoria') {
    return new Style({
      image: new CircleStyle({
        radius: 10,
        fill: new Fill({ color: 'rgba(234, 88, 12, 0.28)' }),
        stroke: new Stroke({ color: '#ea580c', width: 2.6 }),
      }),
      text: new Text({
        text: 'ENTRADA',
        font: '800 10px system-ui, sans-serif',
        fill: new Fill({ color: '#ffffff' }),
        backgroundFill: new Fill({ color: '#ea580c' }),
        padding: [2, 6, 2, 6],
        offsetY: -18,
      }),
      zIndex: 32,
    });
  }
  if (papel === 'halo_gps') {
    return new Style({
      fill: new Fill({ color: 'rgba(14, 165, 233, 0.16)' }),
      stroke: new Stroke({ color: 'rgba(14, 165, 233, 0.65)', width: 1.5, lineDash: [4, 4] }),
      zIndex: 30,
    });
  }
  if (papel === 'ponto_gps') {
    return new Style({
      image: new CircleStyle({
        radius: 7,
        fill: new Fill({ color: '#0284c7' }),
        stroke: new Stroke({ color: '#ffffff', width: 2.2 }),
      }),
      zIndex: 33,
    });
  }
  return new Style({
    stroke: new Stroke({ color: '#0284c7', width: 2.8 }),
    zIndex: 30,
  });
}

function montarPainelCampo(callbacks) {
  const panel = criarElemento('section', 'campo-panel');
  panel.id = 'campo-afericao-panel';
  panel.setAttribute('aria-label', 'Percurso de Coleta GPS por Andar');

  const header = criarElemento('div', 'campo-header');
  const titleGroup = criarElemento('div', 'campo-title-group');
  const valAndar = criarElemento('span', 'campo-title', '1/3 · Térreo');
  valAndar.id = 'campo-val-andar';
  const valProgresso = criarElemento('span', 'campo-badge', '0/0');
  valProgresso.id = 'campo-val-progresso';
  const signalBadge = criarElemento('span', 'campo-badge', 'GPS');
  signalBadge.id = 'campo-signal-badge';
  titleGroup.append(valAndar, valProgresso, signalBadge);

  const headerActions = criarElemento('div', 'campo-header-actions');
  const btnToggle = criarElemento('button', 'campo-btn campo-btn-compact', 'Ocultar');
  btnToggle.type = 'button';
  btnToggle.id = 'campo-btn-collapse';
  const btnSair = criarElemento('button', 'campo-btn campo-btn-compact', 'Sair');
  btnSair.type = 'button';
  btnSair.id = 'campo-btn-sair';
  headerActions.append(btnToggle, btnSair);
  header.append(titleGroup, headerActions);

  const body = criarElemento('div', 'campo-body');

  const progressTrack = criarElemento('div', 'campo-progress-track');
  const progressFill = criarElemento('div', 'campo-progress-fill');
  progressFill.id = 'campo-progress-fill';
  progressTrack.append(progressFill);

  const infoLine = criarElemento('div', 'campo-info-line');
  const statusTitle = criarElemento('span', 'campo-status-title', 'Posicione-se na Entrada');
  statusTitle.id = 'campo-status-title';
  const valErro = criarElemento('span', 'campo-meta-inline', '--');
  valErro.id = 'campo-val-erro';
  infoLine.append(statusTitle, valErro);

  const actionsBar = criarElemento('div', 'campo-actions-bar');
  const btnIniciar = criarElemento('button', 'campo-btn campo-btn-primary', 'Iniciar rota');
  btnIniciar.type = 'button';
  btnIniciar.id = 'campo-btn-iniciar';

  const btnConfirmarManual = criarElemento(
    'button',
    'campo-btn campo-btn-primary',
    'Confirmar ponto'
  );
  btnConfirmarManual.type = 'button';
  btnConfirmarManual.id = 'campo-btn-confirm-point';
  btnConfirmarManual.hidden = true;

  const btnProximoAndar = criarElemento('button', 'campo-btn campo-btn-compact', 'Próx. andar');
  btnProximoAndar.type = 'button';
  btnProximoAndar.id = 'campo-btn-next-floor';
  btnProximoAndar.hidden = true;

  const btnCentrar = criarElemento('button', 'campo-btn campo-btn-compact', 'Seguir');
  btnCentrar.type = 'button';
  btnCentrar.id = 'campo-btn-center';

  const btnCompartilhar = criarElemento('button', 'campo-btn campo-btn-compact', 'WA');
  btnCompartilhar.type = 'button';
  btnCompartilhar.id = 'campo-btn-export';

  const btnLimpar = criarElemento(
    'button',
    'campo-btn campo-btn-compact campo-btn-danger',
    'Limpar'
  );
  btnLimpar.type = 'button';
  btnLimpar.id = 'campo-btn-clear';

  actionsBar.append(
    btnIniciar,
    btnConfirmarManual,
    btnProximoAndar,
    btnCentrar,
    btnCompartilhar,
    btnLimpar
  );

  body.append(progressTrack, infoLine, actionsBar);
  panel.append(header, body);

  const criarMetrica = (id, labelTxt) => {
    const box = criarElemento('div', 'campo-metric');
    const lbl = criarElemento('span', 'campo-metric-label', labelTxt);
    const val = criarElemento('span', 'campo-metric-value', '--');
    val.id = id;
    box.append(lbl, val);
    return { box, val };
  };

  // Modal automático de conclusão ao terminar todos os andares
  const modalBackdrop = criarElemento('div', 'campo-modal-backdrop');
  modalBackdrop.id = 'campo-modal-concluido';
  modalBackdrop.hidden = true;
  modalBackdrop.setAttribute('role', 'dialog');
  modalBackdrop.setAttribute('aria-modal', 'true');

  const modalCard = criarElemento('div', 'campo-modal-card');
  const modalTitle = criarElemento('h2', 'campo-modal-title', 'Coleta GPS Concluída');
  const modalSummary = criarElemento('p', 'campo-modal-summary');
  modalSummary.id = 'campo-modal-summary';

  const modalStats = criarElemento('div', 'campo-modal-stats');
  const statPontos = criarMetrica('campo-modal-pontos', 'Pontos Coletados');
  const statAmostras = criarMetrica('campo-modal-amostras', 'Amostras em Cache');
  modalStats.append(statPontos.box, statAmostras.box);

  const modalActions = criarElemento('div', 'campo-modal-actions');
  const btnModalWhatsapp = criarElemento(
    'button',
    'campo-btn campo-btn-whatsapp',
    'Compartilhar no WhatsApp'
  );
  btnModalWhatsapp.type = 'button';
  btnModalWhatsapp.id = 'campo-btn-share-whatsapp';

  const btnModalDownload = criarElemento('button', 'campo-btn campo-btn-primary', 'Baixar JSON');
  btnModalDownload.type = 'button';
  btnModalDownload.id = 'campo-btn-download-json';

  const btnModalFechar = criarElemento('button', 'campo-btn', 'Fechar resumo');
  btnModalFechar.type = 'button';
  btnModalFechar.id = 'campo-btn-close-modal';

  const btnModalRetomar = criarElemento('button', 'campo-btn', 'Retomar coleta');
  btnModalRetomar.type = 'button';
  btnModalRetomar.id = 'campo-btn-resume';

  modalActions.append(btnModalWhatsapp, btnModalDownload, btnModalRetomar, btnModalFechar);
  modalCard.append(modalTitle, modalSummary, modalStats, modalActions);
  modalBackdrop.append(modalCard);

  btnToggle.addEventListener('click', () => {
    const recolhido = panel.classList.toggle('collapsed');
    btnToggle.textContent = recolhido ? 'Painel' : 'Ocultar';
    callbacks.onTogglePainel?.(recolhido);
  });
  btnSair.addEventListener('click', callbacks.onSair);
  btnIniciar.addEventListener('click', callbacks.onIniciarRota);
  btnConfirmarManual.addEventListener('click', callbacks.onConfirmarPontoManual);
  btnProximoAndar.addEventListener('click', callbacks.onAvancarAndar);
  btnCentrar.addEventListener('click', callbacks.onCentrarGps);
  btnCompartilhar.addEventListener('click', callbacks.onAbrirResumo);
  btnLimpar.addEventListener('click', callbacks.onLimpar);
  btnModalWhatsapp.addEventListener('click', callbacks.onCompartilharWhatsapp);
  btnModalDownload.addEventListener('click', callbacks.onBaixarJson);
  btnModalRetomar.addEventListener('click', callbacks.onRetomarColeta);
  btnModalFechar.addEventListener('click', () => {
    modalBackdrop.hidden = true;
  });

  return {
    panel,
    modalBackdrop,
    signalBadge,
    progressFill,
    valAndar,
    valProgresso,
    valErro,
    statusTitle,
    btnIniciar,
    btnConfirmarManual,
    btnProximoAndar,
    btnCentrar,
    btnLimpar,
    modalSummary,
    statPontos: statPontos.val,
    statAmostras: statAmostras.val,
  };
}

/**
 * Inicializa o modo campo guiado por andar (`Térreo -> 1º -> 2º`), destacando todos os corredores
 * e pontos pendentes no mapa, gravando em cache e abrindo o modal de compartilhamento ao concluir.
 *
 * @param {object} opcoes Dependências de mapa, camadas, UI e navegador
 * @returns {{ destruir: () => void, obterEstado: () => object }}
 */
export function iniciarModoCampo({
  map = null,
  camadasAndares = {},
  nosGrafoMap = new Map(),
  campusAtual = { id: 'parangaba' },
  ui = null,
  abrirMapa = () => {},
  selecionarAndar = () => {},
  onSair = null,
  storage = typeof localStorage !== 'undefined' ? localStorage : null,
  navigatorObj = typeof navigator !== 'undefined' ? navigator : null,
  windowObj = typeof window !== 'undefined' ? window : null,
  container = typeof document !== 'undefined' ? document.getElementById('view-map') : null,
} = {}) {
  abrirMapa();

  const estado = carregarEstadoLocal(storage);
  let ultimaLeitura = null;
  let confirmarLimpeza = false;
  let timerLimpeza = null;
  let confirmarFinalizacao = false;
  let timerFinalizacao = null;
  let forcarInicioForaEntrada = false;
  let seguindoGps = estado.fase === 'em_rota';
  let watchId = null;
  let wakeLockSentinel = null;
  let destruido = false;

  const solicitarWakeLock = async () => {
    if (
      destruido ||
      estado.fase !== 'em_rota' ||
      wakeLockSentinel ||
      !navigatorObj?.wakeLock?.request
    ) {
      return;
    }
    try {
      const sentinel = await navigatorObj.wakeLock.request('screen');
      if (destruido || estado.fase !== 'em_rota') {
        sentinel?.release?.().catch(() => {});
        return;
      }
      wakeLockSentinel = sentinel;
      wakeLockSentinel?.addEventListener?.('release', () => {
        wakeLockSentinel = null;
      });
    } catch {
      // Navegador/bateria pode negar wakeLock sem comprometer coleta
    }
  };

  const liberarWakeLock = () => {
    if (!wakeLockSentinel?.release) {
      wakeLockSentinel = null;
      return;
    }
    wakeLockSentinel.release().catch(() => {});
    wakeLockSentinel = null;
  };

  const aoMudarVisibilidade = () => {
    if (typeof document !== 'undefined' && !document.hidden && estado.fase === 'em_rota') {
      solicitarWakeLock();
    }
  };

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', aoMudarVisibilidade);
  }

  const rotasPorAndar = ANDARES_PERCURSO.map((cfg) => ({
    ...cfg,
    ...extrairRotaAndar(camadasAndares[cfg.andar], cfg.andar, nosGrafoMap),
  }));

  const sourceCampo = new VectorSource();
  const featureEntrada = new Feature({ papel: 'entrada_obrigatoria' });
  const featureHalo = new Feature({ papel: 'halo_gps' });
  const featurePontoGps = new Feature({ papel: 'ponto_gps' });
  const featureTrilha = new Feature({ papel: 'trilha_gps' });
  let featuresRotaAndar = [];

  let camadaCampo = null;
  if (map && typeof map.addLayer === 'function') {
    camadaCampo = new VectorLayer({
      source: sourceCampo,
      style: estiloCamadaCampo,
      zIndex: 30,
    });
    map.addLayer(camadaCampo);
  }

  let uiRefs = null;

  const obterAndarAtualConfig = () => rotasPorAndar[estado.andarIdx] || rotasPorAndar[0];

  const obterPontosPendentesDoAndar = (andarCfg) =>
    andarCfg.pontosRota.filter((p) => !estado.registrosPorId[p.id]);

  const obterEntradaCampus = () => {
    const noEntrada = nosGrafoMap?.get?.(ID_ENTRADA_PADRAO) || null;
    if (noEntrada?.coord) {
      const [lon, lat] = toLonLat(noEntrada.coord);
      return {
        id: noEntrada.id,
        rotulo: 'Entrada Principal',
        coord3857: noEntrada.coord,
        lonLat: [Number(lon.toFixed(7)), Number(lat.toFixed(7))],
      };
    }
    const terreo = rotasPorAndar[0];
    return (
      terreo.pontosRota.find((p) => p.id === ID_ENTRADA_PADRAO) || terreo.pontosRota[0] || null
    );
  };

  const redesenharCamadaRota = () => {
    sourceCampo.clear(true);
    const andarCfg = obterAndarAtualConfig();
    const idsPontosAndar = new Set(andarCfg.pontosRota.map((p) => p.id));
    featuresRotaAndar = [];

    for (const corr of andarCfg.corredores) {
      const exigeOrigem = idsPontosAndar.has(corr.origemId);
      const exigeDestino = idsPontosAndar.has(corr.destinoId);
      const concluido =
        (exigeOrigem || exigeDestino) &&
        (!exigeOrigem || Boolean(estado.registrosPorId[corr.origemId])) &&
        (!exigeDestino || Boolean(estado.registrosPorId[corr.destinoId]));
      featuresRotaAndar.push(
        new Feature({
          geometry: new LineString(corr.coords3857),
          papel: concluido ? 'corredor_concluido' : 'corredor_pendente',
        })
      );
    }

    for (const pt of andarCfg.pontosRota) {
      const concluido = Boolean(estado.registrosPorId[pt.id]);
      featuresRotaAndar.push(
        new Feature({
          geometry: new Point(pt.coord3857),
          papel: concluido ? 'ponto_concluido' : 'ponto_pendente',
        })
      );
    }

    const entrada = obterEntradaCampus();
    if (estado.fase === 'aguardando_entrada' && entrada?.coord3857) {
      featureEntrada.setGeometry(new Point(entrada.coord3857));
      featuresRotaAndar.push(featureEntrada);
    }

    if (estado.trilha.length >= 2) {
      featureTrilha.setGeometry(
        new LineString(estado.trilha.map((p) => fromLonLat([p.longitude, p.latitude])))
      );
      featuresRotaAndar.push(featureTrilha);
    }

    featuresRotaAndar.push(featureHalo, featurePontoGps);
    sourceCampo.addFeatures(featuresRotaAndar);
  };

  const montarPayloadAtual = () => {
    const totaisPorAndar = {};
    for (const cfg of rotasPorAndar) {
      const total = cfg.pontosRota.length;
      const concluidos = cfg.pontosRota.filter((p) => Boolean(estado.registrosPorId[p.id])).length;
      totaisPorAndar[cfg.titulo] = { concluidos, total };
    }
    return gerarPayloadExportacaoCampo({
      campusId: campusAtual?.id || 'parangaba',
      registrosPorId: estado.registrosPorId,
      trilhaContinua: estado.trilha,
      totaisPorAndar,
      userAgent: navigatorObj?.userAgent || '',
    });
  };

  const abrirModalConcluido = () => {
    if (!uiRefs) {
      return;
    }
    const payload = montarPayloadAtual();
    const partesAndar = Object.entries(payload.resumo.totaisPorAndar)
      .map(([nome, t]) => `${nome}: ${t.concluidos}/${t.total}`)
      .join(' · ');

    uiRefs.modalSummary.textContent = `Percurso finalizado e salvo em cache (${partesAndar}).`;
    uiRefs.statPontos.textContent = `${payload.resumo.totalPontosConcluidos}`;
    uiRefs.statAmostras.textContent = `${payload.resumo.totalAmostrasTrilha} pts`;
    uiRefs.modalBackdrop.hidden = false;
  };

  const focarCameraNoUsuario = ({ forcarZoom = false } = {}) => {
    if (!ultimaLeitura || !map?.getView) {
      return;
    }
    const view = map.getView();
    if (!view) {
      return;
    }
    const pt3857 = fromLonLat([ultimaLeitura.longitude, ultimaLeitura.latitude]);
    const zoomAtual = view.getZoom();
    if (
      (forcarZoom || !Number.isFinite(zoomAtual) || zoomAtual < ZOOM_SEGUIMENTO_CAMPO - 0.15) &&
      typeof view.setZoom === 'function'
    ) {
      view.setZoom(ZOOM_SEGUIMENTO_CAMPO);
    }
    const size = typeof map.getSize === 'function' ? map.getSize() : null;
    if (Array.isArray(size) && size[0] > 0 && size[1] > 0 && typeof view.centerOn === 'function') {
      view.centerOn(pt3857, size, [Math.round(size[0] / 2), Math.round(size[1] * 0.38)]);
    } else if (typeof view.setCenter === 'function') {
      view.setCenter(pt3857);
    }
  };

  const aoArrastarMapa = () => {
    if (seguindoGps) {
      seguindoGps = false;
      if (uiRefs) {
        uiRefs.btnCentrar.classList.remove('campo-btn-active');
        uiRefs.btnCentrar.textContent = 'Centrar';
      }
    }
  };

  if (map && typeof map.on === 'function') {
    map.on('pointerdrag', aoArrastarMapa);
  }

  const atualizarUI = () => {
    if (!uiRefs) {
      return;
    }
    const andarCfg = obterAndarAtualConfig();
    const total = andarCfg.pontosRota.length;
    const concluidos = total - obterPontosPendentesDoAndar(andarCfg).length;
    const pct = total > 0 ? Math.round((concluidos / total) * 100) : 0;

    uiRefs.valAndar.textContent = `${estado.andarIdx + 1}/3 · ${andarCfg.titulo}`;
    uiRefs.valProgresso.textContent = `${concluidos}/${total} (${pct}%)`;
    uiRefs.progressFill.style.width = `${pct}%`;

    const leituraAtiva = ehLeituraFresca(ultimaLeitura) ? ultimaLeitura : null;

    if (!leituraAtiva) {
      if (
        !uiRefs.signalBadge.textContent ||
        uiRefs.signalBadge.textContent.startsWith('Bom') ||
        uiRefs.signalBadge.textContent.startsWith('Médio') ||
        uiRefs.signalBadge.textContent.startsWith('Fraco')
      ) {
        uiRefs.signalBadge.className = 'campo-badge';
        uiRefs.signalBadge.textContent = 'GPS...';
      }
    } else {
      const sinal = classificarSinalGps(leituraAtiva.accuracy);
      uiRefs.signalBadge.className = `campo-badge sinal-${sinal.nivel}`;
      uiRefs.signalBadge.textContent = sinal.label;
    }

    uiRefs.btnIniciar.hidden = estado.fase !== 'aguardando_entrada';
    uiRefs.btnConfirmarManual.hidden = estado.fase !== 'em_rota';
    uiRefs.btnProximoAndar.hidden = estado.fase !== 'em_rota' && estado.fase !== 'transicao_andar';
    uiRefs.btnCentrar.classList.toggle(
      'campo-btn-active',
      seguindoGps && estado.fase === 'em_rota'
    );
    uiRefs.btnCentrar.textContent =
      seguindoGps && estado.fase === 'em_rota' ? 'Seguindo' : 'Centrar';

    if (estado.fase === 'aguardando_entrada') {
      const entrada = obterEntradaCampus();
      let distTexto = '--';
      if (leituraAtiva && entrada?.lonLat) {
        const d = calcularMetricaPonto(leituraAtiva, entrada.lonLat).erroDistanciaMetros;
        distTexto = `Entrada: ${d} m`;
      }
      uiRefs.valErro.textContent = distTexto;
      uiRefs.statusTitle.textContent = 'Posicione-se na Entrada';
    } else if (estado.fase === 'em_rota') {
      const pendentes = obterPontosPendentesDoAndar(andarCfg);
      const { maisProximo } = leituraAtiva
        ? processarPassagemAutomatica({ leituraGps: leituraAtiva, pontosPendentes: pendentes })
        : { maisProximo: null };

      uiRefs.valErro.textContent = maisProximo ? `Alvo: ${maisProximo.distanciaMetros} m` : '--';
      if (
        leituraAtiva &&
        Number.isFinite(leituraAtiva.accuracy) &&
        leituraAtiva.accuracy > MAX_ACCURACY_AUTO_METROS
      ) {
        uiRefs.statusTitle.textContent = `Sinal fraco (${Math.round(leituraAtiva.accuracy)} m) · Use Confirmar`;
      } else {
        uiRefs.statusTitle.textContent = maisProximo
          ? `Próx: ${maisProximo.ponto.rotulo}`
          : andarCfg.instrucao;
      }
      uiRefs.btnProximoAndar.textContent = confirmarFinalizacao
        ? 'Confirmar fim?'
        : estado.andarIdx < ANDARES_PERCURSO.length - 1
          ? 'Próx. andar'
          : 'Finalizar';
    } else if (estado.fase === 'transicao_andar') {
      const proximoCfg = rotasPorAndar[estado.andarIdx + 1];
      uiRefs.valErro.textContent = '100%';
      uiRefs.statusTitle.textContent = `${andarCfg.titulo} completo!`;
      uiRefs.btnProximoAndar.textContent = `Ir p/ ${proximoCfg?.titulo || 'próximo'}`;
    } else {
      uiRefs.valErro.textContent = 'Salvo';
      uiRefs.statusTitle.textContent = 'Coleta finalizada';
    }
  };

  const concluirOuAvancarAndar = (automatico = false) => {
    if (estado.andarIdx < ANDARES_PERCURSO.length - 1) {
      if (automatico) {
        estado.fase = 'transicao_andar';
        ui?.showToast?.(`${obterAndarAtualConfig().titulo} completo! Suba para o próximo andar.`);
      } else {
        estado.andarIdx += 1;
        estado.fase = 'em_rota';
        ultimaLeitura = null;
        const cfg = obterAndarAtualConfig();
        selecionarAndar(cfg.andar, false);
        solicitarWakeLock();
        ui?.showToast?.(`Iniciando coleta no ${cfg.titulo}.`);
      }
    } else {
      estado.fase = 'concluido';
      liberarWakeLock();
      abrirModalConcluido();
    }
    salvarEstadoLocal(storage, estado);
    redesenharCamadaRota();
    atualizarUI();
  };

  const registrarPontos = (capturados) => {
    if (!Array.isArray(capturados) || capturados.length === 0) {
      return;
    }
    for (const item of capturados) {
      estado.registrosPorId[item.pontoId] = item;
    }
    salvarEstadoLocal(storage, estado);

    const andarCfg = obterAndarAtualConfig();
    const pendentes = obterPontosPendentesDoAndar(andarCfg);
    if (pendentes.length === 0 && andarCfg.pontosRota.length > 0) {
      concluirOuAvancarAndar(true);
      return;
    }

    if (capturados.length === 1) {
      ui?.showToast?.(`Ponto capturado: ${capturados[0].rotulo}`);
    } else {
      ui?.showToast?.(`${capturados.length} pontos capturados no trajeto.`);
    }
    redesenharCamadaRota();
    atualizarUI();
  };

  const processarPosicaoGps = (pos) => {
    const coords = pos?.coords;
    if (!coords || !Number.isFinite(coords.latitude) || !Number.isFinite(coords.longitude)) {
      return;
    }
    ultimaLeitura = {
      latitude: coords.latitude,
      longitude: coords.longitude,
      accuracy: coords.accuracy,
      speed: coords.speed,
      heading: coords.heading,
      timestamp: pos.timestamp || Date.now(),
      recebidoEm: Date.now(),
    };

    const pt3857 = fromLonLat([coords.longitude, coords.latitude]);
    featurePontoGps.setGeometry(new Point(pt3857));
    if (Number.isFinite(coords.accuracy)) {
      const fator = Math.cos((coords.latitude * Math.PI) / 180) || 1;
      featureHalo.setGeometry(new CircleGeom(pt3857, Math.max(2, coords.accuracy) / fator));
    }

    const precisaoAceitavelAuto =
      !Number.isFinite(coords.accuracy) || coords.accuracy <= MAX_ACCURACY_AUTO_METROS;

    if (estado.fase === 'em_rota') {
      if (precisaoAceitavelAuto) {
        const ultimo = estado.trilha[estado.trilha.length - 1];
        const distTrilha = ultimo
          ? getDistance(
              { longitude: ultimo.longitude, latitude: ultimo.latitude },
              { longitude: coords.longitude, latitude: coords.latitude }
            )
          : Infinity;

        if (distTrilha >= DISTANCIA_MIN_TRILHA_METROS) {
          estado.trilha.push({
            andar: obterAndarAtualConfig().andar,
            latitude: Number(coords.latitude.toFixed(7)),
            longitude: Number(coords.longitude.toFixed(7)),
            accuracy: Number.isFinite(coords.accuracy) ? Number(coords.accuracy.toFixed(2)) : null,
            timestamp: ultimaLeitura.timestamp,
          });
          if (estado.trilha.length >= 2) {
            featureTrilha.setGeometry(
              new LineString(estado.trilha.map((p) => fromLonLat([p.longitude, p.latitude])))
            );
          }
          salvarEstadoLocal(storage, estado);
        }

        const andarCfg = obterAndarAtualConfig();
        const pendentes = obterPontosPendentesDoAndar(andarCfg);
        const { capturados } = processarPassagemAutomatica({
          leituraGps: ultimaLeitura,
          pontosPendentes: pendentes,
          raioMetros: RAIO_PASSAGEM_METROS,
        });
        if (capturados.length > 0) {
          registrarPontos(capturados);
          if (seguindoGps) {
            focarCameraNoUsuario();
          }
          return;
        }
      }
      if (seguindoGps) {
        focarCameraNoUsuario();
      }
    }

    atualizarUI();
  };

  const baixarJsonArquivo = (payload) => {
    const conteudo = JSON.stringify(payload, null, 2);
    const nomeArquivo = `afericao-${campusAtual?.id || 'parangaba'}-${new Date().toISOString().slice(0, 10)}.json`;

    if (typeof document !== 'undefined' && typeof globalThis.URL?.createObjectURL === 'function') {
      const blob = new globalThis.Blob([conteudo], { type: 'application/json' });
      const url = globalThis.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = nomeArquivo;
      link.click();
      globalThis.setTimeout(() => globalThis.URL.revokeObjectURL(url), 1000);
    }
    return { conteudo, nomeArquivo };
  };

  uiRefs = montarPainelCampo({
    onTogglePainel: () => {
      if (windowObj?.dispatchEvent && typeof Event === 'function') {
        windowObj.dispatchEvent(new Event('resize'));
      }
    },
    onSair: () => {
      if (typeof onSair === 'function') {
        onSair();
        return;
      }
      if (windowObj?.location?.assign) {
        windowObj.location.assign('/');
      }
    },
    onIniciarRota: () => {
      const entrada = obterEntradaCampus();
      const leituraValida = ehLeituraFresca(ultimaLeitura) ? ultimaLeitura : null;
      if (leituraValida && entrada?.lonLat) {
        const dist = calcularMetricaPonto(leituraValida, entrada.lonLat).erroDistanciaMetros;
        if (dist > RAIO_ENTRADA_METROS && !forcarInicioForaEntrada) {
          forcarInicioForaEntrada = true;
          ui?.showToast?.(
            `Você está a ${dist} m da Entrada. Aproxime-se ou toque novamente para iniciar.`
          );
          return;
        }
      } else if (!leituraValida && !forcarInicioForaEntrada) {
        forcarInicioForaEntrada = true;
        ui?.showToast?.('Aguardando GPS na Entrada. Toque novamente para forçar início.');
        return;
      }

      forcarInicioForaEntrada = false;
      estado.fase = 'em_rota';
      estado.andarIdx = 0;
      seguindoGps = true;
      selecionarAndar(0, false);
      solicitarWakeLock();
      focarCameraNoUsuario({ forcarZoom: true });

      if (entrada && leituraValida) {
        const metrica = calcularMetricaPonto(leituraValida, entrada.lonLat);
        registrarPontos([
          {
            pontoId: entrada.id,
            rotulo: entrada.rotulo,
            andar: 0,
            modo: 'inicio_entrada',
            referenciaLonLat: entrada.lonLat,
            ...metrica,
          },
        ]);
        return;
      }

      salvarEstadoLocal(storage, estado);
      redesenharCamadaRota();
      atualizarUI();
    },
    onConfirmarPontoManual: () => {
      const andarCfg = obterAndarAtualConfig();
      const pendentes = obterPontosPendentesDoAndar(andarCfg);
      if (pendentes.length === 0) {
        concluirOuAvancarAndar(true);
        return;
      }
      const leituraFresca = ehLeituraFresca(ultimaLeitura) ? ultimaLeitura : null;
      const leituraConfiavel =
        leituraFresca &&
        (!Number.isFinite(leituraFresca.accuracy) ||
          leituraFresca.accuracy <= MAX_ACCURACY_AUTO_METROS)
          ? leituraFresca
          : null;
      const { maisProximo } = leituraConfiavel
        ? processarPassagemAutomatica({ leituraGps: leituraConfiavel, pontosPendentes: pendentes })
        : { maisProximo: null };
      const alvo = maisProximo?.ponto || pendentes[0];
      const baseCoord = leituraConfiavel
        ? leituraConfiavel
        : { latitude: alvo.lonLat[1], longitude: alvo.lonLat[0], accuracy: null };
      const metrica = calcularMetricaPonto(baseCoord, alvo.lonLat);

      registrarPontos([
        {
          pontoId: alvo.id,
          rotulo: alvo.rotulo,
          andar: andarCfg.andar,
          modo: leituraConfiavel ? 'confirmacao_manual_gps' : 'confirmacao_manual_sem_gps',
          referenciaLonLat: alvo.lonLat,
          ...metrica,
        },
      ]);
    },
    onAvancarAndar: () => {
      const andarCfg = obterAndarAtualConfig();
      const ehUltimoAndar = estado.andarIdx >= ANDARES_PERCURSO.length - 1;
      const pendentes = obterPontosPendentesDoAndar(andarCfg);
      if (ehUltimoAndar && pendentes.length > 0 && !confirmarFinalizacao) {
        confirmarFinalizacao = true;
        ui?.showToast?.(
          `Ainda faltam ${pendentes.length} pontos. Toque em "Confirmar fim?" para encerrar.`
        );
        atualizarUI();
        globalThis.clearTimeout(timerFinalizacao);
        timerFinalizacao = globalThis.setTimeout(() => {
          confirmarFinalizacao = false;
          atualizarUI();
        }, 4000);
        return;
      }
      globalThis.clearTimeout(timerFinalizacao);
      timerFinalizacao = null;
      confirmarFinalizacao = false;
      seguindoGps = true;
      concluirOuAvancarAndar(false);
      focarCameraNoUsuario({ forcarZoom: true });
    },
    onCentrarGps: () => {
      if (!ehLeituraFresca(ultimaLeitura) || !map?.getView) {
        ui?.showToast?.('Posição GPS ainda indisponível.');
        return;
      }
      seguindoGps = true;
      focarCameraNoUsuario({ forcarZoom: true });
      atualizarUI();
    },
    onAbrirResumo: () => {
      abrirModalConcluido();
    },
    onRetomarColeta: () => {
      estado.fase = 'em_rota';
      confirmarFinalizacao = false;
      if (uiRefs) {
        uiRefs.modalBackdrop.hidden = true;
      }
      solicitarWakeLock();
      salvarEstadoLocal(storage, estado);
      redesenharCamadaRota();
      atualizarUI();
      ui?.showToast?.(`Coleta retomada no ${obterAndarAtualConfig().titulo}.`);
    },
    onCompartilharWhatsapp: async () => {
      const payload = montarPayloadAtual();
      const conteudo = JSON.stringify(payload, null, 2);
      const nomeArquivo = `afericao-${campusAtual?.id || 'parangaba'}-${new Date().toISOString().slice(0, 10)}.json`;
      const partes = Object.entries(payload.resumo.totaisPorAndar)
        .map(([n, t]) => `${n}: ${t.concluidos}/${t.total}`)
        .join(' | ');
      const resumoTexto = `Coleta GPS Campus ${payload.campusId} (${payload.geradoEm.slice(0, 10)})\nPontos: ${payload.resumo.totalPontosConcluidos} (${partes})\nAmostras de trilha: ${payload.resumo.totalAmostrasTrilha}`;

      if (navigatorObj?.share) {
        try {
          if (typeof globalThis.File === 'function') {
            const candidatos = [
              new globalThis.File([conteudo], nomeArquivo, { type: 'application/json' }),
              new globalThis.File([conteudo], nomeArquivo.replace(/\.json$/, '.txt'), {
                type: 'text/plain',
              }),
            ];
            const arquivoCompat = !navigatorObj.canShare
              ? candidatos[0]
              : candidatos.find((f) => navigatorObj.canShare({ files: [f] }));

            if (arquivoCompat) {
              await navigatorObj.share({
                title: 'Aferição GPS Campus Parangaba',
                text: resumoTexto,
                files: [arquivoCompat],
              });
              ui?.showToast?.('Arquivo compartilhado! Use "Baixar JSON" se quiser cópia local.');
              return;
            }
          }
          await navigatorObj.share({
            title: 'Aferição GPS Campus Parangaba',
            text: resumoTexto,
          });
          baixarJsonArquivo(payload);
          return;
        } catch (erroShare) {
          if (erroShare?.name === 'AbortError') {
            ui?.showToast?.('Compartilhamento cancelado.');
            return;
          }
          // Share indisponível para o formato: segue fallback com download + WhatsApp
        }
      }

      baixarJsonArquivo(payload);
      if (navigatorObj?.clipboard?.writeText) {
        navigatorObj.clipboard.writeText(conteudo).catch(() => {});
      }
      if (windowObj?.open) {
        windowObj.open(
          gerarUrlWhatsapp(`${resumoTexto}\n\nJSON salvo em Downloads: ${nomeArquivo}`),
          '_blank',
          'noopener,noreferrer'
        );
      }
      ui?.showToast?.('Arquivo JSON baixado e resumo aberto para WhatsApp.');
    },
    onBaixarJson: () => {
      const payload = montarPayloadAtual();
      baixarJsonArquivo(payload);
      ui?.showToast?.(`Arquivo JSON salvo (${payload.resumo.totalPontosConcluidos} pontos).`);
    },
    onLimpar: () => {
      if (!confirmarLimpeza) {
        confirmarLimpeza = true;
        if (uiRefs) {
          uiRefs.btnLimpar.textContent = 'Confirmar?';
        }
        globalThis.clearTimeout(timerLimpeza);
        timerLimpeza = globalThis.setTimeout(() => {
          confirmarLimpeza = false;
          if (uiRefs) {
            uiRefs.btnLimpar.textContent = 'Limpar';
          }
        }, 4000);
        return;
      }
      globalThis.clearTimeout(timerLimpeza);
      timerLimpeza = null;
      globalThis.clearTimeout(timerFinalizacao);
      timerFinalizacao = null;
      confirmarLimpeza = false;
      confirmarFinalizacao = false;
      forcarInicioForaEntrada = false;
      ultimaLeitura = null;
      liberarWakeLock();
      estado.fase = 'aguardando_entrada';
      estado.andarIdx = 0;
      estado.registrosPorId = {};
      estado.trilha = [];
      if (uiRefs) {
        uiRefs.btnLimpar.textContent = 'Limpar';
        uiRefs.modalBackdrop.hidden = true;
      }
      selecionarAndar(0, false);
      salvarEstadoLocal(storage, estado);
      redesenharCamadaRota();
      atualizarUI();
      ui?.showToast?.('Percurso e cache de campo limpos.');
    },
  });

  if (container) {
    document.getElementById('campo-afericao-panel')?.remove();
    document.getElementById('campo-modal-concluido')?.remove();
    container.append(uiRefs.panel, uiRefs.modalBackdrop);
  }

  selecionarAndar(obterAndarAtualConfig().andar, false);
  redesenharCamadaRota();
  atualizarUI();
  if (estado.fase === 'em_rota') {
    solicitarWakeLock();
  }
  if (estado.fase === 'concluido') {
    abrirModalConcluido();
  }

  if (navigatorObj?.geolocation?.watchPosition) {
    watchId = navigatorObj.geolocation.watchPosition(
      processarPosicaoGps,
      (erro) => {
        ultimaLeitura = null;
        if (uiRefs) {
          uiRefs.signalBadge.className = 'campo-badge sinal-fraco';
          if (erro?.code === 1) {
            uiRefs.signalBadge.textContent = 'GPS negado';
          } else if (erro?.code === 3) {
            uiRefs.signalBadge.textContent = 'GPS lento';
          } else {
            uiRefs.signalBadge.textContent = 'GPS sem sinal';
          }
          atualizarUI();
        }
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 }
    );
  } else if (uiRefs) {
    uiRefs.signalBadge.className = 'campo-badge sinal-fraco';
    uiRefs.signalBadge.textContent = 'GPS indisponível';
  }

  return {
    destruir: () => {
      destruido = true;
      globalThis.clearTimeout(timerLimpeza);
      globalThis.clearTimeout(timerFinalizacao);
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', aoMudarVisibilidade);
      }
      liberarWakeLock();
      if (map && typeof map.un === 'function') {
        map.un('pointerdrag', aoArrastarMapa);
      }
      if (watchId !== null && navigatorObj?.geolocation?.clearWatch) {
        navigatorObj.geolocation.clearWatch(watchId);
      }
      if (camadaCampo && map?.removeLayer) {
        map.removeLayer(camadaCampo);
      }
      uiRefs?.panel?.remove();
      uiRefs?.modalBackdrop?.remove();
    },
    obterEstado: () => ({ ...estado, ultimaLeitura }),
  };
}

import { CAMPUSES } from './campuses.js';
import { NOMES_ANDARES, ROTULOS_ANDARES_CURTOS, normalizarTexto } from './constants.js';
import { criarLeitorQRCamera, extrairChaveQR } from './qr-scanner.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

const STORAGE_SETTINGS_KEY = 'tour-virtual-settings-v1';
const STORAGE_RECENTS_KEY = 'tour-virtual-recents-v1';
const STORAGE_FEEDBACK_KEY = 'tour-virtual-feedback-v1';

const CONFIG_PADRAO = {
  theme: 'light',
  reduceMotion: false,
  fontScale: 'default',
  contrast: 'normal',
  modoPCD: false,
};

const RECENTES_PADRAO = ['PAR-T-COORD', 'PAR-T-LTD', 'PAR-T-BIBLIOTECA', 'PAR-T-NAE'];

const ORDEM_FONTE = ['default', 'medium', 'large'];
const ORDEM_CONTRASTE = ['normal', 'reinforced', 'high'];

const LABELS_FONTE = {
  default: 'Padrão',
  medium: 'Médio',
  large: 'Grande',
};

const LABELS_CONTRASTE = {
  normal: 'Normal',
  reinforced: 'Reforçado',
  high: 'Alto',
};

const FEEDBACK_CONFIG = {
  1: {
    title: 'Experiência ruim — o que falhou?',
    sub: 'Selecione o principal problema encontrado no trajeto',
    tags: ['Rota incorreta', 'Me perdi na escada/rampa', 'Sala difícil de achar', 'Mapa confuso'],
  },
  2: {
    title: 'Abaixo do esperado — o que dificultou?',
    sub: 'Ajude a melhorar as instruções desse caminho',
    tags: [
      'Instruções pouco claras',
      'Faltou ponto de referência',
      'Troca de andar confusa',
      'Caminho longo',
    ],
  },
  3: {
    title: 'Razoável — o que podemos melhorar?',
    sub: 'Você chegou, mas o que poderia ser mais simples?',
    tags: [
      'Descrição das salas',
      'Destaque dos blocos',
      'Posição no mapa 2D',
      'Velocidade da busca',
    ],
  },
  4: {
    title: 'Muito bom! O que funcionou bem?',
    sub: 'Marque os pontos positivos da navegação',
    tags: ['Busca rápida', 'Caminho fácil de seguir', 'Boa visão dos blocos', 'Mapa limpo'],
  },
  5: {
    title: 'Excelente! O que você mais gostou?',
    sub: 'Toque em um balão abaixo ou envie só as estrelas',
    tags: [
      'Cheguei direto na sala',
      'Passo a passo claro',
      'Ótima rota acessível',
      'Fácil com uma mão',
    ],
  },
};

const MAPA_ESCAPE_HTML = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escaparHTML(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, (ch) => MAPA_ESCAPE_HTML[ch]);
}

function criarNoSVG(tag, atributos = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  Object.entries(atributos).forEach(([chave, valor]) => {
    el.setAttribute(chave, String(valor));
  });
  return el;
}

function criarIconeSVG(nome, { size = 16, strokeWidth = 2.2, filled = false } = {}) {
  const svg = criarNoSVG('svg', {
    class: 'icon-svg',
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: filled ? 'currentColor' : 'none',
    stroke: 'currentColor',
    'stroke-width': strokeWidth,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  });

  if (nome === 'pcd') {
    svg.append(
      criarNoSVG('circle', { cx: 11, cy: 4.5, r: 1.5 }),
      criarNoSVG('path', { d: 'M11 7.5v5.5h4.5l1.5 4.5' }),
      criarNoSVG('path', { d: 'M11 10.5h3.5' }),
      criarNoSVG('path', { d: 'M13.5 17.5a4 4 0 1 1-4.5-4.4' })
    );
  } else if (nome === 'stairs') {
    svg.append(criarNoSVG('path', { d: 'M4 19h4v-4h4v-4h4V7h4' }));
  } else if (nome === 'check') {
    svg.append(criarNoSVG('polyline', { points: '20 6 9 17 4 12' }));
  } else if (nome === 'arrow-right') {
    svg.append(
      criarNoSVG('line', { x1: 5, y1: 12, x2: 19, y2: 12 }),
      criarNoSVG('polyline', { points: '12 5 19 12 12 19' })
    );
  } else if (nome === 'alert') {
    svg.append(
      criarNoSVG('circle', { cx: 12, cy: 12, r: 9 }),
      criarNoSVG('line', { x1: 12, y1: 8, x2: 12, y2: 12 }),
      criarNoSVG('line', { x1: 12, y1: 16, x2: 12.01, y2: 16 })
    );
  } else if (nome === 'star') {
    svg.append(
      criarNoSVG('polygon', {
        points:
          '12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2',
      })
    );
  }

  return svg;
}

function nomeAndarSeguro(andar) {
  return NOMES_ANDARES[andar] || `${andar}º Andar`;
}

function siglaAndarSegura(andar, andarCfg = null) {
  if (andarCfg?.sigla) {
    return andarCfg.sigla;
  }
  return ROTULOS_ANDARES_CURTOS[andar] || `${andar}A`;
}

function rotuloCurtoLocal(local) {
  if (!local) {
    return '';
  }
  return local.id === 'PAR-T-PORTARIA' ? 'Entrada Principal' : local.rotulo;
}

function formatarNomeComAndar(local) {
  const base = rotuloCurtoLocal(local);
  const nomeAndar = nomeAndarSeguro(local?.andar ?? 0);
  if (!base) {
    return nomeAndar;
  }
  if (/\((Térreo|1º|2º|1º\s*Andar|2º\s*Andar)\)/i.test(base)) {
    return base;
  }
  return `${base} (${nomeAndar})`;
}

function lerStorageSeguro(chave, fallback) {
  try {
    const bruto = localStorage.getItem(chave);
    if (!bruto) {
      return fallback;
    }
    return JSON.parse(bruto);
  } catch {
    return fallback;
  }
}

function salvarStorageSeguro(chave, valor) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    // Storage indisponível (modo privado ou ambiente headless restrito)
  }
}

export function criarControladorUI({
  catalogoLocais,
  origensQROcultas = [],
  getEstado,
  onTrocarCampus,
  onDefinirOrigem,
  onSelecionarAndar,
  onTracarRota,
  onProximaEtapa,
  onSelecionarEtapa,
  onEtapaAnterior,
  onIrParaCoordenacao,
  onLimparRota,
  onAlterarTema,
  onAbrirMapaExploracao,
  onFocarSalaNoMapa,
  onMapaVisivel,
  onResolverChaveQR,
}) {
  // Elementos Home
  const viewHome = document.getElementById('view-home');
  const homeScrollArea = document.getElementById('home-scroll-area');
  const homeScrollFade = document.getElementById('home-scroll-fade');
  const headerCampusLabel = document.getElementById('header-campus-label');
  const btnOpenCampusModal = document.getElementById('btn-open-campus-modal');
  const btnOpenSettings = document.getElementById('btn-open-settings');
  const btnOpenSearch = document.getElementById('btn-open-search');
  const homeQrBtn = document.getElementById('home-qr-btn');
  const pcdCard = document.getElementById('pcd-card');
  const pcdCheckbox = document.getElementById('pcd-checkbox');
  const blocksCount = document.getElementById('blocks-count');
  const btnOpenMapExplore = document.getElementById('btn-open-map-explore');
  const blocksGrid = document.getElementById('blocks-grid');
  const homeFeedbackBtn = document.getElementById('home-feedback-btn');

  // Elementos Mapa Sob Demanda (#view-map)
  const viewMap = document.getElementById('view-map');
  const btnMapBack = document.getElementById('btn-map-back');
  const mapHintPill = document.getElementById('map-hint-pill');
  const mapRouteTopPill = document.getElementById('map-route-top-pill');
  const mapRouteTopLabel = document.getElementById('map-route-top-label');
  const mapFloorControls = document.getElementById('map-floor-controls');
  const mapRouteFloorBadge = document.getElementById('map-route-floor-badge');
  const mapRouteFloorText = document.getElementById('map-route-floor-text');
  const mapBottomDock = document.getElementById('map-bottom-dock');
  const mapPoiCard = document.getElementById('map-poi-card');
  const poiBlockBadge = document.getElementById('poi-block-badge');
  const poiPcdBadge = document.getElementById('poi-pcd-badge');
  const poiTitle = document.getElementById('poi-title');
  const poiSub = document.getElementById('poi-sub');
  const btnClosePoiCard = document.getElementById('btn-close-poi-card');
  const btnPoiSetOrigin = document.getElementById('btn-poi-set-origin');
  const btnPoiGoHere = document.getElementById('btn-poi-go-here');
  const mapRouteCard = document.getElementById('map-route-card');
  const routeStepCounter = document.getElementById('route-step-counter');
  const routeStepFloorPill = document.getElementById('route-step-floor-pill');
  const routePcdPill = document.getElementById('route-pcd-pill');
  const routeStepperDots = document.getElementById('route-stepper-dots');
  const routeMetaSummary = document.getElementById('route-meta-summary');
  const routeStepTitle = document.getElementById('route-step-title');
  const routeStepInstruction = document.getElementById('route-step-instruction');
  const btnPrevStage = document.getElementById('btn-prev-stage');
  const btnNextStage = document.getElementById('btn-next-stage');
  const mapErrorCard = document.getElementById('map-error-card');
  const routeErrorTitle = document.getElementById('route-error-title');
  const routeErrorDesc = document.getElementById('route-error-desc');
  const routeErrorActions = document.getElementById('route-error-actions');

  // Elementos Busca Dedicada com Autocomplete De & Para (#search-sheet-backdrop)
  const searchSheet = document.getElementById('search-sheet-backdrop');
  const btnCloseSearch = document.getElementById('btn-close-search');
  const searchPcdIconBtn = document.getElementById('search-pcd-icon-btn');
  const searchFieldsWrapper = document.getElementById('search-fields-wrapper');
  const searchOriginBox = document.getElementById('search-origin-box');
  const searchOriginInput = document.getElementById('search-origin-input');
  const searchClearOrigin = document.getElementById('search-clear-origin');
  const searchDestBox = document.getElementById('search-dest-box');
  const searchQueryInput = document.getElementById('search-query-input');
  const searchClearQuery = document.getElementById('search-clear-query');
  const searchQrBtn = document.getElementById('search-qr-btn');
  const searchStartRouteBtn = document.getElementById('search-start-route-btn');
  const searchResultsList = document.getElementById('search-results-list');
  const searchScrollFade = document.getElementById('search-scroll-fade');

  // Tela Inteira de Bloco
  const blockSheetBackdrop = document.getElementById('block-sheet-backdrop');
  const blockSheetBadge = document.getElementById('block-sheet-badge');
  const blockSheetTitle = document.getElementById('block-sheet-title');
  const blockSheetSub = document.getElementById('block-sheet-sub');
  const btnCloseBlockSheet = document.getElementById('btn-close-block-sheet');
  const blockSheetTabs = document.getElementById('block-sheet-tabs');
  const blockSheetList = document.getElementById('block-sheet-list');
  const sheetScrollFade = document.getElementById('sheet-scroll-fade');

  // Modal Polo
  const campusModal = document.getElementById('campus-modal');
  const btnCloseCampus = document.getElementById('btn-close-campus');
  const campusOptions = document.getElementById('campus-options');

  // Modal Leitor QR Code via Câmera
  const qrModal = document.getElementById('qr-modal');
  const btnCloseQr = document.getElementById('btn-close-qr');
  const qrCameraVideo = document.getElementById('qr-camera-video');
  const qrCameraStatus = document.getElementById('qr-camera-status');
  const originSelect = document.getElementById('origin-select');

  // Modal Configurações
  const settingsModal = document.getElementById('settings-modal');
  const btnCloseSettings = document.getElementById('btn-close-settings');
  const modalPcdCheckbox = document.getElementById('modal-pcd-checkbox');
  const modalDarkCheckbox = document.getElementById('modal-dark-checkbox');
  const modalMotionCheckbox = document.getElementById('modal-motion-checkbox');
  const modalDarkDesc = document.getElementById('modal-dark-desc');
  const modalMotionDesc = document.getElementById('modal-motion-desc');
  const fontScaleLabel = document.getElementById('font-scale-label');
  const fontScaleGlider = document.getElementById('font-scale-glider');
  const contrastLabel = document.getElementById('contrast-label');
  const contrastGlider = document.getElementById('contrast-glider');
  const btnRestoreSettings = document.getElementById('btn-restore-settings');

  // Modais de Alerta / Confirmação / Feedback / Toast
  const missingRouteModal = document.getElementById('missing-route-modal');
  const missingRouteModalText = document.getElementById('missing-route-modal-text');
  const missingRouteCooldownBar = document.getElementById('missing-route-cooldown-bar');
  const btnCloseMissingAlert = document.getElementById('btn-close-missing-alert');

  const cancelRouteModal = document.getElementById('cancel-route-modal');
  const btnKeepRoute = document.getElementById('btn-keep-route');
  const btnConfirmCancelRoute = document.getElementById('btn-confirm-cancel-route');

  const changeRouteModal = document.getElementById('change-route-modal');
  const changeRouteDesc = document.getElementById('change-route-desc');
  const btnCancelChangeRoute = document.getElementById('btn-cancel-change-route');
  const btnConfirmChangeRoute = document.getElementById('btn-confirm-change-route');

  const feedbackModal = document.getElementById('feedback-modal');
  const feedbackDestSubtitle = document.getElementById('feedback-dest-subtitle');
  const feedbackStarsRow = document.getElementById('feedback-stars-row');
  const feedbackBalloonTitle = document.getElementById('feedback-balloon-title');
  const feedbackBalloonSub = document.getElementById('feedback-balloon-sub');
  const feedbackTagsContainer = document.getElementById('feedback-tags-container');
  const feedbackComment = document.getElementById('feedback-comment');
  const btnCancelFeedback = document.getElementById('btn-cancel-feedback');
  const btnSubmitFeedback = document.getElementById('btn-submit-feedback');

  const toastBanner = document.getElementById('toast-banner');

  // Estado Interno da UI
  let configAtual = { ...CONFIG_PADRAO, ...lerStorageSeguro(STORAGE_SETTINGS_KEY, {}) };
  let recentesIds = lerStorageSeguro(STORAGE_RECENTS_KEY, null);
  if (!Array.isArray(recentesIds) || recentesIds.length === 0) {
    recentesIds = [...RECENTES_PADRAO];
  }
  const feedbackState = {
    completedRoutes: 0,
    autoShown: 0,
    submitted: false,
    ...lerStorageSeguro(STORAGE_FEEDBACK_KEY, {}),
  };

  let searchTargetField = 'dest';
  let searchOriginLocal = null;
  let searchDestLocal = null;
  let originQueryText = '';
  let destQueryText = '';
  let autocompleteHighlightIdx = -1;
  let ultimosItensBusca = [];
  let poiFocadoNoMapa = null;

  let blockSheetAtual = null;
  let blockSheetAndar = 0;

  let pendingChangeAction = null;
  let feedbackStarLevel = 5;
  let feedbackSelectedTags = new Set();
  let toastTimer = null;
  let missingAlertTimer = null;

  function salvarConfiguracoes() {
    salvarStorageSeguro(STORAGE_SETTINGS_KEY, configAtual);
  }

  function registrarRecente(localId) {
    if (!localId) {
      return;
    }
    recentesIds = [localId, ...recentesIds.filter((id) => id !== localId)].slice(0, 5);
    salvarStorageSeguro(STORAGE_RECENTS_KEY, recentesIds);
  }

  function showToast(msg) {
    if (!toastBanner) {
      return;
    }
    toastBanner.textContent = msg;
    toastBanner.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastBanner.hidden = true;
    }, 2400);
  }

  function sincronizarPCD(ativo, persistir = true) {
    const flag = Boolean(ativo);
    configAtual.modoPCD = flag;
    if (persistir) {
      salvarConfiguracoes();
    }
    if (pcdCheckbox) {
      pcdCheckbox.checked = flag;
    }
    if (modalPcdCheckbox) {
      modalPcdCheckbox.checked = flag;
    }
    if (pcdCard) {
      pcdCard.classList.toggle('is-active', flag);
    }
    if (searchPcdIconBtn) {
      searchPcdIconBtn.classList.toggle('is-active', flag);
      searchPcdIconBtn.setAttribute('aria-pressed', String(flag));
    }
    if (searchFieldsWrapper) {
      searchFieldsWrapper.classList.toggle('is-pcd', flag);
    }
    if (searchSheet && !searchSheet.hidden) {
      renderizarListaBusca();
    }
  }

  function aplicarConfiguracoesNaTela() {
    const root = document.documentElement;
    const escuro = configAtual.theme === 'dark';

    root.setAttribute('data-theme', escuro ? 'dark' : 'light');
    root.setAttribute('data-font-scale', configAtual.fontScale);
    root.setAttribute('data-contrast', configAtual.contrast);
    root.setAttribute('data-reduce-motion', configAtual.reduceMotion ? 'true' : 'false');

    sincronizarPCD(configAtual.modoPCD, false);

    if (modalDarkCheckbox) {
      modalDarkCheckbox.checked = escuro;
    }
    if (modalDarkDesc) {
      modalDarkDesc.textContent = escuro ? 'Modo escuro Estácio ativado' : 'Modo claro padrão';
    }
    if (modalMotionCheckbox) {
      modalMotionCheckbox.checked = configAtual.reduceMotion;
    }
    if (modalMotionDesc) {
      modalMotionDesc.textContent = configAtual.reduceMotion
        ? 'Animações e transições reduzidas'
        : 'Desativar efeitos visuais';
    }
    if (fontScaleLabel) {
      fontScaleLabel.textContent = LABELS_FONTE[configAtual.fontScale] || 'Padrão';
    }
    if (fontScaleGlider) {
      const idxFonte = Math.max(0, ORDEM_FONTE.indexOf(configAtual.fontScale));
      fontScaleGlider.style.transform = `translateX(${idxFonte * 100}%)`;
    }
    if (contrastLabel) {
      contrastLabel.textContent = LABELS_CONTRASTE[configAtual.contrast] || 'Normal';
    }
    if (contrastGlider) {
      const idxContraste = Math.max(0, ORDEM_CONTRASTE.indexOf(configAtual.contrast));
      contrastGlider.style.transform = `translateX(${idxContraste * 100}%)`;
    }

    document.querySelectorAll('[data-font-choice]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.fontChoice === configAtual.fontScale);
    });
    document.querySelectorAll('[data-contrast-choice]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.contrastChoice === configAtual.contrast);
    });

    if (onAlterarTema) {
      onAlterarTema();
    }
  }

  aplicarConfiguracoesNaTela();

  function atualizarScrollFade(scrollEl, fadeEl) {
    if (!scrollEl || !fadeEl) {
      return;
    }
    const temMais = scrollEl.scrollHeight - scrollEl.scrollTop - scrollEl.clientHeight > 6;
    fadeEl.classList.toggle('is-visible', temMais);
  }

  function atualizarTodosScrollFades() {
    atualizarScrollFade(homeScrollArea, homeScrollFade);
    atualizarScrollFade(blockSheetList, sheetScrollFade);
    atualizarScrollFade(searchResultsList, searchScrollFade);
  }

  function exibirPoiNoMapa(local) {
    if (!local || !mapPoiCard || !mapBottomDock) {
      return;
    }
    poiFocadoNoMapa = local;
    if (mapRouteCard) {
      mapRouteCard.hidden = true;
    }
    if (mapErrorCard) {
      mapErrorCard.hidden = true;
    }
    if (poiBlockBadge) {
      const blocoTxt = local.bloco ? `Bloco ${local.bloco} · ` : '';
      poiBlockBadge.textContent = `${blocoTxt}${nomeAndarSeguro(local.andar)}`;
    }
    if (poiPcdBadge) {
      const acessivel = local.acessivel_pcd !== false && local.tipo !== 'escada';
      poiPcdBadge.hidden = !acessivel;
    }
    if (poiTitle) {
      poiTitle.textContent = rotuloCurtoLocal(local);
    }
    if (poiSub) {
      poiSub.textContent = local.nome || local.rotulo;
    }
    mapBottomDock.hidden = false;
    mapPoiCard.hidden = false;
  }

  function fecharPoiNoMapa() {
    poiFocadoNoMapa = null;
    if (mapPoiCard) {
      mapPoiCard.hidden = true;
    }
    const { rotaAtiva } = getEstado();
    if (!rotaAtiva && mapErrorCard?.hidden && mapBottomDock) {
      mapBottomDock.hidden = true;
    }
  }

  // ==========================================================================
  // VISÃO DO MAPA SOB DEMANDA (#view-map)
  // ==========================================================================
  function abrirVisaoMapa() {
    if (!viewMap) {
      return;
    }
    if (viewHome) {
      viewHome.inert = true;
      viewHome.setAttribute('aria-hidden', 'true');
    }
    viewMap.hidden = false;
    if (onMapaVisivel) {
      onMapaVisivel();
    }
  }

  function fecharVisaoMapa() {
    if (!viewMap) {
      return;
    }
    viewMap.hidden = true;
    if (viewHome) {
      viewHome.inert = false;
      viewHome.removeAttribute('aria-hidden');
    }
  }

  function atualizarDicaMapa(texto) {
    if (mapHintPill && texto) {
      mapHintPill.textContent = texto;
    }
  }

  // ==========================================================================
  // CAMPUS, ANDARES (TR, 1A, 2A) E BLOCOS (100% DOM API SEGURA)
  // ==========================================================================
  function montarBotoesAndarMapa(andares) {
    if (!mapFloorControls) {
      return;
    }
    mapFloorControls.replaceChildren();
    andares.forEach((andar, idx) => {
      const ativo = idx === 0;
      const sigla = siglaAndarSegura(andar.id, andar);
      const descricao = andar.label || nomeAndarSeguro(andar.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `map-floor-btn${ativo ? ' active' : ''}`;
      btn.dataset.floor = String(andar.id);
      btn.textContent = sigla;
      btn.title = descricao;
      btn.setAttribute('aria-label', `Selecionar pavimento: ${descricao}`);
      btn.setAttribute('aria-pressed', String(ativo));
      btn.addEventListener('click', () => {
        const { rotaAtiva } = getEstado();
        if (rotaAtiva) {
          return;
        }
        onSelecionarAndar(Number(btn.dataset.floor), false);
      });
      mapFloorControls.appendChild(btn);
    });
  }

  function configurarCampusNaUI(campus) {
    if (headerCampusLabel) {
      headerCampusLabel.textContent = campus.nome;
    }

    montarBotoesAndarMapa(campus.andares);

    if (blocksGrid) {
      const blocos = campus.blocos || [];
      if (blocksCount) {
        blocksCount.textContent =
          blocos.length > 0 ? `Mapa e ${blocos.length} blocos` : 'Explorar planta';
      }

      blocksGrid.replaceChildren();
      blocos.forEach((bloco) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'block-card';
        card.dataset.blocoId = bloco.id;

        const top = document.createElement('div');
        top.className = 'block-card-top';

        const title = document.createElement('span');
        title.className = 'block-card-title';
        title.textContent = bloco.nome;

        const badge = document.createElement('span');
        badge.className = 'block-card-badge';
        badge.textContent = bloco.badge;

        top.append(title, badge);

        const desc = document.createElement('span');
        desc.className = 'block-card-desc';
        desc.textContent = bloco.descricao;

        card.append(top, desc);
        card.addEventListener('click', () => abrirBlockSheet(bloco));
        blocksGrid.appendChild(card);
      });
    }
  }

  // ==========================================================================
  // TELA DE BLOCOS (ALIMENTADA DINAMICAMENTE PELOS GEOJSONS)
  // ==========================================================================
  function obterSalasDoBloco(bloco) {
    const codigo = String(bloco.codigo || '').toUpperCase();
    const salas = catalogoLocais.filter((item) => {
      const mesmoBloco = String(item.bloco || '').toUpperCase() === codigo;
      if (!mesmoBloco) {
        return false;
      }
      if (configAtual.modoPCD && (item.tipo === 'escada' || item.acessivel_pcd === false)) {
        return false;
      }
      return (
        item.camada === 'rotulos_salas' ||
        item.id === 'PAR-T-PORTARIA' ||
        item.tipo === 'rampa_elevador' ||
        item.tipo === 'elevador'
      );
    });

    const vistos = new Set();
    return salas
      .filter((item) => {
        const chave = `${item.andar}-${item.rotulo}`;
        if (vistos.has(chave)) {
          return false;
        }
        vistos.add(chave);
        return true;
      })
      .sort((a, b) => a.andar - b.andar || a.rotulo.localeCompare(b.rotulo));
  }

  function renderizarConteudoBlockSheet() {
    if (!blockSheetAtual || !blockSheetTabs || !blockSheetList) {
      return;
    }

    const todasSalas = obterSalasDoBloco(blockSheetAtual);
    const andaresPresentes = [...new Set(todasSalas.map((s) => s.andar))].sort((a, b) => a - b);
    const andares = andaresPresentes.length > 0 ? andaresPresentes : [blockSheetAtual.andarFoco];

    if (!andares.includes(blockSheetAndar)) {
      blockSheetAndar = andares[0];
    }

    blockSheetTabs.replaceChildren();
    andares.forEach((andar) => {
      const ativo = andar === blockSheetAndar;
      const descricao = nomeAndarSeguro(andar);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `sheet-tab-btn${ativo ? ' is-active' : ''}`;
      btn.textContent = siglaAndarSegura(andar);
      btn.title = descricao;
      btn.setAttribute('aria-label', `Filtrar ambientes do pavimento: ${descricao}`);
      btn.setAttribute('aria-pressed', String(ativo));
      btn.addEventListener('click', () => {
        blockSheetAndar = andar;
        renderizarConteudoBlockSheet();
        if (blockSheetList) {
          blockSheetList.scrollTop = 0;
        }
        requestAnimationFrame(atualizarTodosScrollFades);
      });
      blockSheetTabs.appendChild(btn);
    });

    const salasAndar = todasSalas.filter((s) => s.andar === blockSheetAndar);
    blockSheetList.replaceChildren();

    if (salasAndar.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state-box';
      const st = document.createElement('strong');
      st.textContent = 'Nenhum local listado neste andar';
      const sp = document.createElement('span');
      sp.textContent = 'Você pode explorar o mapa livremente para visualizar este bloco.';
      empty.append(st, sp);
      blockSheetList.appendChild(empty);
      return;
    }

    salasAndar.forEach((sala) => {
      const row = document.createElement('div');
      row.className = 'sheet-room-row';

      const copy = document.createElement('div');
      copy.className = 'sheet-room-copy';

      const titulo = document.createElement('strong');
      titulo.textContent = rotuloCurtoLocal(sala);

      const sub = document.createElement('div');
      sub.className = 'sheet-room-sub';

      const nomeSpan = document.createElement('span');
      nomeSpan.textContent = sala.nome;

      const sepSpan = document.createElement('span');
      sepSpan.textContent = '·';
      sepSpan.setAttribute('aria-hidden', 'true');

      const acessivel = sala.acessivel_pcd !== false && sala.tipo !== 'escada';
      const tagAcesso = document.createElement('span');
      tagAcesso.className = `room-access-inline${acessivel ? ' is-pcd' : ' is-stairs'}`;
      tagAcesso.append(
        criarIconeSVG(acessivel ? 'pcd' : 'stairs', { size: 12, strokeWidth: 2.2 }),
        document.createTextNode(acessivel ? 'PCD' : 'Escada')
      );

      sub.append(nomeSpan, sepSpan, tagAcesso);
      copy.append(titulo, sub);

      const actions = document.createElement('div');
      actions.className = 'sheet-room-actions';

      const btnMapa = document.createElement('button');
      btnMapa.type = 'button';
      btnMapa.className = 'btn-room-map';
      btnMapa.textContent = 'Mapa';
      btnMapa.addEventListener('click', () => {
        fecharBlockSheet();
        if (onFocarSalaNoMapa) {
          onFocarSalaNoMapa(sala);
        }
      });

      const btnIr = document.createElement('button');
      btnIr.type = 'button';
      btnIr.className = 'btn-room-go';
      btnIr.textContent = 'Ir';
      btnIr.addEventListener('click', () => {
        fecharBlockSheet();
        abrirSearchSheet('origin', sala);
      });

      actions.append(btnMapa, btnIr);
      row.append(copy, actions);
      blockSheetList.appendChild(row);
    });
  }

  function abrirBlockSheet(bloco) {
    if (!blockSheetBackdrop) {
      return;
    }
    blockSheetAtual = bloco;
    blockSheetAndar = bloco.andarFoco ?? 0;
    if (blockSheetTitle) {
      blockSheetTitle.textContent = bloco.nome;
    }
    if (blockSheetSub) {
      blockSheetSub.textContent = bloco.subtituloSheet || bloco.descricao;
    }
    if (blockSheetBadge) {
      blockSheetBadge.textContent = bloco.badge || '';
      blockSheetBadge.hidden = !bloco.badge;
    }
    renderizarConteudoBlockSheet();
    blockSheetBackdrop.hidden = false;
    if (blockSheetList) {
      blockSheetList.scrollTop = 0;
    }
    requestAnimationFrame(atualizarTodosScrollFades);
  }

  function fecharBlockSheet() {
    if (blockSheetBackdrop) {
      blockSheetBackdrop.hidden = true;
    }
  }

  // ==========================================================================
  // MODAL DE POLOS (PARANGABA ATIVO / VIA CORPVS "EM BREVE")
  // ==========================================================================
  function abrirCampusModal() {
    if (!campusModal || !campusOptions) {
      return;
    }
    const { campusAtual } = getEstado();
    campusOptions.replaceChildren();

    Object.values(CAMPUSES).forEach((campus) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const selecionado = campus.id === campusAtual.id;
      const disponivel = campus.disponivel !== false;
      btn.className = `campus-option${selecionado ? ' is-selected' : ''}`;
      btn.disabled = !disponivel;

      const nomeSpan = document.createElement('span');
      nomeSpan.textContent = campus.nome;

      const badgeSpan = document.createElement('span');
      if (!disponivel) {
        badgeSpan.className = 'campus-option-soon';
        badgeSpan.textContent = 'Em breve';
      } else if (selecionado) {
        badgeSpan.className = 'campus-option-badge';
        badgeSpan.textContent = 'Selecionado';
      } else {
        badgeSpan.className = 'campus-option-soon';
        badgeSpan.textContent = 'Selecionar';
      }

      btn.append(nomeSpan, badgeSpan);
      if (disponivel && !selecionado) {
        btn.addEventListener('click', () => {
          fecharCampusModal();
          onTrocarCampus(campus.id);
        });
      }
      campusOptions.appendChild(btn);
    });

    campusModal.hidden = false;
  }

  function fecharCampusModal() {
    if (campusModal) {
      campusModal.hidden = true;
    }
  }

  // ==========================================================================
  // SELETOR DE ORIGEM SINCRONIZADO + MODAL QR CODE
  // ==========================================================================
  function atualizarSelectOrigem() {
    if (!originSelect) {
      return;
    }

    const vistos = new Set(['PAR-T-PORTARIA', 'ENTRADA', 'portaria_principal']);
    const ordenados = [...catalogoLocais]
      .filter((item) => {
        const idNorm = normalizarTexto(item.id);
        const slugNorm = normalizarTexto(item.slugQrcode);
        if (
          idNorm === 'par-t-portaria' ||
          idNorm === 'entrada' ||
          slugNorm === 'portaria_principal'
        ) {
          return false;
        }
        const chave = `${item.andar}-${item.rotulo}`;
        if (vistos.has(chave)) {
          return false;
        }
        vistos.add(chave);
        return true;
      })
      .sort((a, b) => a.andar - b.andar || a.rotulo.localeCompare(b.rotulo));

    originSelect.replaceChildren();

    const optEntrada = document.createElement('option');
    optEntrada.value = 'PAR-T-PORTARIA';
    optEntrada.textContent = 'Entrada Principal (Catracas — Térreo)';
    originSelect.appendChild(optEntrada);

    ordenados.forEach((item) => {
      const opt = document.createElement('option');
      opt.value = item.id;
      opt.textContent = formatarNomeComAndar(item);
      originSelect.appendChild(opt);
    });

    originSelect.value = 'PAR-T-PORTARIA';
  }

  function sincronizarSelectOrigem(origemOuId) {
    if (!originSelect || !origemOuId) {
      return;
    }

    const idBruto = typeof origemOuId === 'string' ? origemOuId : origemOuId.id;
    const idAlvo = idBruto === 'ENTRADA' ? 'PAR-T-PORTARIA' : idBruto;
    const existeOpcao = Array.from(originSelect.options).some((opt) => opt.value === idAlvo);

    if (!existeOpcao) {
      const localQR =
        (typeof origemOuId === 'object' && origemOuId) ||
        origensQROcultas.find((c) => c.id === idAlvo) ||
        catalogoLocais.find((c) => c.id === idAlvo);

      let optOculta = originSelect.querySelector('option[data-qr-hidden="true"]');
      if (!optOculta) {
        optOculta = document.createElement('option');
        optOculta.dataset.qrHidden = 'true';
        originSelect.insertBefore(optOculta, originSelect.children[1] || null);
      }

      const andarLocal = typeof localQR?.andar === 'number' ? localQR.andar : 0;
      const rotuloLocal = localQR?.rotulo || localQR?.nome || idAlvo;
      optOculta.value = idAlvo;
      optOculta.textContent = formatarNomeComAndar({
        ...localQR,
        rotulo: rotuloLocal,
        andar: andarLocal,
      });
    }

    originSelect.value = idAlvo;
  }

  function atualizarStatusCameraQR(mensagem, ehErro = false) {
    if (!qrCameraStatus) {
      return;
    }
    qrCameraStatus.textContent = mensagem;
    qrCameraStatus.classList.toggle('is-error', Boolean(ehErro));
  }

  function aplicarOrigemQR(local, pcdAtivo = null) {
    if (!local) {
      return;
    }
    const localFormatado =
      local.id === 'PAR-T-PORTARIA' ? { ...local, rotulo: 'Entrada Principal' } : local;
    if (pcdAtivo === true) {
      sincronizarPCD(true, true);
    }
    onDefinirOrigem(localFormatado, { focar: false });
    searchOriginLocal = localFormatado;
    originQueryText = '';
    fecharQrModal();
    showToast(`Origem QR lida: ${localFormatado.rotulo}`);
    abrirSearchSheet('dest', searchDestLocal, localFormatado);
  }

  const leitorQRCamera = criarLeitorQRCamera({
    videoEl: qrCameraVideo,
    onStatus: atualizarStatusCameraQR,
    onCodigoLido: (conteudo) => {
      const chave = extrairChaveQR(conteudo);
      const encontrado = chave && onResolverChaveQR ? onResolverChaveQR(chave) : null;
      if (!encontrado) {
        atualizarStatusCameraQR(
          'QR Code não reconhecido para este campus. Aponte para uma placa oficial.',
          true
        );
        return false;
      }
      let pcdUrl = null;
      try {
        if (/^https?:\/\//i.test(conteudo) || String(conteudo).includes('?')) {
          const parsed = new URL(conteudo, 'http://localhost/');
          const pcdParam = parsed.searchParams.get('pcd');
          if (pcdParam === '1' || pcdParam === 'true') {
            pcdUrl = true;
          }
        }
      } catch {
        // Segue sem alterar modo PCD
      }
      aplicarOrigemQR(encontrado, pcdUrl);
      return true;
    },
  });

  function abrirQrModal() {
    if (!qrModal) {
      return;
    }
    qrModal.hidden = false;
    leitorQRCamera.iniciar();
  }

  function fecharQrModal() {
    leitorQRCamera.parar();
    if (qrModal) {
      qrModal.hidden = true;
    }
  }

  // ==========================================================================
  // ABA DE BUSCA COM AUTOCOMPLETE NAS BARRAS "DE" E "PARA"
  // ==========================================================================
  function abrirAlertaCamposIncompletos(msg) {
    if (!missingRouteModal || !missingRouteModalText || !missingRouteCooldownBar) {
      return;
    }
    missingRouteModalText.textContent = msg;
    missingRouteCooldownBar.style.transition = 'none';
    missingRouteCooldownBar.style.width = '100%';
    missingRouteModal.hidden = false;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        missingRouteCooldownBar.style.transition = configAtual.reduceMotion
          ? 'none'
          : 'width 2.2s linear';
        missingRouteCooldownBar.style.width = '0%';
      });
    });

    clearTimeout(missingAlertTimer);
    missingAlertTimer = setTimeout(() => {
      missingRouteModal.hidden = true;
    }, 2200);
  }

  function obterTextoFiltroAtivo() {
    return searchTargetField === 'origin' ? originQueryText : destQueryText;
  }

  function sincronizarCabecalhoBusca({ atualizarValores = true } = {}) {
    const isOriginActive = searchTargetField === 'origin';
    if (searchOriginBox) {
      searchOriginBox.classList.toggle('is-active-origin', isOriginActive);
      searchOriginBox.classList.remove('is-active-dest');
    }
    if (searchDestBox) {
      searchDestBox.classList.toggle('is-active-dest', !isOriginActive);
      searchDestBox.classList.remove('is-active-origin');
    }

    if (atualizarValores) {
      const valorOrigem = searchOriginLocal
        ? formatarNomeComAndar(searchOriginLocal)
        : originQueryText;
      if (searchOriginInput) {
        searchOriginInput.value = valorOrigem;
      }
      if (searchClearOrigin) {
        searchClearOrigin.hidden = valorOrigem.length === 0;
      }

      const valorDestino = searchDestLocal ? formatarNomeComAndar(searchDestLocal) : destQueryText;
      if (searchQueryInput) {
        searchQueryInput.value = valorDestino;
      }
      if (searchClearQuery) {
        searchClearQuery.hidden = valorDestino.length === 0;
      }
    } else {
      if (searchClearOrigin && searchOriginInput) {
        searchClearOrigin.hidden = searchOriginInput.value.length === 0;
      }
      if (searchClearQuery && searchQueryInput) {
        searchClearQuery.hidden = searchQueryInput.value.length === 0;
      }
    }
  }

  function obterPoolBusca(textoConsulta = obterTextoFiltroAtivo()) {
    const vistos = new Set();
    const pool = [...catalogoLocais].filter((item) => {
      if (configAtual.modoPCD && (item.tipo === 'escada' || item.acessivel_pcd === false)) {
        return false;
      }
      const chave = `${item.andar}-${item.id}`;
      if (vistos.has(chave)) {
        return false;
      }
      vistos.add(chave);
      return true;
    });

    const q = normalizarTexto(textoConsulta);
    if (q) {
      return pool.filter((item) => {
        const textoBusca =
          item.buscaNormalizada ||
          normalizarTexto(`${item.rotulo} ${item.nome} ${item.tipo} bloco ${item.bloco}`);
        return textoBusca.includes(q) || normalizarTexto(nomeAndarSeguro(item.andar)).includes(q);
      });
    }

    const recentes = recentesIds.map((id) => pool.find((item) => item.id === id)).filter(Boolean);
    const idsRecentes = new Set(recentes.map((r) => r.id));
    const demais = pool
      .filter((item) => !idsRecentes.has(item.id))
      .sort((a, b) => a.andar - b.andar || a.rotulo.localeCompare(b.rotulo));

    return [...recentes, ...demais].slice(0, 40);
  }

  function resolverCorrespondenciaDigitada(textoDigitado) {
    const q = normalizarTexto(textoDigitado);
    if (!q) {
      return null;
    }
    const candidatos = obterPoolBusca(textoDigitado);
    if (candidatos.length === 1) {
      return candidatos[0];
    }
    return (
      candidatos.find(
        (item) =>
          normalizarTexto(rotuloCurtoLocal(item)) === q ||
          normalizarTexto(formatarNomeComAndar(item)) === q ||
          normalizarTexto(item.id) === q
      ) || null
    );
  }

  function selecionarItemNaBusca(item) {
    const localFormatado =
      item.id === 'PAR-T-PORTARIA' ? { ...item, rotulo: 'Entrada Principal' } : item;

    autocompleteHighlightIdx = -1;

    if (searchTargetField === 'origin') {
      if (searchDestLocal && searchDestLocal.id === localFormatado.id) {
        searchDestLocal = null;
        destQueryText = '';
      }
      searchOriginLocal = localFormatado;
      originQueryText = '';
      onDefinirOrigem(localFormatado, { focar: false, abrirMapa: false });
      searchTargetField = 'dest';
      sincronizarCabecalhoBusca({ atualizarValores: true });
      renderizarListaBusca();
      if (!searchDestLocal) {
        searchQueryInput?.focus?.();
      }
    } else {
      if (searchOriginLocal && searchOriginLocal.id === localFormatado.id) {
        searchOriginLocal = null;
        originQueryText = '';
      }
      searchDestLocal = localFormatado;
      destQueryText = '';
      if (!searchOriginLocal) {
        searchTargetField = 'origin';
      }
      sincronizarCabecalhoBusca({ atualizarValores: true });
      renderizarListaBusca();
      if (!searchOriginLocal) {
        searchOriginInput?.focus?.();
      }
    }
  }

  function atualizarDestaqueTecladoBusca() {
    if (!searchResultsList) {
      return;
    }
    const botoes = searchResultsList.querySelectorAll('.search-result-btn');
    botoes.forEach((btn, idx) => {
      const ativo = idx === autocompleteHighlightIdx;
      btn.classList.toggle('is-highlighted', ativo);
      btn.setAttribute('aria-selected', String(ativo));
      if (ativo) {
        btn.scrollIntoView?.({ block: 'nearest' });
      }
    });
  }

  function renderizarListaBusca() {
    if (!searchResultsList) {
      return;
    }

    const consultaAtiva = obterTextoFiltroAtivo();
    const itens = obterPoolBusca(consultaAtiva);
    ultimosItensBusca = itens;
    if (autocompleteHighlightIdx >= itens.length) {
      autocompleteHighlightIdx = -1;
    }
    searchResultsList.replaceChildren();

    if (itens.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state-box';
      const titulo = document.createElement('strong');
      titulo.textContent = 'A busca não resultou em nada';
      const desc = document.createElement('span');
      desc.textContent = `Nenhum local encontrado para "${consultaAtiva}". Tente buscar por código, sigla ou bloco.`;
      empty.append(titulo, desc);
      searchResultsList.appendChild(empty);
      return;
    }

    itens.forEach((item, idx) => {
      const ehOrigem = searchOriginLocal && searchOriginLocal.id === item.id;
      const ehDest = searchDestLocal && searchDestLocal.id === item.id;
      const destacado = idx === autocompleteHighlightIdx;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', String(destacado));
      btn.className = `search-result-btn${ehDest ? ' is-dest' : ehOrigem ? ' is-origin' : ''}${destacado ? ' is-highlighted' : ''}`;

      const main = document.createElement('div');
      main.className = 'search-result-main';

      const title = document.createElement('span');
      title.className = 'search-result-title';
      title.textContent = rotuloCurtoLocal(item);

      const sub = document.createElement('div');
      sub.className = 'search-result-sub';

      const tipoSpan = document.createElement('span');
      tipoSpan.textContent = item.nome !== item.rotulo ? item.nome : item.tipo || 'Local';
      sub.appendChild(tipoSpan);

      if (ehOrigem) {
        const tag = document.createElement('span');
        tag.className = 'search-tag-origin';
        tag.textContent = '· Partida';
        sub.appendChild(tag);
      }
      if (ehDest) {
        const tag = document.createElement('span');
        tag.className = 'search-tag-dest';
        tag.textContent = '· Destino';
        sub.appendChild(tag);
      }

      main.append(title, sub);

      const badge = document.createElement('span');
      badge.className = 'search-result-badge';
      const blocoTexto = item.bloco ? ` · Bloco ${item.bloco}` : '';
      badge.textContent = `${nomeAndarSeguro(item.andar)}${blocoTexto}`;

      btn.append(main, badge);
      btn.addEventListener('click', () => selecionarItemNaBusca(item));
      searchResultsList.appendChild(btn);
    });
  }

  function abrirSearchSheet(focoCampo = 'dest', destinoInicial = null, origemInicial = null) {
    if (!searchSheet) {
      return;
    }
    const { origemAtual } = getEstado();
    searchOriginLocal = origemInicial || searchOriginLocal || origemAtual;
    originQueryText = '';
    destQueryText = '';
    autocompleteHighlightIdx = -1;

    if (destinoInicial) {
      if (searchOriginLocal && searchOriginLocal.id === destinoInicial.id) {
        searchOriginLocal = null;
      }
      searchDestLocal = destinoInicial;
    }

    searchTargetField = !searchOriginLocal ? 'origin' : focoCampo;

    sincronizarCabecalhoBusca({ atualizarValores: true });
    renderizarListaBusca();
    searchSheet.hidden = false;

    requestAnimationFrame(() => {
      if (searchTargetField === 'origin') {
        searchOriginInput?.focus?.();
      } else {
        searchQueryInput?.focus?.();
      }
      atualizarTodosScrollFades();
    });
  }

  function fecharSearchSheet() {
    if (searchSheet) {
      searchSheet.hidden = true;
    }
  }

  function iniciarRotaPelaBusca() {
    if (!searchOriginLocal && originQueryText) {
      const resolvidoOrigem = resolverCorrespondenciaDigitada(originQueryText);
      if (resolvidoOrigem) {
        searchOriginLocal =
          resolvidoOrigem.id === 'PAR-T-PORTARIA'
            ? { ...resolvidoOrigem, rotulo: 'Entrada Principal' }
            : resolvidoOrigem;
        originQueryText = '';
      }
    }

    if (!searchDestLocal && destQueryText) {
      const resolvidoDest = resolverCorrespondenciaDigitada(destQueryText);
      if (resolvidoDest) {
        searchDestLocal =
          resolvidoDest.id === 'PAR-T-PORTARIA'
            ? { ...resolvidoDest, rotulo: 'Entrada Principal' }
            : resolvidoDest;
        destQueryText = '';
      }
    }

    if (!searchOriginLocal && !searchDestLocal) {
      abrirAlertaCamposIncompletos(
        'Selecione o ponto de partida e o destino na lista antes de traçar a rota.'
      );
      return;
    }
    if (!searchOriginLocal) {
      abrirAlertaCamposIncompletos(
        'O ponto de partida está vazio. Selecione de onde você está saindo.'
      );
      return;
    }
    if (!searchDestLocal) {
      abrirAlertaCamposIncompletos('Selecione o destino desejado na lista antes de traçar a rota.');
      return;
    }
    if (searchOriginLocal.id === searchDestLocal.id) {
      abrirAlertaCamposIncompletos('Escolha um destino diferente do ponto de partida.');
      return;
    }

    registrarRecente(searchDestLocal.id);
    fecharSearchSheet();
    fecharBlockSheet();
    onDefinirOrigem(searchOriginLocal, { focar: false });
    onTracarRota(searchDestLocal);
  }

  // ==========================================================================
  // ESTADOS DE ROTA MULTI-ETAPAS & ERRO PCD NO MAPA
  // ==========================================================================
  function atualizarEstadoAndarUI(numeroAndar) {
    const { rotaAtiva } = getEstado();
    const emRota = Boolean(rotaAtiva);

    if (mapFloorControls) {
      mapFloorControls.hidden = emRota;
      mapFloorControls.querySelectorAll('.map-floor-btn').forEach((btn) => {
        const ativo = Number(btn.dataset.floor) === numeroAndar;
        btn.classList.toggle('active', ativo);
        btn.setAttribute('aria-pressed', String(ativo));
      });
    }

    if (mapRouteFloorBadge && mapRouteFloorText) {
      mapRouteFloorBadge.hidden = !emRota;
      mapRouteFloorText.textContent = `Andar: ${nomeAndarSeguro(numeroAndar)}`;
    }
  }

  function atualizarEtapaAtivaUI(rotaAtiva, etapaAtivaIdx = 0) {
    if (!rotaAtiva || !Array.isArray(rotaAtiva.etapas) || rotaAtiva.etapas.length === 0) {
      return;
    }

    const total = rotaAtiva.etapas.length;
    const idx = Math.max(0, Math.min(etapaAtivaIdx, total - 1));
    const etapa = rotaAtiva.etapas[idx];

    if (routeStepCounter) {
      routeStepCounter.textContent = `Etapa ${idx + 1} de ${total}`;
    }
    if (routeStepFloorPill) {
      routeStepFloorPill.textContent = etapa.nomeAndar;
    }
    if (routePcdPill) {
      routePcdPill.hidden = !rotaAtiva.modoPCD;
    }
    if (routeStepperDots) {
      routeStepperDots.replaceChildren();
      if (total > 1) {
        rotaAtiva.etapas.forEach((_, i) => {
          const dot = document.createElement('button');
          dot.type = 'button';
          dot.className = `stepper-dot${i === idx ? ' is-active' : i < idx ? ' is-done' : ''}`;
          dot.setAttribute('aria-label', `Ir para etapa ${i + 1}`);
          dot.addEventListener('click', () => {
            if (onSelecionarEtapa) {
              onSelecionarEtapa(i);
            }
          });
          routeStepperDots.appendChild(dot);
        });
      }
    }
    if (routeMetaSummary) {
      const tempoTxt = rotaAtiva.minutos === 0 ? '0 min' : `~${rotaAtiva.minutos} min`;
      routeMetaSummary.textContent = `${rotaAtiva.metros} m · ${tempoTxt}`;
    }
    if (routeStepTitle) {
      routeStepTitle.textContent = etapa.titulo;
    }
    if (routeStepInstruction) {
      routeStepInstruction.textContent = etapa.detalhe;
    }
    if (btnPrevStage) {
      btnPrevStage.disabled = idx === 0;
    }
    if (btnNextStage) {
      btnNextStage.replaceChildren();
      const textoLimpo = (etapa.textoBotaoProximo || 'Próximo passo').trim();
      const tipoIcone = etapa.iconeBotaoProximo || (etapa.ehFinal ? 'check' : 'arrow-right');
      const spanTexto = document.createElement('span');
      spanTexto.textContent = textoLimpo;

      if (tipoIcone === 'arrow-right') {
        btnNextStage.append(
          spanTexto,
          criarIconeSVG('arrow-right', { size: 16, strokeWidth: 2.5 })
        );
      } else {
        btnNextStage.append(criarIconeSVG(tipoIcone, { size: 16, strokeWidth: 2.4 }), spanTexto);
      }

      btnNextStage.classList.toggle('is-pcd', rotaAtiva.modoPCD && etapa.ehTransicaoVertical);
      btnNextStage.classList.toggle('is-finish', etapa.ehFinal);
    }

    atualizarEstadoAndarUI(etapa.andar);
  }

  function exibirRotaNaUI(rotaAtiva, etapaAtivaIdx = 0) {
    abrirVisaoMapa();

    searchOriginLocal = rotaAtiva.origem;
    searchDestLocal = rotaAtiva.destino;
    originQueryText = '';
    destQueryText = '';
    registrarRecente(rotaAtiva.destino.id);

    if (mapHintPill) {
      mapHintPill.hidden = true;
    }
    if (mapRouteTopPill && mapRouteTopLabel) {
      mapRouteTopLabel.replaceChildren();
      const origemSpan = document.createElement('span');
      origemSpan.className = 'truncate';
      origemSpan.textContent = rotuloCurtoLocal(rotaAtiva.origem);

      const destinoSpan = document.createElement('span');
      destinoSpan.className = 'truncate';
      destinoSpan.textContent = rotuloCurtoLocal(rotaAtiva.destino);

      mapRouteTopLabel.append(
        origemSpan,
        criarIconeSVG('arrow-right', { size: 13, strokeWidth: 2.4 }),
        destinoSpan
      );
      mapRouteTopPill.hidden = false;
    }

    if (mapPoiCard) {
      mapPoiCard.hidden = true;
    }
    if (mapErrorCard) {
      mapErrorCard.hidden = true;
    }
    if (mapBottomDock) {
      mapBottomDock.hidden = false;
    }
    if (mapRouteCard) {
      mapRouteCard.hidden = false;
    }

    atualizarEtapaAtivaUI(rotaAtiva, etapaAtivaIdx);
  }

  function exibirErroRotaNaUI(erroRota) {
    abrirVisaoMapa();

    if (mapRouteCard) {
      mapRouteCard.hidden = true;
    }
    if (mapBottomDock) {
      mapBottomDock.hidden = false;
    }
    if (mapErrorCard) {
      mapErrorCard.hidden = false;
    }

    const ehPCD = erroRota?.codigoErro === 'SEM_ROTA_PCD';
    if (routeErrorTitle) {
      routeErrorTitle.replaceChildren();
      const textoSpan = document.createElement('span');
      textoSpan.textContent = ehPCD
        ? 'Rota acessível indisponível'
        : 'Não foi possível traçar a rota';
      routeErrorTitle.append(
        criarIconeSVG(ehPCD ? 'pcd' : 'alert', { size: 17, strokeWidth: 2.2 }),
        textoSpan
      );
    }
    if (routeErrorDesc) {
      routeErrorDesc.textContent =
        erroRota?.mensagemErro ||
        'Não foi encontrada uma rota acessível livre de escadas até este destino.';
    }

    if (routeErrorActions) {
      routeErrorActions.replaceChildren();

      if (ehPCD && onIrParaCoordenacao) {
        const btnCoord = document.createElement('button');
        btnCoord.type = 'button';
        btnCoord.className = 'btn-cta-full';
        btnCoord.textContent = 'Ir até a Coordenação';
        btnCoord.addEventListener('click', () => {
          onIrParaCoordenacao();
        });
        routeErrorActions.appendChild(btnCoord);
      }

      const btnCancel = document.createElement('button');
      btnCancel.type = 'button';
      btnCancel.className = 'btn-outline-full';
      btnCancel.textContent = 'Cancelar';
      btnCancel.addEventListener('click', () => {
        onLimparRota();
      });
      routeErrorActions.appendChild(btnCancel);
    }
  }

  function resetarRotaUI() {
    searchDestLocal = null;
    destQueryText = '';
    poiFocadoNoMapa = null;
    if (mapPoiCard) {
      mapPoiCard.hidden = true;
    }
    if (mapRouteCard) {
      mapRouteCard.hidden = true;
    }
    if (mapErrorCard) {
      mapErrorCard.hidden = true;
    }
    if (mapBottomDock) {
      mapBottomDock.hidden = true;
    }
    if (mapRouteTopPill) {
      mapRouteTopPill.hidden = true;
    }
    if (mapHintPill) {
      mapHintPill.hidden = false;
      mapHintPill.textContent = '1º toque: Origem · 2º toque: Destino';
    }
  }

  // ==========================================================================
  // MODAL DE TROCA DE ROTA EM ANDAMENTO
  // ==========================================================================
  function exibirModalTrocaRota(localClicado, onConfirmar) {
    if (!changeRouteModal || !changeRouteDesc) {
      return;
    }
    pendingChangeAction = onConfirmar;
    changeRouteDesc.textContent = `Deseja substituir a rota atual e seguir para "${localClicado.rotulo}"?`;
    changeRouteModal.hidden = false;
  }

  function fecharModalTrocaRota() {
    pendingChangeAction = null;
    if (changeRouteModal) {
      changeRouteModal.hidden = true;
    }
  }

  // ==========================================================================
  // MODAL DE FEEDBACK PÓS-ROTA (1ª CONCLUSÃO; SE CANCELAR, 3ª E NUNCA MAIS)
  // ==========================================================================
  function renderizarFeedbackConteudo() {
    const cfg = FEEDBACK_CONFIG[feedbackStarLevel] || FEEDBACK_CONFIG[5];

    if (feedbackStarsRow) {
      feedbackStarsRow.replaceChildren();
      [1, 2, 3, 4, 5].forEach((n) => {
        const ativa = n <= feedbackStarLevel;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `feedback-star-btn${ativa ? ' is-active' : ''}`;
        btn.setAttribute('aria-label', `${n} estrelas`);
        btn.appendChild(criarIconeSVG('star', { size: 20, strokeWidth: 2, filled: ativa }));
        btn.addEventListener('click', () => {
          feedbackStarLevel = n;
          feedbackSelectedTags = new Set();
          renderizarFeedbackConteudo();
        });
        feedbackStarsRow.appendChild(btn);
      });
    }

    if (feedbackBalloonTitle) {
      feedbackBalloonTitle.textContent = cfg.title;
    }
    if (feedbackBalloonSub) {
      feedbackBalloonSub.textContent = cfg.sub;
    }

    if (feedbackTagsContainer) {
      feedbackTagsContainer.replaceChildren();
      cfg.tags.forEach((tag) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `feedback-tag-btn${feedbackSelectedTags.has(tag) ? ' is-selected' : ''}`;
        btn.textContent = tag;
        btn.addEventListener('click', () => {
          if (feedbackSelectedTags.has(tag)) {
            feedbackSelectedTags.delete(tag);
          } else {
            feedbackSelectedTags.add(tag);
          }
          renderizarFeedbackConteudo();
        });
        feedbackTagsContainer.appendChild(btn);
      });
    }
  }

  function abrirFeedbackModal(destinoFinalizado = null) {
    if (!feedbackModal) {
      return;
    }
    const { campusAtual } = getEstado();
    feedbackStarLevel = 5;
    feedbackSelectedTags = new Set();
    if (feedbackComment) {
      feedbackComment.value = '';
    }
    if (feedbackDestSubtitle) {
      feedbackDestSubtitle.textContent = destinoFinalizado
        ? `${destinoFinalizado.rotulo} · ${nomeAndarSeguro(destinoFinalizado.andar)}`
        : `${campusAtual.nome} · Avaliação geral do tour`;
    }
    renderizarFeedbackConteudo();
    feedbackModal.hidden = false;
  }

  function fecharFeedbackModal() {
    if (feedbackModal) {
      feedbackModal.hidden = true;
    }
  }

  function notificarRotaFinalizada(destinoFinalizado) {
    fecharVisaoMapa();
    feedbackState.completedRoutes += 1;

    const deveAbrirAuto =
      !feedbackState.submitted &&
      ((feedbackState.completedRoutes === 1 && feedbackState.autoShown < 1) ||
        (feedbackState.completedRoutes === 3 && feedbackState.autoShown < 2));

    if (deveAbrirAuto) {
      feedbackState.autoShown += 1;
      salvarStorageSeguro(STORAGE_FEEDBACK_KEY, feedbackState);
      abrirFeedbackModal(destinoFinalizado);
    } else {
      salvarStorageSeguro(STORAGE_FEEDBACK_KEY, feedbackState);
      showToast('Rota finalizada com sucesso!');
    }
  }

  // ==========================================================================
  // EVENTOS GERAIS & AUTOCOMPLETE DE / PARA
  // ==========================================================================
  function tratarTecladoAutocomplete(e) {
    if (e.key === 'ArrowDown') {
      if (ultimosItensBusca.length === 0) {
        return;
      }
      e.preventDefault();
      autocompleteHighlightIdx = (autocompleteHighlightIdx + 1) % ultimosItensBusca.length;
      atualizarDestaqueTecladoBusca();
    } else if (e.key === 'ArrowUp') {
      if (ultimosItensBusca.length === 0) {
        return;
      }
      e.preventDefault();
      autocompleteHighlightIdx =
        autocompleteHighlightIdx <= 0 ? ultimosItensBusca.length - 1 : autocompleteHighlightIdx - 1;
      atualizarDestaqueTecladoBusca();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (autocompleteHighlightIdx >= 0 && autocompleteHighlightIdx < ultimosItensBusca.length) {
        selecionarItemNaBusca(ultimosItensBusca[autocompleteHighlightIdx]);
        return;
      }
      const consultaAtiva = obterTextoFiltroAtivo().trim();
      if (consultaAtiva && ultimosItensBusca.length > 0) {
        selecionarItemNaBusca(ultimosItensBusca[0]);
        return;
      }
      if (searchOriginLocal && searchDestLocal) {
        iniciarRotaPelaBusca();
      }
    }
  }

  btnOpenCampusModal?.addEventListener('click', abrirCampusModal);
  btnCloseCampus?.addEventListener('click', fecharCampusModal);
  campusModal?.addEventListener('click', (e) => {
    if (e.target === campusModal) {
      fecharCampusModal();
    }
  });

  btnOpenSettings?.addEventListener('click', () => {
    if (settingsModal) {
      settingsModal.hidden = false;
    }
  });
  btnCloseSettings?.addEventListener('click', () => {
    if (settingsModal) {
      settingsModal.hidden = true;
    }
  });
  settingsModal?.addEventListener('click', (e) => {
    if (e.target === settingsModal) {
      settingsModal.hidden = true;
    }
  });

  btnOpenSearch?.addEventListener('click', () => abrirSearchSheet('dest'));
  btnCloseSearch?.addEventListener('click', fecharSearchSheet);

  searchOriginBox?.addEventListener('click', (e) => {
    if (e.target !== searchClearOrigin && !searchClearOrigin?.contains(e.target)) {
      searchOriginInput?.focus?.();
    }
  });
  searchDestBox?.addEventListener('click', (e) => {
    if (e.target !== searchClearQuery && !searchClearQuery?.contains(e.target)) {
      searchQueryInput?.focus?.();
    }
  });

  searchOriginInput?.addEventListener('focus', () => {
    searchTargetField = 'origin';
    autocompleteHighlightIdx = -1;
    sincronizarCabecalhoBusca({ atualizarValores: false });
    renderizarListaBusca();
    if (searchOriginLocal) {
      searchOriginInput.select?.();
    }
  });

  searchOriginInput?.addEventListener('input', (e) => {
    searchTargetField = 'origin';
    originQueryText = e.target.value || '';
    searchOriginLocal = null;
    autocompleteHighlightIdx = -1;
    sincronizarCabecalhoBusca({ atualizarValores: false });
    renderizarListaBusca();
  });

  searchOriginInput?.addEventListener('keydown', tratarTecladoAutocomplete);

  searchClearOrigin?.addEventListener('click', () => {
    searchTargetField = 'origin';
    searchOriginLocal = null;
    originQueryText = '';
    autocompleteHighlightIdx = -1;
    if (searchOriginInput) {
      searchOriginInput.value = '';
      searchOriginInput.focus?.();
    }
    searchClearOrigin.hidden = true;
    sincronizarCabecalhoBusca({ atualizarValores: false });
    renderizarListaBusca();
  });

  searchQueryInput?.addEventListener('focus', () => {
    searchTargetField = 'dest';
    autocompleteHighlightIdx = -1;
    sincronizarCabecalhoBusca({ atualizarValores: false });
    renderizarListaBusca();
    if (searchDestLocal) {
      searchQueryInput.select?.();
    }
  });

  searchQueryInput?.addEventListener('input', (e) => {
    searchTargetField = 'dest';
    destQueryText = e.target.value || '';
    searchDestLocal = null;
    autocompleteHighlightIdx = -1;
    sincronizarCabecalhoBusca({ atualizarValores: false });
    renderizarListaBusca();
  });

  searchQueryInput?.addEventListener('keydown', tratarTecladoAutocomplete);

  searchClearQuery?.addEventListener('click', () => {
    searchTargetField = 'dest';
    searchDestLocal = null;
    destQueryText = '';
    autocompleteHighlightIdx = -1;
    if (searchQueryInput) {
      searchQueryInput.value = '';
      searchQueryInput.focus?.();
    }
    searchClearQuery.hidden = true;
    sincronizarCabecalhoBusca({ atualizarValores: false });
    renderizarListaBusca();
  });

  searchStartRouteBtn?.addEventListener('click', iniciarRotaPelaBusca);

  homeQrBtn?.addEventListener('click', abrirQrModal);
  searchQrBtn?.addEventListener('click', abrirQrModal);
  btnCloseQr?.addEventListener('click', fecharQrModal);
  qrModal?.addEventListener('click', (e) => {
    if (e.target === qrModal) {
      fecharQrModal();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && qrModal && !qrModal.hidden) {
      fecharQrModal();
    }
  });

  originSelect?.addEventListener('change', () => {
    const { campusAtual, destinoSelecionado } = getEstado();
    const val = originSelect.value;
    if (val === 'ENTRADA' || val === 'PAR-T-PORTARIA') {
      const portaria = catalogoLocais.find((c) => c.id === 'PAR-T-PORTARIA');
      const entrada = {
        id: portaria ? portaria.id : 'PAR-T-PORTARIA',
        slugQrcode: portaria?.slugQrcode || 'portaria_principal',
        rotulo: 'Entrada Principal',
        nome: portaria?.nome || 'Entrada Principal (Catracas)',
        andar: 0,
        coord: portaria ? portaria.coord : campusAtual.coordEntrada,
      };
      searchOriginLocal = entrada;
      originQueryText = '';
      onDefinirOrigem(entrada, { focar: false });
    } else {
      const encontrado =
        catalogoLocais.find((c) => c.id === val) || origensQROcultas.find((c) => c.id === val);
      if (encontrado) {
        searchOriginLocal = encontrado;
        originQueryText = '';
        onDefinirOrigem(encontrado, { focar: false });
      }
    }
    sincronizarCabecalhoBusca({ atualizarValores: true });
    if (destinoSelecionado) {
      onTracarRota(destinoSelecionado);
    }
  });

  btnOpenMapExplore?.addEventListener('click', () => {
    if (onAbrirMapaExploracao) {
      onAbrirMapaExploracao();
    }
  });

  btnCloseBlockSheet?.addEventListener('click', fecharBlockSheet);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && blockSheetBackdrop && !blockSheetBackdrop.hidden) {
      fecharBlockSheet();
    }
  });

  // Eventos Mapa Sob Demanda
  btnMapBack?.addEventListener('click', () => {
    const { rotaAtiva } = getEstado();
    if (rotaAtiva && cancelRouteModal) {
      cancelRouteModal.hidden = false;
      return;
    }
    fecharVisaoMapa();
  });

  mapHintPill?.addEventListener('click', () => abrirSearchSheet('dest'));
  mapRouteTopPill?.addEventListener('click', () => {
    const { origemAtual, destinoSelecionado } = getEstado();
    abrirSearchSheet('dest', destinoSelecionado, origemAtual);
  });

  btnPrevStage?.addEventListener('click', () => {
    if (onEtapaAnterior) {
      onEtapaAnterior();
    }
  });

  btnNextStage?.addEventListener('click', () => {
    if (onProximaEtapa) {
      onProximaEtapa();
    }
  });

  btnKeepRoute?.addEventListener('click', () => {
    if (cancelRouteModal) {
      cancelRouteModal.hidden = true;
    }
  });
  cancelRouteModal?.addEventListener('click', (e) => {
    if (e.target === cancelRouteModal) {
      cancelRouteModal.hidden = true;
    }
  });
  btnConfirmCancelRoute?.addEventListener('click', () => {
    if (cancelRouteModal) {
      cancelRouteModal.hidden = true;
    }
    onLimparRota();
    fecharVisaoMapa();
  });

  btnCancelChangeRoute?.addEventListener('click', fecharModalTrocaRota);
  changeRouteModal?.addEventListener('click', (e) => {
    if (e.target === changeRouteModal) {
      fecharModalTrocaRota();
    }
  });
  btnConfirmChangeRoute?.addEventListener('click', () => {
    const acao = pendingChangeAction;
    fecharModalTrocaRota();
    if (acao) {
      acao();
    }
  });

  btnCloseMissingAlert?.addEventListener('click', () => {
    clearTimeout(missingAlertTimer);
    if (missingRouteModal) {
      missingRouteModal.hidden = true;
    }
  });

  // Eventos Configurações & PCD
  function handleAlteracaoPCD(ativo) {
    sincronizarPCD(ativo, true);
    const { destinoSelecionado, rotaAtiva } = getEstado();
    if (rotaAtiva && destinoSelecionado) {
      onTracarRota(destinoSelecionado);
    }
  }

  pcdCheckbox?.addEventListener('change', () => handleAlteracaoPCD(pcdCheckbox.checked));
  modalPcdCheckbox?.addEventListener('change', () => handleAlteracaoPCD(modalPcdCheckbox.checked));
  searchPcdIconBtn?.addEventListener('click', () => handleAlteracaoPCD(!configAtual.modoPCD));

  modalDarkCheckbox?.addEventListener('change', () => {
    configAtual.theme = modalDarkCheckbox.checked ? 'dark' : 'light';
    salvarConfiguracoes();
    aplicarConfiguracoesNaTela();
  });

  modalMotionCheckbox?.addEventListener('change', () => {
    configAtual.reduceMotion = modalMotionCheckbox.checked;
    salvarConfiguracoes();
    aplicarConfiguracoesNaTela();
  });

  document.querySelectorAll('[data-font-choice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      configAtual.fontScale = btn.dataset.fontChoice;
      salvarConfiguracoes();
      aplicarConfiguracoesNaTela();
    });
  });

  document.querySelectorAll('[data-contrast-choice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      configAtual.contrast = btn.dataset.contrastChoice;
      salvarConfiguracoes();
      aplicarConfiguracoesNaTela();
    });
  });

  btnRestoreSettings?.addEventListener('click', () => {
    configAtual = { ...CONFIG_PADRAO };
    salvarConfiguracoes();
    aplicarConfiguracoesNaTela();
    const { destinoSelecionado, rotaAtiva } = getEstado();
    if (rotaAtiva && destinoSelecionado) {
      onTracarRota(destinoSelecionado);
    }
  });

  // Eventos Feedback
  homeFeedbackBtn?.addEventListener('click', () => abrirFeedbackModal(null));
  btnCancelFeedback?.addEventListener('click', fecharFeedbackModal);
  feedbackModal?.addEventListener('click', (e) => {
    if (e.target === feedbackModal) {
      fecharFeedbackModal();
    }
  });
  btnSubmitFeedback?.addEventListener('click', () => {
    feedbackState.submitted = true;
    salvarStorageSeguro(STORAGE_FEEDBACK_KEY, feedbackState);
    fecharFeedbackModal();
    showToast(`Avaliação de ${feedbackStarLevel} estrelas registrada! Obrigado.`);
  });

  btnClosePoiCard?.addEventListener('click', fecharPoiNoMapa);
  btnPoiSetOrigin?.addEventListener('click', () => {
    if (!poiFocadoNoMapa) {
      return;
    }
    const alvo = poiFocadoNoMapa;
    fecharPoiNoMapa();
    onDefinirOrigem(alvo, { focar: true, aguardarDestino: true });
    atualizarDicaMapa(`De: ${rotuloCurtoLocal(alvo)} · Toque no destino`);
    showToast(`Origem definida: ${rotuloCurtoLocal(alvo)}`);
  });
  btnPoiGoHere?.addEventListener('click', () => {
    if (!poiFocadoNoMapa) {
      return;
    }
    const alvo = poiFocadoNoMapa;
    fecharPoiNoMapa();
    abrirSearchSheet('origin', alvo);
  });

  homeScrollArea?.addEventListener('scroll', atualizarTodosScrollFades, { passive: true });
  blockSheetList?.addEventListener('scroll', atualizarTodosScrollFades, { passive: true });
  searchResultsList?.addEventListener('scroll', atualizarTodosScrollFades, { passive: true });
  window.addEventListener('resize', atualizarTodosScrollFades);
  requestAnimationFrame(atualizarTodosScrollFades);

  return {
    configurarCampusNaUI,
    atualizarSelectOrigem,
    atualizarEstadoAndarUI,
    atualizarEtapaAtivaUI,
    exibirRotaNaUI,
    exibirErroRotaNaUI,
    exibirPoiNoMapa,
    fecharPoiNoMapa,
    resetarRotaUI,
    abrirVisaoMapa,
    fecharVisaoMapa,
    atualizarDicaMapa,
    exibirModalTrocaRota,
    notificarRotaFinalizada,
    showToast,
    setSelectOrigem: (origemOuId) => {
      sincronizarSelectOrigem(origemOuId);
      if (typeof origemOuId === 'object' && origemOuId) {
        searchOriginLocal = origemOuId;
        originQueryText = '';
      }
    },
    setModoPCD: (ativo) => {
      sincronizarPCD(ativo, true);
    },
    isModoPCD: () => Boolean(configAtual.modoPCD),
    isAnimacaoReduzida: () => Boolean(configAtual.reduceMotion),
  };
}

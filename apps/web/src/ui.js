import { NOMES_ANDARES, normalizarTexto } from './constants.js';

const STORAGE_SETTINGS_KEY = 'tour-virtual-settings-v1';

const CONFIG_PADRAO = {
  theme: 'light',
  reduceMotion: false,
  fontScale: 'default',
  contrast: 'normal',
};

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

function criarElemento(tag, { className, text, attrs } = {}) {
  const el = document.createElement(tag);
  if (className) {
    el.className = className;
  }
  if (text !== undefined && text !== null) {
    el.textContent = String(text);
  }
  if (attrs) {
    Object.entries(attrs).forEach(([chave, valor]) => {
      if (valor !== undefined && valor !== null) {
        el.setAttribute(chave, String(valor));
      }
    });
  }
  return el;
}

export function criarControladorUI({
  catalogoLocais,
  getEstado,
  onTrocarCampus,
  onDefinirOrigem,
  onSelecionarAndar,
  onTracarRota,
  onLimparDestino,
  onLimparRota,
  onFocarCoordenada,
  onAlterarTema,
  onAbrirMapaMobile,
  onFecharMapaMobile,
  onSelecionarBloco,
}) {
  const campusSelect = document.getElementById('campus-select');
  const originSelect = document.getElementById('origin-select');
  const originCardBox = document.getElementById('origin-card-box');
  const floorGrid = document.getElementById('floor-grid');
  const floorGridMap = document.getElementById('floor-grid-map');
  const mobileFloorGrid = document.getElementById('mobile-floor-grid');
  const mobileBlocksGrid = document.getElementById('mobile-blocks-grid');
  const mobileBlocksCount = document.getElementById('mobile-blocks-count');
  const pcdCheckbox = document.getElementById('pcd-checkbox');
  const modalPcdCheckbox = document.getElementById('modal-pcd-checkbox');
  const modalDarkCheckbox = document.getElementById('modal-dark-checkbox');
  const modalMotionCheckbox = document.getElementById('modal-motion-checkbox');
  const modalDarkDesc = document.getElementById('modal-dark-desc');
  const modalMotionDesc = document.getElementById('modal-motion-desc');
  const fontScaleLabel = document.getElementById('font-scale-label');
  const contrastLabel = document.getElementById('contrast-label');
  const settingsModal = document.getElementById('settings-modal');

  const routePillBar = document.getElementById('route-pill-bar');
  const routePillOrigem = document.getElementById('route-pill-origem');
  const routePillDestino = document.getElementById('route-pill-destino');
  const btnEditRoute = document.getElementById('btn-edit-route');
  const btnBackHome = document.getElementById('btn-back-home');

  const routeStatus = document.getElementById('route-status');
  const routeDesc = document.getElementById('route-desc');
  const routeMetrics = document.getElementById('route-metrics');
  const metricDistance = document.getElementById('metric-distance');
  const metricTime = document.getElementById('metric-time');
  const metricFloor = document.getElementById('metric-floor');
  const routeStepsList = document.getElementById('route-steps');

  const routeStepper = document.getElementById('route-stepper');
  const stepperCounter = document.getElementById('stepper-counter');
  const stepperDots = document.getElementById('stepper-dots');
  const stepperBadge = document.getElementById('stepper-badge');
  const stepperTitle = document.getElementById('stepper-title');
  const stepperDetail = document.getElementById('stepper-detail');
  const btnStepPrev = document.getElementById('btn-step-prev');
  const btnStepNext = document.getElementById('btn-step-next');

  const btnClearRoute = document.getElementById('btn-clear-route');
  const btnSwitchRouteFloor = document.getElementById('btn-switch-route-floor');
  const searchInput = document.getElementById('search-input');
  const searchResults = document.getElementById('search-results');
  const btnClearSearch = document.getElementById('btn-clear-search');
  const mapWatermark = document.querySelector('.map-watermark span');

  let configAtual = carregarConfiguracoes();
  let passosAtivos = [];
  let indicePassoAtual = 0;

  function carregarConfiguracoes() {
    try {
      const salvo = JSON.parse(localStorage.getItem(STORAGE_SETTINGS_KEY) || '{}');
      return { ...CONFIG_PADRAO, ...salvo };
    } catch {
      return { ...CONFIG_PADRAO };
    }
  }

  function salvarConfiguracoes() {
    localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(configAtual));
  }

  function aplicarConfiguracoesNaTela() {
    const root = document.documentElement;
    const escuro = configAtual.theme === 'dark';

    root.setAttribute('data-theme', escuro ? 'dark' : 'light');
    root.setAttribute('data-font-scale', configAtual.fontScale);
    root.setAttribute('data-contrast', configAtual.contrast);
    root.setAttribute('data-reduce-motion', configAtual.reduceMotion ? 'true' : 'false');

    if (modalDarkCheckbox) {
      modalDarkCheckbox.checked = escuro;
    }
    if (modalDarkDesc) {
      modalDarkDesc.textContent = escuro ? 'Modo escuro ativado' : 'Modo claro padrão';
    }
    if (modalMotionCheckbox) {
      modalMotionCheckbox.checked = configAtual.reduceMotion;
    }
    if (modalMotionDesc) {
      modalMotionDesc.textContent = configAtual.reduceMotion
        ? 'Animações e rolagem suave desativadas'
        : 'Desativar efeitos visuais';
    }
    if (fontScaleLabel) {
      fontScaleLabel.textContent = LABELS_FONTE[configAtual.fontScale] || 'Padrão';
    }
    if (contrastLabel) {
      contrastLabel.textContent = LABELS_CONTRASTE[configAtual.contrast] || 'Normal';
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

  function sincronizarPCD(ativo) {
    if (pcdCheckbox) {
      pcdCheckbox.checked = ativo;
    }
    if (modalPcdCheckbox) {
      modalPcdCheckbox.checked = ativo;
    }
  }

  aplicarConfiguracoesNaTela();

  function preencherBotoesAndar(container, andares) {
    if (!container) {
      return;
    }
    container.replaceChildren();
    andares.forEach((andar, idx) => {
      const btn = criarElemento('button', {
        className: `btn-floor ${idx === 0 ? 'active' : ''}`,
        text: andar.label,
        attrs: { type: 'button', 'data-floor': andar.id },
      });
      btn.addEventListener('click', () => {
        const { rotaAtiva } = getEstado();
        onSelecionarAndar(Number(andar.id), Boolean(rotaAtiva));
      });
      container.appendChild(btn);
    });
  }

  function configurarCampusNaUI(campus) {
    if (campusSelect) {
      campusSelect.value = campus.id;
    }
    if (mapWatermark) {
      mapWatermark.textContent = campus.watermark;
    }

    preencherBotoesAndar(floorGrid, campus.andares);
    preencherBotoesAndar(floorGridMap, campus.andares);
    preencherBotoesAndar(mobileFloorGrid, campus.andares);

    if (mobileBlocksGrid) {
      const blocos = campus.blocos || [];
      if (mobileBlocksCount) {
        mobileBlocksCount.textContent =
          blocos.length > 0 ? `Mapa e ${blocos.length} blocos` : 'Explorar planta';
      }

      mobileBlocksGrid.replaceChildren();
      blocos.forEach((bloco, idx) => {
        const card = criarElemento('button', {
          className: 'block-card',
          attrs: { type: 'button', 'data-bloco-idx': idx },
        });
        const top = criarElemento('div', { className: 'block-card-top' });
        top.append(
          criarElemento('span', { className: 'block-card-title', text: bloco.nome }),
          criarElemento('span', { className: 'block-card-badge', text: bloco.badge })
        );
        const desc = criarElemento('span', {
          className: 'block-card-desc',
          text: bloco.descricao,
        });
        card.append(top, desc);
        card.addEventListener('click', () => {
          if (onSelecionarBloco) {
            onSelecionarBloco(bloco);
          }
        });
        mobileBlocksGrid.appendChild(card);
      });
    }
  }

  function atualizarSelectOrigem() {
    const vistos = new Set(['ENTRADA']);
    const ordenados = [...catalogoLocais]
      .filter((item) => {
        const chave = `${item.andar}-${item.rotulo}`;
        if (vistos.has(chave)) {
          return false;
        }
        vistos.add(chave);
        return true;
      })
      .sort((a, b) => a.andar - b.andar || a.rotulo.localeCompare(b.rotulo));

    originSelect.replaceChildren();
    originSelect.appendChild(
      criarElemento('option', {
        text: '📍 Entrada Principal (Catracas — Térreo)',
        attrs: { value: 'ENTRADA' },
      })
    );

    ordenados.forEach((item) => {
      const nomeAndar = NOMES_ANDARES[item.andar] || `${item.andar}º Andar`;
      originSelect.appendChild(
        criarElemento('option', {
          text: `${item.rotulo} (${nomeAndar})`,
          attrs: { value: item.id },
        })
      );
    });

    originSelect.value = 'ENTRADA';
  }

  function atualizarEstadoAndarUI(numeroAndar) {
    const { rotaAtiva } = getEstado();

    document.querySelectorAll('.btn-floor').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.floor) === numeroAndar);
    });

    if (rotaAtiva && rotaAtiva.origem.andar !== rotaAtiva.destino.andar) {
      btnSwitchRouteFloor.hidden = false;
      if (numeroAndar === rotaAtiva.origem.andar) {
        btnSwitchRouteFloor.textContent = `Ver chegada no ${NOMES_ANDARES[rotaAtiva.destino.andar]} →`;
      } else {
        btnSwitchRouteFloor.textContent = `← Ver saída no ${NOMES_ANDARES[rotaAtiva.origem.andar]}`;
      }
    } else {
      btnSwitchRouteFloor.hidden = true;
    }
  }

  function atualizarPilulaRota(origem, destino) {
    if (!routePillBar) {
      return;
    }
    if (!origem || !destino) {
      routePillBar.hidden = true;
      return;
    }
    if (routePillOrigem) {
      routePillOrigem.textContent = origem.rotulo;
    }
    if (routePillDestino) {
      routePillDestino.textContent = destino.rotulo;
    }
    routePillBar.hidden = false;
  }

  function irParaEtapa(indice, sincronizarMapa = true) {
    if (!passosAtivos.length || !routeStepper) {
      return;
    }

    indicePassoAtual = Math.max(0, Math.min(indice, passosAtivos.length - 1));
    const passo = passosAtivos[indicePassoAtual];

    if (stepperCounter) {
      stepperCounter.textContent = `Etapa ${indicePassoAtual + 1} de ${passosAtivos.length}`;
    }
    if (stepperBadge) {
      stepperBadge.textContent = String(indicePassoAtual + 1);
    }
    if (stepperTitle) {
      stepperTitle.textContent = passo.titulo;
    }
    if (stepperDetail) {
      stepperDetail.textContent = passo.detalhe;
    }

    if (stepperDots) {
      stepperDots.replaceChildren();
      passosAtivos.forEach((_, idx) => {
        const dot = criarElemento('button', {
          className: `stepper-dot ${idx === indicePassoAtual ? 'active' : ''}`,
          attrs: {
            type: 'button',
            'aria-label': `Ir para etapa ${idx + 1}`,
          },
        });
        dot.addEventListener('click', () => irParaEtapa(idx, true));
        stepperDots.appendChild(dot);
      });
    }

    if (btnStepPrev) {
      btnStepPrev.disabled = indicePassoAtual === 0;
    }
    if (btnStepNext) {
      const ultima = indicePassoAtual === passosAtivos.length - 1;
      btnStepNext.textContent = ultima ? '✔ Chegou' : 'Próximo →';
      btnStepNext.disabled = ultima;
    }

    if (sincronizarMapa) {
      if (onAbrirMapaMobile) {
        onAbrirMapaMobile();
      }
      if (typeof passo.andar === 'number') {
        onSelecionarAndar(passo.andar, false);
      }
      if (passo.coord) {
        onFocarCoordenada(passo.coord, 20.4);
      }
    }
  }

  function renderizarPassosRota(passos) {
    passosAtivos = Array.isArray(passos) ? passos : [];
    indicePassoAtual = 0;

    if (routeStepsList) {
      routeStepsList.replaceChildren();
      routeStepsList.hidden = true;
    }

    if (!routeStepper || passosAtivos.length === 0) {
      if (routeStepper) {
        routeStepper.hidden = true;
      }
      return;
    }

    routeStepper.hidden = false;
    irParaEtapa(0, false);
  }

  if (btnStepPrev) {
    btnStepPrev.addEventListener('click', () => {
      irParaEtapa(indicePassoAtual - 1, true);
    });
  }

  if (btnStepNext) {
    btnStepNext.addEventListener('click', () => {
      irParaEtapa(indicePassoAtual + 1, true);
    });
  }

  function exibirErroRota(mensagemErro) {
    const { origemAtual, destinoSelecionado } = getEstado();
    atualizarPilulaRota(origemAtual, destinoSelecionado);
    passosAtivos = [];

    if (routeMetrics) {
      routeMetrics.hidden = true;
    }
    if (routeStepper) {
      routeStepper.hidden = true;
    }
    if (routeStepsList) {
      routeStepsList.replaceChildren();
      routeStepsList.hidden = true;
    }
    if (btnClearRoute) {
      btnClearRoute.hidden = false;
    }
    if (routeStatus) {
      routeStatus.textContent = '⚠ Rota indisponível';
    }
    if (routeDesc) {
      routeDesc.textContent = mensagemErro || 'Não foi possível traçar a rota.';
    }
    if (onAbrirMapaMobile) {
      onAbrirMapaMobile();
    }
  }

  function exibirRotaNaUI(rotaAtiva) {
    if (!rotaAtiva || rotaAtiva.sucesso === false) {
      exibirErroRota(rotaAtiva?.erro);
      return;
    }

    const { origem, destino, modoPCD, metros, minutos, etapas, passos } = rotaAtiva;
    const etapasExibicao = Array.isArray(etapas) && etapas.length > 0 ? etapas : passos || [];

    atualizarPilulaRota(origem, destino);

    routeStatus.textContent = modoPCD ? '♿ Rota Acessível PCD' : 'Rota Traçada';
    routeDesc.textContent = `Passe os cards abaixo para acompanhar cada trecho até ${destino.nome}.`;

    metricDistance.textContent = `${metros} m`;
    metricTime.textContent = `~${minutos} min`;
    metricFloor.textContent =
      origem.andar === destino.andar
        ? NOMES_ANDARES[destino.andar]
        : `${NOMES_ANDARES[origem.andar]} → ${NOMES_ANDARES[destino.andar]}`;

    routeMetrics.hidden = false;
    btnClearRoute.hidden = false;
    renderizarPassosRota(etapasExibicao);

    if (onAbrirMapaMobile) {
      onAbrirMapaMobile();
    }
  }

  function resetarRotaUI(mensagemPersonalizada) {
    searchInput.value = '';
    btnClearSearch.hidden = true;
    routeMetrics.hidden = true;
    passosAtivos = [];
    if (routePillBar) {
      routePillBar.hidden = true;
    }
    if (routeStepper) {
      routeStepper.hidden = true;
    }
    if (routeStepsList) {
      routeStepsList.replaceChildren();
      routeStepsList.hidden = true;
    }
    btnClearRoute.hidden = true;
    btnSwitchRouteFloor.hidden = true;
    routeStatus.textContent = mensagemPersonalizada ? 'Aguardando planta' : 'Pronto para navegar';
    routeDesc.textContent =
      mensagemPersonalizada || 'Selecione um destino ou clique em um local no mapa.';
  }

  function renderizarSugestoes(termo) {
    const q = normalizarTexto(termo);
    btnClearSearch.hidden = q.length === 0;

    if (!q) {
      searchResults.hidden = true;
      searchResults.replaceChildren();
      return;
    }

    const vistos = new Set();
    const filtrados = catalogoLocais
      .filter((item) => item.buscaNormalizada.includes(q))
      .filter((item) => {
        const chave = `${item.andar}-${item.rotulo}`;
        if (vistos.has(chave)) {
          return false;
        }
        vistos.add(chave);
        return true;
      })
      .slice(0, 8);

    searchResults.replaceChildren();

    if (filtrados.length === 0) {
      const vazio = criarElemento('li', { className: 'search-item' });
      vazio.appendChild(criarElemento('span', { text: 'Nenhum local encontrado' }));
      searchResults.appendChild(vazio);
      searchResults.hidden = false;
      return;
    }

    filtrados.forEach((item, idx) => {
      const li = criarElemento('li', {
        className: 'search-item',
        attrs: { 'data-idx': idx },
      });
      li.append(
        criarElemento('span', { text: item.rotulo }),
        criarElemento('span', {
          className: 'search-item-badge',
          text: NOMES_ANDARES[item.andar] || `${item.andar}º Andar`,
        })
      );
      li.addEventListener('click', () => {
        searchInput.value = item.rotulo;
        searchResults.hidden = true;
        onTracarRota(item);
      });
      searchResults.appendChild(li);
    });

    searchResults.hidden = false;
  }

  // Eventos Gerais e Navegação Home <-> Mapa
  if (campusSelect) {
    campusSelect.addEventListener('change', () => {
      onTrocarCampus(campusSelect.value);
    });
  }

  const btnToggleOriginDrawer = document.getElementById('btn-toggle-origin-drawer');
  if (btnToggleOriginDrawer && originCardBox) {
    btnToggleOriginDrawer.addEventListener('click', () => {
      originCardBox.classList.remove('is-collapsed');
      originSelect.focus();
    });
  }

  const btnMobileOpenMap = document.getElementById('btn-mobile-open-map');
  if (btnMobileOpenMap && onAbrirMapaMobile) {
    btnMobileOpenMap.addEventListener('click', onAbrirMapaMobile);
    btnMobileOpenMap.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onAbrirMapaMobile();
      }
    });
  }

  const btnMobileBackHub = document.getElementById('btn-mobile-back-hub');
  if (btnMobileBackHub && onFecharMapaMobile) {
    btnMobileBackHub.addEventListener('click', onFecharMapaMobile);
  }

  if (btnBackHome && onFecharMapaMobile) {
    btnBackHome.addEventListener('click', onFecharMapaMobile);
  }

  if (btnEditRoute && onFecharMapaMobile) {
    btnEditRoute.addEventListener('click', () => {
      onFecharMapaMobile();
      searchInput.focus();
    });
  }

  // Modal de Configurações
  function abrirModalConfig() {
    if (settingsModal) {
      settingsModal.hidden = false;
    }
  }

  function fecharModalConfig() {
    if (settingsModal) {
      settingsModal.hidden = true;
    }
  }

  const btnOpenSettings = document.getElementById('btn-open-settings');
  if (btnOpenSettings) {
    btnOpenSettings.addEventListener('click', abrirModalConfig);
  }

  const btnCloseSettings = document.getElementById('btn-close-settings');
  if (btnCloseSettings) {
    btnCloseSettings.addEventListener('click', fecharModalConfig);
  }

  if (settingsModal) {
    settingsModal.addEventListener('click', (e) => {
      if (e.target === settingsModal) {
        fecharModalConfig();
      }
    });
  }

  if (modalDarkCheckbox) {
    modalDarkCheckbox.addEventListener('change', () => {
      configAtual.theme = modalDarkCheckbox.checked ? 'dark' : 'light';
      salvarConfiguracoes();
      aplicarConfiguracoesNaTela();
    });
  }

  if (modalMotionCheckbox) {
    modalMotionCheckbox.addEventListener('change', () => {
      configAtual.reduceMotion = modalMotionCheckbox.checked;
      salvarConfiguracoes();
      aplicarConfiguracoesNaTela();
    });
  }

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

  const btnRestoreSettings = document.getElementById('btn-restore-settings');
  if (btnRestoreSettings) {
    btnRestoreSettings.addEventListener('click', () => {
      configAtual = { ...CONFIG_PADRAO };
      sincronizarPCD(false);
      salvarConfiguracoes();
      aplicarConfiguracoesNaTela();
      const { destinoSelecionado } = getEstado();
      if (destinoSelecionado) {
        onTracarRota(destinoSelecionado);
      }
    });
  }

  function handleAlteracaoPCD(ativo) {
    sincronizarPCD(ativo);
    const { destinoSelecionado } = getEstado();
    if (destinoSelecionado) {
      onTracarRota(destinoSelecionado);
    }
  }

  pcdCheckbox.addEventListener('change', () => handleAlteracaoPCD(pcdCheckbox.checked));
  if (modalPcdCheckbox) {
    modalPcdCheckbox.addEventListener('change', () => handleAlteracaoPCD(modalPcdCheckbox.checked));
  }

  btnSwitchRouteFloor.addEventListener('click', () => {
    const { rotaAtiva, andarAtual } = getEstado();
    if (!rotaAtiva) {
      return;
    }
    const proximo =
      andarAtual === rotaAtiva.origem.andar ? rotaAtiva.destino.andar : rotaAtiva.origem.andar;
    onSelecionarAndar(proximo, true);
  });

  originSelect.addEventListener('change', () => {
    const { campusAtual } = getEstado();
    const val = originSelect.value;
    if (val === 'ENTRADA') {
      onDefinirOrigem({
        id: 'ENTRADA',
        rotulo: 'Entrada Principal (Catracas)',
        nome: 'Entrada Principal (Catracas)',
        andar: 0,
        coord: campusAtual.coordEntrada,
      });
    } else {
      const encontrado = catalogoLocais.find((c) => c.id === val);
      if (encontrado) {
        onDefinirOrigem(encontrado);
      }
    }

    const { destinoSelecionado } = getEstado();
    if (destinoSelecionado) {
      onTracarRota(destinoSelecionado);
    }
  });

  const btnCopyQr = document.getElementById('btn-copy-qr');
  if (btnCopyQr) {
    btnCopyQr.addEventListener('click', async () => {
      const { campusAtual, origemAtual } = getEstado();
      const url = new URL(window.location.href);
      url.searchParams.set('campus', campusAtual.id);
      url.searchParams.set('origem', origemAtual.id === 'ENTRADA' ? 'ENTRADA' : origemAtual.id);
      try {
        await navigator.clipboard.writeText(url.toString());
        const original = btnCopyQr.textContent;
        btnCopyQr.textContent = '✔ Copiado!';
        setTimeout(() => {
          btnCopyQr.textContent = original;
        }, 1800);
      } catch {
        window.history.replaceState({}, '', url);
      }
    });
  }

  function buscarMelhorLocalPorTexto(texto) {
    const q = normalizarTexto(texto);
    if (!q) {
      return null;
    }

    const priorizarSala = (lista) =>
      lista.find((c) => c.camada === 'rotulos_salas') || lista[0] || null;

    const exatoId = catalogoLocais.filter((c) => normalizarTexto(c.id) === q);
    if (exatoId.length > 0) {
      return priorizarSala(exatoId);
    }

    const exatoRotulo = catalogoLocais.filter((c) => normalizarTexto(c.rotulo) === q);
    if (exatoRotulo.length > 0) {
      return priorizarSala(exatoRotulo);
    }

    const comecaCom = catalogoLocais.filter((c) => normalizarTexto(c.rotulo).startsWith(q));
    if (comecaCom.length > 0) {
      return priorizarSala(comecaCom);
    }

    const contem = catalogoLocais.filter((c) => c.buscaNormalizada.includes(q));
    return priorizarSala(contem);
  }

  function executarTracadoPorUI() {
    const { destinoSelecionado } = getEstado();
    const texto = searchInput.value.trim();

    if (
      destinoSelecionado &&
      (!texto || normalizarTexto(texto) === normalizarTexto(destinoSelecionado.rotulo))
    ) {
      searchResults.hidden = true;
      onTracarRota(destinoSelecionado);
      return;
    }

    if (texto) {
      const encontrado = buscarMelhorLocalPorTexto(texto);
      if (encontrado) {
        searchInput.value = encontrado.rotulo;
        btnClearSearch.hidden = false;
        searchResults.hidden = true;
        onTracarRota(encontrado);
        return;
      }

      routeStatus.textContent = 'Destino não encontrado';
      routeDesc.textContent = `Nenhum local encontrado para "${texto}". Selecione um item da lista de busca.`;
      renderizarSugestoes(texto);
      searchInput.focus();
      return;
    }

    routeStatus.textContent = 'Selecione um destino';
    routeDesc.textContent = 'Digite uma sala, bloco ou serviço na busca acima para traçar a rota.';
    searchInput.focus();
  }

  searchInput.addEventListener('input', (e) => {
    const { destinoSelecionado } = getEstado();
    if (
      destinoSelecionado &&
      normalizarTexto(e.target.value) !== normalizarTexto(destinoSelecionado.rotulo) &&
      onLimparDestino
    ) {
      onLimparDestino();
    }
    renderizarSugestoes(e.target.value);
  });
  searchInput.addEventListener('focus', (e) => {
    if (e.target.value.trim()) {
      renderizarSugestoes(e.target.value);
    }
  });
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      executarTracadoPorUI();
    }
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.relative-box')) {
      searchResults.hidden = true;
    }
  });

  btnClearSearch.addEventListener('click', () => {
    searchInput.value = '';
    searchResults.hidden = true;
    btnClearSearch.hidden = true;
    if (onLimparDestino) {
      onLimparDestino();
    }
  });

  document.querySelectorAll('.btn-quick').forEach((btn) => {
    btn.addEventListener('click', () => {
      const { origemAtual } = getEstado();
      const alvo = normalizarTexto(btn.dataset.target);
      const modoPCD = pcdCheckbox.checked;
      const candidatos = catalogoLocais.filter((item) => item.buscaNormalizada.includes(alvo));
      const salasCandidatas = candidatos.filter((item) => item.camada === 'rotulos_salas');
      const pool = salasCandidatas.length > 0 ? salasCandidatas : candidatos;

      const escolhido =
        (modoPCD &&
          pool.find((c) => c.andar === origemAtual.andar && c.buscaNormalizada.includes('pcd'))) ||
        (modoPCD && pool.find((c) => c.buscaNormalizada.includes('pcd'))) ||
        pool.find((c) => c.andar === origemAtual.andar) ||
        pool.find((c) => c.andar === 0) ||
        pool[0];

      if (escolhido) {
        searchInput.value = escolhido.rotulo;
        btnClearSearch.hidden = false;
        searchResults.hidden = true;
        onTracarRota(escolhido);
      }
    });
  });

  document.getElementById('btn-trace-route').addEventListener('click', executarTracadoPorUI);

  btnClearRoute.addEventListener('click', onLimparRota);

  return {
    configurarCampusNaUI,
    atualizarSelectOrigem,
    atualizarEstadoAndarUI,
    exibirErroRota,
    exibirRotaNaUI,
    resetarRotaUI,
    setTextoBusca: (texto) => {
      searchInput.value = texto;
      btnClearSearch.hidden = !String(texto || '').trim();
    },
    setSelectOrigem: (id) => {
      originSelect.value = id;
    },
    setModoPCD: (ativo) => {
      sincronizarPCD(ativo);
    },
    isModoPCD: () => pcdCheckbox.checked,
    isAnimacaoReduzida: () => configAtual.reduceMotion,
  };
}

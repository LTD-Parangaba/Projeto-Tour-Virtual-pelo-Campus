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

  const routeStatus = document.getElementById('route-status');
  const routeDesc = document.getElementById('route-desc');
  const routeMetrics = document.getElementById('route-metrics');
  const metricDistance = document.getElementById('metric-distance');
  const metricTime = document.getElementById('metric-time');
  const metricFloor = document.getElementById('metric-floor');
  const routeStepsList = document.getElementById('route-steps');
  const btnClearRoute = document.getElementById('btn-clear-route');
  const btnSwitchRouteFloor = document.getElementById('btn-switch-route-floor');
  const searchInput = document.getElementById('search-input');
  const searchResults = document.getElementById('search-results');
  const btnClearSearch = document.getElementById('btn-clear-search');
  const mapWatermark = document.querySelector('.map-watermark span');

  let configAtual = carregarConfiguracoes();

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

  function configurarCampusNaUI(campus) {
    if (campusSelect) {
      campusSelect.value = campus.id;
    }
    if (mapWatermark) {
      mapWatermark.textContent = campus.watermark;
    }

    const botoesHTML = campus.andares
      .map(
        (andar, idx) =>
          `<button type="button" class="btn-floor ${idx === 0 ? 'active' : ''}" data-floor="${andar.id}">${andar.label}</button>`
      )
      .join('');

    floorGrid.innerHTML = botoesHTML;
    if (mobileFloorGrid) {
      mobileFloorGrid.innerHTML = botoesHTML;
    }

    document.querySelectorAll('.btn-floor').forEach((btn) => {
      btn.addEventListener('click', () => {
        const { rotaAtiva } = getEstado();
        onSelecionarAndar(Number(btn.dataset.floor), Boolean(rotaAtiva));
      });
    });

    if (mobileBlocksGrid) {
      const blocos = campus.blocos || [];
      if (mobileBlocksCount) {
        mobileBlocksCount.textContent =
          blocos.length > 0 ? `Mapa e ${blocos.length} blocos` : 'Explorar planta';
      }

      mobileBlocksGrid.innerHTML = blocos
        .map(
          (bloco, idx) => `
          <button type="button" class="block-card" data-bloco-idx="${idx}">
            <div class="block-card-top">
              <span class="block-card-title">${bloco.nome}</span>
              <span class="block-card-badge">${bloco.badge}</span>
            </div>
            <span class="block-card-desc">${bloco.descricao}</span>
          </button>
        `
        )
        .join('');

      mobileBlocksGrid.querySelectorAll('.block-card').forEach((card) => {
        card.addEventListener('click', () => {
          const bloco = blocos[Number(card.dataset.blocoIdx)];
          if (bloco && onSelecionarBloco) {
            onSelecionarBloco(bloco);
          }
        });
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

    originSelect.innerHTML =
      `<option value="ENTRADA">📍 Entrada Principal (Catracas — Térreo)</option>` +
      ordenados
        .map(
          (item) =>
            `<option value="${item.id}">${item.rotulo} (${NOMES_ANDARES[item.andar] || `${item.andar}º Andar`})</option>`
        )
        .join('');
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

  function renderizarPassosRota(passos) {
    if (!routeStepsList) {
      return;
    }

    routeStepsList.innerHTML = passos
      .map(
        (passo, idx) => `
        <li class="route-step-item" data-step-idx="${idx}">
          <span class="step-badge">${idx + 1}</span>
          <div class="step-content">
            <span class="step-title">${passo.titulo}</span>
            <span class="step-detail">${passo.detalhe}</span>
          </div>
        </li>
      `
      )
      .join('');

    routeStepsList.hidden = false;

    routeStepsList.querySelectorAll('.route-step-item').forEach((el) => {
      el.addEventListener('click', () => {
        const passo = passos[Number(el.dataset.stepIdx)];
        if (!passo) {
          return;
        }
        if (onAbrirMapaMobile) {
          onAbrirMapaMobile();
        }
        onSelecionarAndar(passo.andar, false);
        onFocarCoordenada(passo.coord, 20.5);
      });
    });
  }

  function exibirRotaNaUI(rotaAtiva) {
    const { origem, destino, transicao, direcao, modoPCD, metros, minutos, passos } = rotaAtiva;

    routeStatus.textContent = modoPCD ? '♿ Rota Acessível PCD' : 'Rota Traçada';
    routeDesc.textContent = transicao
      ? `De ${origem.rotulo} → ${direcao} via ${transicao.rotulo} até ${destino.nome}.`
      : `De ${origem.rotulo} até ${destino.nome}.`;

    metricDistance.textContent = `${metros} m`;
    metricTime.textContent = `~${minutos} min`;
    metricFloor.textContent =
      origem.andar === destino.andar
        ? NOMES_ANDARES[destino.andar]
        : `${NOMES_ANDARES[origem.andar]} → ${NOMES_ANDARES[destino.andar]}`;

    routeMetrics.hidden = false;
    btnClearRoute.hidden = false;
    renderizarPassosRota(passos);

    if (onAbrirMapaMobile) {
      onAbrirMapaMobile();
    }
  }

  function resetarRotaUI(mensagemPersonalizada) {
    searchInput.value = '';
    btnClearSearch.hidden = true;
    routeMetrics.hidden = true;
    if (routeStepsList) {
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
      searchResults.innerHTML = '';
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

    if (filtrados.length === 0) {
      searchResults.innerHTML = `<li class="search-item"><span>Nenhum local encontrado</span></li>`;
      searchResults.hidden = false;
      return;
    }

    searchResults.innerHTML = filtrados
      .map(
        (item, idx) => `
        <li class="search-item" data-idx="${idx}">
          <span>${item.rotulo}</span>
          <span class="search-item-badge">${NOMES_ANDARES[item.andar]}</span>
        </li>
      `
      )
      .join('');

    searchResults.hidden = false;

    searchResults.querySelectorAll('.search-item[data-idx]').forEach((el) => {
      el.addEventListener('click', () => {
        const escolhido = filtrados[Number(el.dataset.idx)];
        searchInput.value = escolhido.rotulo;
        searchResults.hidden = true;
        onTracarRota(escolhido);
      });
    });
  }

  // Eventos Gerais e Mobile Hub
  if (campusSelect) {
    campusSelect.addEventListener('change', () => {
      onTrocarCampus(campusSelect.value);
    });
  }

  const btnToggleOriginDrawer = document.getElementById('btn-toggle-origin-drawer');
  if (btnToggleOriginDrawer && originCardBox) {
    btnToggleOriginDrawer.addEventListener('click', () => {
      originCardBox.classList.toggle('is-open');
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
      if (onFecharMapaMobile && window.innerWidth <= 768) {
        onFecharMapaMobile();
      }
      searchInput.focus();
      return;
    }

    routeStatus.textContent = 'Selecione um destino';
    routeDesc.textContent = 'Digite uma sala, bloco ou serviço na busca acima para traçar a rota.';
    if (onFecharMapaMobile && window.innerWidth <= 768) {
      onFecharMapaMobile();
    }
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

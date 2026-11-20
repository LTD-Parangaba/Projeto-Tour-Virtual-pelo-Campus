import { NOMES_ANDARES, normalizarTexto } from './constants.js';

export function criarControladorUI({
  catalogoLocais,
  getEstado,
  onTrocarCampus,
  onDefinirOrigem,
  onSelecionarAndar,
  onTracarRota,
  onLimparRota,
  onFocarCoordenada,
}) {
  const campusSelect = document.getElementById('campus-select');
  const originSelect = document.getElementById('origin-select');
  const floorGrid = document.getElementById('floor-grid');
  const pcdCheckbox = document.getElementById('pcd-checkbox');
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

  function configurarCampusNaUI(campus) {
    if (campusSelect) {
      campusSelect.value = campus.id;
    }
    if (mapWatermark) {
      mapWatermark.textContent = campus.watermark;
    }

    // Cria os botões de andar conforme a configuração da unidade
    floorGrid.innerHTML = campus.andares
      .map(
        (andar, idx) =>
          `<button type="button" class="btn-floor ${idx === 0 ? 'active' : ''}" data-floor="${andar.id}">${andar.label}</button>`
      )
      .join('');

    floorGrid.querySelectorAll('.btn-floor').forEach((btn) => {
      btn.addEventListener('click', () => {
        const { rotaAtiva } = getEstado();
        onSelecionarAndar(Number(btn.dataset.floor), Boolean(rotaAtiva));
      });
    });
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

    floorGrid.querySelectorAll('.btn-floor').forEach((btn) => {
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

  if (campusSelect) {
    campusSelect.addEventListener('change', () => {
      onTrocarCampus(campusSelect.value);
    });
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

  searchInput.addEventListener('input', (e) => renderizarSugestoes(e.target.value));
  searchInput.addEventListener('focus', (e) => {
    if (e.target.value.trim()) {
      renderizarSugestoes(e.target.value);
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
  });

  document.querySelectorAll('.btn-quick').forEach((btn) => {
    btn.addEventListener('click', () => {
      const { origemAtual } = getEstado();
      const alvo = normalizarTexto(btn.dataset.target);
      const modoPCD = pcdCheckbox.checked;
      const candidatos = catalogoLocais.filter((item) => item.buscaNormalizada.includes(alvo));

      const escolhido =
        (modoPCD &&
          candidatos.find(
            (c) => c.andar === origemAtual.andar && c.buscaNormalizada.includes('pcd')
          )) ||
        (modoPCD && candidatos.find((c) => c.buscaNormalizada.includes('pcd'))) ||
        candidatos.find((c) => c.andar === origemAtual.andar) ||
        candidatos.find((c) => c.andar === 0) ||
        candidatos[0];

      if (escolhido) {
        searchInput.value = escolhido.rotulo;
        onTracarRota(escolhido);
      }
    });
  });

  document.getElementById('btn-trace-route').addEventListener('click', () => {
    const { destinoSelecionado } = getEstado();
    if (destinoSelecionado) {
      onTracarRota(destinoSelecionado);
    } else if (searchInput.value.trim()) {
      const q = normalizarTexto(searchInput.value);
      const encontrado = catalogoLocais.find((c) => c.buscaNormalizada.includes(q));
      if (encontrado) {
        onTracarRota(encontrado);
      }
    } else {
      searchInput.focus();
    }
  });

  pcdCheckbox.addEventListener('change', () => {
    const { destinoSelecionado } = getEstado();
    if (destinoSelecionado) {
      onTracarRota(destinoSelecionado);
    }
  });

  btnClearRoute.addEventListener('click', onLimparRota);

  return {
    configurarCampusNaUI,
    atualizarSelectOrigem,
    atualizarEstadoAndarUI,
    exibirRotaNaUI,
    resetarRotaUI,
    setTextoBusca: (texto) => {
      searchInput.value = texto;
    },
    setSelectOrigem: (id) => {
      originSelect.value = id;
    },
    setModoPCD: (ativo) => {
      pcdCheckbox.checked = ativo;
    },
    isModoPCD: () => pcdCheckbox.checked,
  };
}

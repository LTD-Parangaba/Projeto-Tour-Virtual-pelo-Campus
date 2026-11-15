import './style.css';
import 'ol/ol.css';
import Map from 'ol/Map';
import View from 'ol/View';
import Feature from 'ol/Feature';
import Point from 'ol/geom/Point';
import LineString from 'ol/geom/LineString';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import GeoJSON from 'ol/format/GeoJSON';
import { fromLonLat } from 'ol/proj';
import { getCenter } from 'ol/extent';
import { getLength } from 'ol/sphere';
import { Style, Fill, Stroke, Text, Circle as CircleStyle } from 'ol/style';

// Coordenadas oficiais (MAPEAMENTO_POSICOES_E_COORDENADAS_V3)
const COORD_ENTRADA = fromLonLat([-38.574503, -3.766506]); // PAR-T-ENTRADA
const COORD_PATIO = fromLonLat([-38.574916, -3.766781]); // PAR-T-PATIO

// Transições verticais reais do campus e quais andares cada uma conecta
const TRANSICOES_VERTICAIS = [
  {
    id: 'ELEVADOR-CENTRAL',
    rotulo: 'Elevador Central',
    coord: fromLonLat([-38.574815, -3.766976]),
    andares: [0, 1, 2],
    acessivelPCD: true,
  },
  {
    id: 'ESCADA-CENTRAL',
    rotulo: 'Escada Central',
    coord: fromLonLat([-38.574802, -3.766982]),
    andares: [0, 1, 2],
    acessivelPCD: false,
  },
  {
    id: 'ELEVADOR-SECRETARIA',
    rotulo: 'Elevador (Secretaria / Ala Esquerda)',
    coord: fromLonLat([-38.574582, -3.766701]),
    andares: [0, 1],
    acessivelPCD: true,
  },
  {
    id: 'ESCADA-SECRETARIA',
    rotulo: 'Escada Secretaria',
    coord: fromLonLat([-38.574573, -3.766737]),
    andares: [0, 1],
    acessivelPCD: false,
  },
  {
    id: 'ELEVADOR-BLOCO-H',
    rotulo: 'Elevador Bloco H',
    coord: fromLonLat([-38.574877, -3.767255]),
    andares: [1, 2],
    acessivelPCD: true,
  },
];

// Rotação (~125°) para manter a Entrada Principal na parte inferior
const ROTACAO_ENTRADA_BAIXO = 2.18;
let entradaEmbaixoAtiva = true;

const formatoGeoJSON = new GeoJSON({
  dataProjection: 'EPSG:4326',
  featureProjection: 'EPSG:3857',
});

// Marcadores na paleta Branco & Verde
const coresPorTipo = {
  laboratorio: '#059669',
  sala: '#10B981',
  banheiro: '#0D9488',
  elevador: '#0F766E',
  escada: '#D97706',
  acesso: '#059669',
  servico: '#047857',
  convivencia: '#16A34A',
  biblioteca: '#065F46',
};

const nomesAndares = {
  0: 'Térreo',
  1: '1º Andar',
  2: '2º Andar',
};

let andarAtual = 0;
let origemAtual = {
  id: 'ENTRADA',
  rotulo: 'Entrada Principal (Catracas)',
  nome: 'Entrada Principal (Catracas)',
  andar: 0,
  coord: COORD_ENTRADA,
};
let destinoSelecionado = null;
let rotaAtiva = null;

const catalogoLocais = [];
const segmentosCorredorPorAndar = { 0: [], 1: [], 2: [] };

function normalizarTexto(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function formatarNomeSala(texto, zoomMuitoProximo) {
  const limpo = texto
    .replace(/\s*\((Térreo|1º\s*Andar|2º\s*Andar|QR)\)/gi, '')
    .replace(/\s*->\s*/g, ' → ')
    .trim();

  const partes = limpo.split(/\s*[—-]\s*/);

  if (!zoomMuitoProximo && partes.length > 1) {
    return partes[0].trim();
  }

  if (partes.length > 1) {
    const codigo = partes[0].trim();
    const descricao = partes.slice(1).join(' - ').trim();
    const descCurta = descricao.length > 26 ? descricao.slice(0, 24) + '…' : descricao;
    return `${codigo}\n${descCurta}`;
  }

  return limpo.length > 26 ? limpo.slice(0, 24) + '…' : limpo;
}

// Estilo claro (60% Branco nas estruturas, 30% Verde suave nos corredores, 10% Verde vivo nos pontos)
function estiloPlanta(feature, resolution) {
  const geomType = feature.getGeometry()?.getType();
  const tipo = (feature.get('Tipo') || feature.get('tipo') || '').toLowerCase();
  const rotuloBruto =
    feature.get('Rótulo') ||
    feature.get('rotulo') ||
    feature.get('Nome') ||
    feature.get('nome') ||
    '';

  const texto = String(rotuloBruto).trim();

  // Polígonos em Branco Puro com contorno Verde suave
  if (geomType === 'Polygon' || geomType === 'MultiPolygon') {
    return new Style({
      fill: new Fill({
        color: 'rgba(255, 255, 255, 0.94)',
      }),
      stroke: new Stroke({
        color: '#86EFAC',
        width: 1.5,
      }),
    });
  }

  // Corredores tracejados discretos
  if (geomType === 'LineString' || geomType === 'MultiLineString') {
    return new Style({
      stroke: new Stroke({
        color: 'rgba(5, 150, 105, 0.25)',
        width: 1.2,
        lineDash: [4, 4],
      }),
    });
  }

  const ehDuplicadoOuRuido =
    tipo === 'acesso' ||
    tipo === 'corredor' ||
    /^(acesso|corredor|bloco\s+[a-z]|praça principal|área de mesas|campus estácio|torre central|estacionamento)/i.test(
      texto
    );

  if (ehDuplicadoOuRuido) {
    return null;
  }

  const corDestaque = coresPorTipo[tipo] || '#10B981';
  const mostrarTexto = resolution < 0.17 && texto.length > 0;
  const zoomMuitoProximo = resolution < 0.09;

  return new Style({
    image: new CircleStyle({
      radius: 4.5,
      fill: new Fill({ color: corDestaque }),
      stroke: new Stroke({ color: '#FFFFFF', width: 1.5 }),
    }),
    text: mostrarTexto
      ? new Text({
          text: formatarNomeSala(texto, zoomMuitoProximo),
          font: '600 11px system-ui, sans-serif',
          fill: new Fill({ color: '#0F172A' }),
          backgroundFill: new Fill({ color: 'rgba(255, 255, 255, 0.94)' }),
          backgroundStroke: new Stroke({ color: '#BBF7D0', width: 1 }),
          padding: [2, 6, 2, 6],
          offsetY: -14,
        })
      : undefined,
  });
}

// Badges dos blocos principais em Branco com borda Verde Esmeralda
function estiloRotulosBlocos(feature) {
  const textoBloco =
    feature.get('Rótulo') ||
    feature.get('rotulo') ||
    feature.get('Nome') ||
    feature.get('nome') ||
    feature.get('bloco') ||
    '';

  return new Style({
    text: new Text({
      text: String(textoBloco).toUpperCase(),
      font: '800 11px system-ui, sans-serif',
      fill: new Fill({ color: '#065F46' }),
      backgroundFill: new Fill({ color: 'rgba(255, 255, 255, 0.96)' }),
      backgroundStroke: new Stroke({ color: '#059669', width: 1.4 }),
      padding: [3, 8, 3, 8],
    }),
  });
}

const sourcesAndares = {
  0: new VectorSource({ url: '/geojson/andar_0_terreo.geojson', format: formatoGeoJSON }),
  1: new VectorSource({ url: '/geojson/andar_1_primeiro.geojson', format: formatoGeoJSON }),
  2: new VectorSource({ url: '/geojson/andar_2_segundo.geojson', format: formatoGeoJSON }),
};

const camadasAndares = {
  0: new VectorLayer({
    source: sourcesAndares[0],
    style: estiloPlanta,
    visible: true,
    declutter: true,
  }),
  1: new VectorLayer({
    source: sourcesAndares[1],
    style: estiloPlanta,
    visible: false,
    declutter: true,
  }),
  2: new VectorLayer({
    source: sourcesAndares[2],
    style: estiloPlanta,
    visible: false,
    declutter: true,
  }),
};

const camadaRotulosBlocos = new VectorLayer({
  source: new VectorSource({
    url: '/geojson/09_rotulos_blocos.geojson',
    format: formatoGeoJSON,
  }),
  style: estiloRotulosBlocos,
  zIndex: 10,
  declutter: true,
});

// Marcador "Você está aqui" (Origem atual)
const featureUsuario = new Feature({
  geometry: new Point(COORD_ENTRADA),
});

const camadaUsuario = new VectorLayer({
  source: new VectorSource({ features: [featureUsuario] }),
  zIndex: 25,
  style: new Style({
    image: new CircleStyle({
      radius: 8,
      fill: new Fill({ color: '#EA580C' }),
      stroke: new Stroke({ color: '#FFFFFF', width: 2.5 }),
    }),
    text: new Text({
      text: '📍 VOCÊ ESTÁ AQUI',
      font: '800 11px system-ui, sans-serif',
      fill: new Fill({ color: '#FFFFFF' }),
      backgroundFill: new Fill({ color: '#EA580C' }),
      backgroundStroke: new Stroke({ color: '#FFFFFF', width: 1.5 }),
      padding: [3, 8, 3, 8],
      offsetY: -18,
    }),
  }),
});

// Camada de Rota (Verde Esmeralda vibrante)
const sourceRota = new VectorSource();
const camadaRota = new VectorLayer({
  source: sourceRota,
  zIndex: 20,
  style: (feature) => {
    const tipoMarcador = feature.get('marcadorTipo');

    if (tipoMarcador === 'destino') {
      return new Style({
        image: new CircleStyle({
          radius: 8,
          fill: new Fill({ color: '#059669' }),
          stroke: new Stroke({ color: '#FFFFFF', width: 2.5 }),
        }),
        text: new Text({
          text: `🎯 ${feature.get('label')}`,
          font: '800 11px system-ui, sans-serif',
          fill: new Fill({ color: '#FFFFFF' }),
          backgroundFill: new Fill({ color: '#059669' }),
          backgroundStroke: new Stroke({ color: '#FFFFFF', width: 1.5 }),
          padding: [3, 8, 3, 8],
          offsetY: -18,
        }),
      });
    }

    if (tipoMarcador === 'transicao') {
      return new Style({
        image: new CircleStyle({
          radius: 7,
          fill: new Fill({ color: '#0D9488' }),
          stroke: new Stroke({ color: '#FFFFFF', width: 2 }),
        }),
        text: new Text({
          text: `↕ ${feature.get('label')}`,
          font: '800 10px system-ui, sans-serif',
          fill: new Fill({ color: '#064E3B' }),
          backgroundFill: new Fill({ color: '#CCFBF1' }),
          backgroundStroke: new Stroke({ color: '#0D9488', width: 1.2 }),
          padding: [3, 7, 3, 7],
          offsetY: -16,
        }),
      });
    }

    return [
      new Style({
        stroke: new Stroke({
          color: 'rgba(16, 185, 129, 0.28)',
          width: 9,
        }),
      }),
      new Style({
        stroke: new Stroke({
          color: '#059669',
          width: 4,
          lineDash: [10, 7],
        }),
      }),
    ];
  },
});

const map = new Map({
  target: 'map',
  layers: [
    camadasAndares[0],
    camadasAndares[1],
    camadasAndares[2],
    camadaRotulosBlocos,
    camadaRota,
    camadaUsuario,
  ],
  view: new View({
    center: COORD_PATIO,
    zoom: 19.2,
    rotation: ROTACAO_ENTRADA_BAIXO,
  }),
});

// Preenche o seletor de Origem com todas as salas carregadas
const originSelect = document.getElementById('origin-select');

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
        (item) => `<option value="${item.id}">${item.rotulo} (${nomesAndares[item.andar]})</option>`
      )
      .join('');
}

// Indexa geometrias e locais ao carregar cada GeoJSON
Object.entries(sourcesAndares).forEach(([andarStr, source]) => {
  const andar = Number(andarStr);
  source.on('featuresloadend', () => {
    source.getFeatures().forEach((feat) => {
      const geom = feat.getGeometry();
      if (!geom) {
        return;
      }
      const gType = geom.getType();

      if (gType === 'LineString') {
        segmentosCorredorPorAndar[andar].push(geom.getCoordinates());
      } else if (gType === 'MultiLineString') {
        geom.getLineStrings().forEach((ls) => {
          segmentosCorredorPorAndar[andar].push(ls.getCoordinates());
        });
      }

      const rotulo = feat.get('Rótulo') || feat.get('rotulo') || '';
      const nome = feat.get('Nome') || feat.get('nome') || rotulo;
      const tipo = (feat.get('Tipo') || feat.get('tipo') || '').toLowerCase();

      if (!nome || /^corredor/i.test(nome)) {
        return;
      }

      const coord = gType === 'Point' ? geom.getCoordinates() : getCenter(geom.getExtent());

      catalogoLocais.push({
        id: feat.get('ID') || feat.get('id') || `${andar}-${nome}`,
        rotulo: String(rotulo || nome).trim(),
        nome: String(nome).trim(),
        tipo,
        andar,
        coord,
        buscaNormalizada: normalizarTexto(`${rotulo} ${nome} ${tipo}`),
      });
    });

    atualizarSelectOrigem();

    if (andar === 0) {
      const extensao = source.getExtent();
      if (extensao && !extensao.includes(Infinity)) {
        map.getView().fit(extensao, { padding: [45, 45, 45, 45], maxZoom: 20.5 });
      }
    }
  });
});

// Desenha apenas o trecho da rota pertencente ao andar que o usuário está vendo
function renderizarRotaNoAndar(andar) {
  sourceRota.clear();
  if (!rotaAtiva) {
    return;
  }

  const { origem, destino, transicao, trechosPorAndar, direcao } = rotaAtiva;
  const coordsTrecho = trechosPorAndar[andar];

  if (coordsTrecho && coordsTrecho.length >= 2) {
    sourceRota.addFeature(
      new Feature({
        geometry: new LineString(coordsTrecho),
      })
    );
  }

  // Se houver transição entre andares, mostra o ícone do elevador/escada nos dois pavimentos
  if (transicao && (andar === origem.andar || andar === destino.andar)) {
    const acaoTexto =
      andar === origem.andar
        ? `${direcao} via ${transicao.rotulo}`
        : `Chegada (${transicao.rotulo})`;

    sourceRota.addFeature(
      new Feature({
        geometry: new Point(transicao.coord),
        marcadorTipo: 'transicao',
        label: acaoTexto,
      })
    );
  }

  // Mostra o alvo no andar de destino
  if (andar === destino.andar) {
    sourceRota.addFeature(
      new Feature({
        geometry: new Point(destino.coord),
        marcadorTipo: 'destino',
        label: destino.rotulo,
      })
    );
  }
}

// Controle de andares
const botoesAndar = document.querySelectorAll('.btn-floor');
const btnSwitchRouteFloor = document.getElementById('btn-switch-route-floor');

function selecionarAndar(numeroAndar, ajustarZoomRota = false) {
  andarAtual = numeroAndar;

  Object.entries(camadasAndares).forEach(([andar, camada]) => {
    camada.setVisible(Number(andar) === numeroAndar);
  });

  // Pino "Você está aqui" aparece no andar da origem escolhida
  camadaUsuario.setVisible(numeroAndar === origemAtual.andar);

  botoesAndar.forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.floor) === numeroAndar);
  });

  renderizarRotaNoAndar(numeroAndar);

  // Atualiza botão auxiliar de alternância de trecho quando a rota cruza andares
  if (rotaAtiva && rotaAtiva.origem.andar !== rotaAtiva.destino.andar) {
    btnSwitchRouteFloor.hidden = false;
    if (numeroAndar === rotaAtiva.origem.andar) {
      btnSwitchRouteFloor.textContent = `Ver chegada no ${nomesAndares[rotaAtiva.destino.andar]} →`;
    } else {
      btnSwitchRouteFloor.textContent = `← Ver saída no ${nomesAndares[rotaAtiva.origem.andar]}`;
    }
  } else {
    btnSwitchRouteFloor.hidden = true;
  }

  if (ajustarZoomRota && sourceRota.getFeatures().length > 0) {
    map.getView().fit(sourceRota.getExtent(), {
      padding: [85, 85, 85, 85],
      maxZoom: 20.6,
      duration: 450,
    });
  }
}

botoesAndar.forEach((btn) => {
  btn.addEventListener('click', () =>
    selecionarAndar(Number(btn.dataset.floor), Boolean(rotaAtiva))
  );
});

btnSwitchRouteFloor.addEventListener('click', () => {
  if (!rotaAtiva) {
    return;
  }
  const proximoAndar =
    andarAtual === rotaAtiva.origem.andar ? rotaAtiva.destino.andar : rotaAtiva.origem.andar;
  selecionarAndar(proximoAndar, true);
});

// Troca de Origem no seletor
originSelect.addEventListener('change', () => {
  const val = originSelect.value;
  if (val === 'ENTRADA') {
    origemAtual = {
      id: 'ENTRADA',
      rotulo: 'Entrada Principal (Catracas)',
      nome: 'Entrada Principal (Catracas)',
      andar: 0,
      coord: COORD_ENTRADA,
    };
  } else {
    const encontrado = catalogoLocais.find((c) => c.id === val);
    if (encontrado) {
      origemAtual = encontrado;
    }
  }

  featureUsuario.setGeometry(new Point(origemAtual.coord));
  selecionarAndar(origemAtual.andar);

  if (destinoSelecionado) {
    tracarRotaPara(destinoSelecionado);
  } else {
    map.getView().animate({ center: origemAtual.coord, zoom: 20, duration: 400 });
  }
});

// Algoritmo Dijkstra nos corredores de um pavimento
function distancia2D(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

function calcularCaminhoNoAndar(origemCoord, destinoCoord, andar) {
  const linhas = segmentosCorredorPorAndar[andar] || [];
  if (linhas.length === 0) {
    return [origemCoord, destinoCoord];
  }

  const nos = [];
  const adj = [];
  const TOLERANCIA_CONEXAO = 6.5;

  function obterOuCriarNo(coord) {
    for (let i = 0; i < nos.length; i++) {
      if (distancia2D(nos[i], coord) < 0.8) {
        return i;
      }
    }
    nos.push(coord);
    adj.push([]);
    return nos.length - 1;
  }

  linhas.forEach((coords) => {
    for (let i = 0; i < coords.length - 1; i++) {
      const u = obterOuCriarNo(coords[i]);
      const v = obterOuCriarNo(coords[i + 1]);
      const d = distancia2D(coords[i], coords[i + 1]);
      if (u !== v) {
        adj[u].push({ to: v, w: d });
        adj[v].push({ to: u, w: d });
      }
    }
  });

  for (let i = 0; i < nos.length; i++) {
    for (let j = i + 1; j < nos.length; j++) {
      const d = distancia2D(nos[i], nos[j]);
      if (d > 0.8 && d <= TOLERANCIA_CONEXAO) {
        adj[i].push({ to: j, w: d });
        adj[j].push({ to: i, w: d });
      }
    }
  }

  let idxInicio = 0;
  let idxFim = 0;
  let minInicio = Infinity;
  let minFim = Infinity;

  nos.forEach((n, idx) => {
    const d1 = distancia2D(n, origemCoord);
    const d2 = distancia2D(n, destinoCoord);
    if (d1 < minInicio) {
      minInicio = d1;
      idxInicio = idx;
    }
    if (d2 < minFim) {
      minFim = d2;
      idxFim = idx;
    }
  });

  const dist = new Array(nos.length).fill(Infinity);
  const prev = new Array(nos.length).fill(-1);
  const visitado = new Array(nos.length).fill(false);
  dist[idxInicio] = 0;

  for (let step = 0; step < nos.length; step++) {
    let u = -1;
    for (let i = 0; i < nos.length; i++) {
      if (!visitado[i] && (u === -1 || dist[i] < dist[u])) {
        u = i;
      }
    }
    if (u === -1 || u === idxFim || dist[u] === Infinity) {
      break;
    }
    visitado[u] = true;

    adj[u].forEach(({ to, w }) => {
      if (dist[u] + w < dist[to]) {
        dist[to] = dist[u] + w;
        prev[to] = u;
      }
    });
  }

  if (dist[idxFim] === Infinity) {
    return [origemCoord, [destinoCoord[0], origemCoord[1]], destinoCoord];
  }

  const caminho = [];
  let atual = idxFim;
  while (atual !== -1) {
    caminho.unshift(nos[atual]);
    atual = prev[atual];
  }

  return [origemCoord, ...caminho, destinoCoord];
}

// Escolhe a melhor escada, rampa ou elevador que conecte exatamente os dois andares
function escolherTransicaoVertical(andarOrigem, andarDestino, coordOrigem, coordDestino, modoPCD) {
  // Inclui também rampas PCD mapeadas nos GeoJSONs
  const rampasGeoJSON = catalogoLocais
    .filter(
      (item) =>
        (item.andar === andarOrigem || item.andar === andarDestino) &&
        /rampa|elevador/i.test(item.buscaNormalizada)
    )
    .map((item) => ({
      id: item.id,
      rotulo: item.rotulo,
      coord: item.coord,
      andares: [andarOrigem, andarDestino],
      acessivelPCD: true,
    }));

  const candidatas = [...TRANSICOES_VERTICAIS, ...rampasGeoJSON].filter(
    (t) =>
      t.andares.includes(andarOrigem) &&
      t.andares.includes(andarDestino) &&
      (!modoPCD || t.acessivelPCD)
  );

  if (candidatas.length === 0) {
    return TRANSICOES_VERTICAIS[0]; // Fallback para Elevador Central (conecta 0, 1 e 2)
  }

  // Minimiza a soma da distância até a transição + da transição até o destino
  return candidatas.sort(
    (a, b) =>
      distancia2D(coordOrigem, a.coord) +
      distancia2D(a.coord, coordDestino) -
      (distancia2D(coordOrigem, b.coord) + distancia2D(b.coord, coordDestino))
  )[0];
}

// Traçar rota completa (mesmo andar, subindo ou descendo)
const pcdCheckbox = document.getElementById('pcd-checkbox');
const routeStatus = document.getElementById('route-status');
const routeDesc = document.getElementById('route-desc');
const routeMetrics = document.getElementById('route-metrics');
const metricDistance = document.getElementById('metric-distance');
const metricTime = document.getElementById('metric-time');
const metricFloor = document.getElementById('metric-floor');
const btnClearRoute = document.getElementById('btn-clear-route');

function tracarRotaPara(local) {
  if (!local) {
    return;
  }
  destinoSelecionado = local;
  const modoPCD = pcdCheckbox.checked;

  const trechosPorAndar = { 0: null, 1: null, 2: null };
  let transicaoEscolhida = null;
  let direcao = '';
  let metrosTotais = 0;

  if (origemAtual.andar === local.andar) {
    // Mesmo pavimento
    const coords = calcularCaminhoNoAndar(origemAtual.coord, local.coord, local.andar);
    trechosPorAndar[local.andar] = coords;
    metrosTotais = getLength(new LineString(coords));
  } else {
    // Subindo ou descendo de pavimento
    direcao = local.andar > origemAtual.andar ? 'Suba' : 'Desça';
    transicaoEscolhida = escolherTransicaoVertical(
      origemAtual.andar,
      local.andar,
      origemAtual.coord,
      local.coord,
      modoPCD
    );

    const trechoSaida = calcularCaminhoNoAndar(
      origemAtual.coord,
      transicaoEscolhida.coord,
      origemAtual.andar
    );
    const trechoChegada = calcularCaminhoNoAndar(
      transicaoEscolhida.coord,
      local.coord,
      local.andar
    );

    trechosPorAndar[origemAtual.andar] = trechoSaida;
    trechosPorAndar[local.andar] = trechoChegada;

    const diferencaAndares = Math.abs(local.andar - origemAtual.andar);
    metrosTotais =
      getLength(new LineString(trechoSaida)) +
      getLength(new LineString(trechoChegada)) +
      diferencaAndares * 12;
  }

  rotaAtiva = {
    origem: origemAtual,
    destino: local,
    transicao: transicaoEscolhida,
    trechosPorAndar,
    direcao,
    modoPCD,
  };

  const metros = Math.max(8, Math.round(metrosTotais));
  const minutos = Math.max(1, Math.ceil(metros / (modoPCD ? 45 : 65)));

  routeStatus.textContent = modoPCD ? '♿ Rota Acessível PCD' : 'Rota Traçada';
  routeDesc.textContent = transicaoEscolhida
    ? `De ${origemAtual.rotulo} → ${direcao} via ${transicaoEscolhida.rotulo} até ${local.nome}.`
    : `De ${origemAtual.rotulo} até ${local.nome}.`;

  metricDistance.textContent = `${metros} m`;
  metricTime.textContent = `~${minutos} min`;
  metricFloor.textContent =
    origemAtual.andar === local.andar
      ? nomesAndares[local.andar]
      : `${nomesAndares[origemAtual.andar]} → ${nomesAndares[local.andar]}`;

  routeMetrics.hidden = false;
  btnClearRoute.hidden = false;

  // Abre primeiro no andar de origem para o usuário ver por onde sair
  selecionarAndar(origemAtual.andar, true);
}

// Busca com autocomplete
const searchInput = document.getElementById('search-input');
const searchResults = document.getElementById('search-results');
const btnClearSearch = document.getElementById('btn-clear-search');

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
        <span class="search-item-badge">${nomesAndares[item.andar]}</span>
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
      tracarRotaPara(escolhido);
    });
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

// Botões de Navegação Rápida
document.querySelectorAll('.btn-quick').forEach((btn) => {
  btn.addEventListener('click', () => {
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
      tracarRotaPara(escolhido);
    }
  });
});

document.getElementById('btn-trace-route').addEventListener('click', () => {
  if (destinoSelecionado) {
    tracarRotaPara(destinoSelecionado);
  } else if (searchInput.value.trim()) {
    const q = normalizarTexto(searchInput.value);
    const encontrado = catalogoLocais.find((c) => c.buscaNormalizada.includes(q));
    if (encontrado) {
      tracarRotaPara(encontrado);
    }
  } else {
    searchInput.focus();
  }
});

pcdCheckbox.addEventListener('change', () => {
  if (destinoSelecionado) {
    tracarRotaPara(destinoSelecionado);
  }
});

btnClearRoute.addEventListener('click', () => {
  rotaAtiva = null;
  destinoSelecionado = null;
  sourceRota.clear();
  searchInput.value = '';
  btnClearSearch.hidden = true;
  routeMetrics.hidden = true;
  btnClearRoute.hidden = true;
  btnSwitchRouteFloor.hidden = true;
  routeStatus.textContent = 'Pronto para navegar';
  routeDesc.textContent = 'Selecione um destino ou clique em um local no mapa.';
  selecionarAndar(origemAtual.andar);
});

// Clique direto em qualquer sala do mapa
map.on('singleclick', (evt) => {
  map.forEachFeatureAtPixel(
    evt.pixel,
    (feature) => {
      const rotulo = feature.get('Rótulo') || feature.get('rotulo') || feature.get('Nome');
      if (!rotulo) {
        return false;
      }

      const encontrado = catalogoLocais.find(
        (c) => c.andar === andarAtual && c.rotulo === String(rotulo).trim()
      );
      if (encontrado) {
        searchInput.value = encontrado.rotulo;
        tracarRotaPara(encontrado);
        return true;
      }
      return false;
    },
    { hitTolerance: 8 }
  );
});

// Controles flutuantes
const btnOrientation = document.getElementById('btn-toggle-orientation');
btnOrientation.addEventListener('click', () => {
  entradaEmbaixoAtiva = !entradaEmbaixoAtiva;
  map.getView().animate({
    rotation: entradaEmbaixoAtiva ? ROTACAO_ENTRADA_BAIXO : 0,
    duration: 400,
  });
  btnOrientation.textContent = entradaEmbaixoAtiva ? '🧭 Entrada embaixo' : '🧭 Norte acima';
});

document.getElementById('btn-center-user').addEventListener('click', () => {
  selecionarAndar(origemAtual.andar);
  map.getView().animate({
    center: origemAtual.coord,
    zoom: 20,
    duration: 450,
  });
});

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
import { getCenter } from 'ol/extent';
import { CAMPUSES, CAMPUS_PADRAO } from './campuses.js';
import { normalizarTexto } from './constants.js';
import { estiloPlanta, estiloRotulosBlocos, estiloUsuario, estiloRota } from './styles.js';
import { planejarRotaCompleta } from './routing.js';
import { criarControladorUI } from './ui.js';

const formatoGeoJSON = new GeoJSON({
  dataProjection: 'EPSG:4326',
  featureProjection: 'EPSG:3857',
});

let campusAtual = CAMPUSES[CAMPUS_PADRAO];
let andarAtual = 0;
let entradaEmbaixoAtiva = true;
let destinoSelecionado = null;
let rotaAtiva = null;
let origemAtual = {
  id: 'ENTRADA',
  rotulo: 'Entrada Principal (Catracas)',
  nome: 'Entrada Principal (Catracas)',
  andar: 0,
  coord: campusAtual.coordEntrada,
};

let camadasAndares = {};
let camadaRotulosBlocos = null;
const catalogoLocais = [];
const segmentosCorredorPorAndar = {};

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

const map = new Map({
  target: 'map',
  layers: [camadaRota, camadaUsuario],
  view: new View({
    center: campusAtual.coordCentro,
    zoom: 19.2,
    rotation: campusAtual.rotacaoEntradaBaixo,
  }),
});

async function lerGeoJSONSeguro(url) {
  try {
    const resp = await fetch(url);
    if (!resp.ok) {
      return [];
    }
    const texto = await resp.text();
    if (texto.trim().startsWith('<')) {
      return []; // Ignora fallback HTML do Vite se o arquivo ainda não existir
    }
    return formatoGeoJSON.readFeatures(JSON.parse(texto));
  } catch {
    return [];
  }
}

function renderizarRotaNoAndar(andar) {
  sourceRota.clear();
  if (!rotaAtiva) {
    return;
  }

  const { origem, destino, transicao, trechosPorAndar, direcao } = rotaAtiva;
  const coordsTrecho = trechosPorAndar[andar];

  if (coordsTrecho && coordsTrecho.length >= 2) {
    sourceRota.addFeature(new Feature({ geometry: new LineString(coordsTrecho) }));
  }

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

const ui = criarControladorUI({
  catalogoLocais,
  getEstado: () => ({ campusAtual, andarAtual, origemAtual, destinoSelecionado, rotaAtiva }),
  onTrocarCampus: (novoCampusId) => carregarCampus(novoCampusId),
  onDefinirOrigem: definirOrigem,
  onSelecionarAndar: selecionarAndar,
  onTracarRota: tracarRotaPara,
  onLimparRota: limparRota,
  onFocarCoordenada: (coord, zoom = 20) => {
    map.getView().animate({ center: coord, zoom, duration: 400 });
  },
});

function selecionarAndar(numeroAndar, ajustarZoomRota = false) {
  andarAtual = numeroAndar;
  Object.entries(camadasAndares).forEach(([andar, camada]) => {
    camada.setVisible(Number(andar) === numeroAndar);
  });

  camadaUsuario.setVisible(numeroAndar === origemAtual.andar);
  renderizarRotaNoAndar(numeroAndar);
  ui.atualizarEstadoAndarUI(numeroAndar);

  if (ajustarZoomRota && sourceRota.getFeatures().length > 0) {
    map.getView().fit(sourceRota.getExtent(), {
      padding: [85, 85, 85, 85],
      maxZoom: 20.6,
      duration: 450,
    });
  }
}

function definirOrigem(local) {
  if (!local) {
    return;
  }
  origemAtual = local;
  ui.setSelectOrigem(local.id);
  featureUsuario.setGeometry(new Point(local.coord));
  selecionarAndar(local.andar);
  map.getView().animate({ center: local.coord, zoom: 20, duration: 400 });
}

function tracarRotaPara(local) {
  if (!local) {
    return;
  }
  destinoSelecionado = local;
  rotaAtiva = planejarRotaCompleta({
    origem: origemAtual,
    destino: local,
    modoPCD: ui.isModoPCD(),
    segmentosCorredorPorAndar,
    catalogoLocais,
    transicoesVerticais: campusAtual.transicoesVerticais,
  });

  ui.exibirRotaNaUI(rotaAtiva);
  selecionarAndar(origemAtual.andar, true);
}

function limparRota() {
  rotaAtiva = null;
  destinoSelecionado = null;
  sourceRota.clear();
  ui.resetarRotaUI();
  selecionarAndar(origemAtual.andar);
}

function buscarLocalPorChave(termo) {
  if (!termo) {
    return null;
  }
  const q = normalizarTexto(termo);
  if (q === 'entrada' || q === 'par-t-entrada') {
    return origemAtual.id === 'ENTRADA' ? origemAtual : null;
  }
  return (
    catalogoLocais.find((c) => normalizarTexto(c.id) === q) ||
    catalogoLocais.find((c) => normalizarTexto(c.rotulo) === q) ||
    catalogoLocais.find((c) => c.buscaNormalizada.includes(q)) ||
    null
  );
}

async function carregarCampus(campusId, opcoesIniciais = {}) {
  campusAtual = CAMPUSES[campusId] || CAMPUSES[CAMPUS_PADRAO];
  rotaAtiva = null;
  destinoSelecionado = null;
  sourceRota.clear();
  catalogoLocais.length = 0;

  // Remove camadas anteriores
  Object.values(camadasAndares).forEach((layer) => map.removeLayer(layer));
  if (camadaRotulosBlocos) {
    map.removeLayer(camadaRotulosBlocos);
  }
  camadasAndares = {};
  Object.keys(segmentosCorredorPorAndar).forEach((k) => delete segmentosCorredorPorAndar[k]);

  ui.configurarCampusNaUI(campusAtual);

  let totalFeicoes = 0;

  for (const andarCfg of campusAtual.andares) {
    const andar = andarCfg.id;
    segmentosCorredorPorAndar[andar] = [];
    const features = await lerGeoJSONSeguro(andarCfg.url);
    totalFeicoes += features.length;

    features.forEach((feat) => {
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
        id: String(feat.get('ID') || feat.get('id') || `${andar}-${nome}`).trim(),
        rotulo: String(rotulo || nome).trim(),
        nome: String(nome).trim(),
        tipo,
        andar,
        coord,
        buscaNormalizada: normalizarTexto(`${rotulo} ${nome} ${tipo}`),
      });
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

  const featuresBlocos = await lerGeoJSONSeguro(campusAtual.urlBlocos);
  camadaRotulosBlocos = new VectorLayer({
    source: new VectorSource({ features: featuresBlocos }),
    style: estiloRotulosBlocos,
    zIndex: 10,
    declutter: true,
  });
  map.addLayer(camadaRotulosBlocos);

  // Usa a coordenada oficial da Entrada Principal (PAR-T-ENTRADA) definida em campuses.js
  const entradaGeo = catalogoLocais.find(
    (c) =>
      c.andar === 0 &&
      (normalizarTexto(c.id) === 'par-t-entrada' || /entrada\s*principal/i.test(c.buscaNormalizada))
  );

  origemAtual = {
    id: 'ENTRADA',
    rotulo: 'Entrada Principal (Catracas)',
    nome: 'Entrada Principal (Catracas)',
    andar: 0,
    coord: entradaGeo ? entradaGeo.coord : campusAtual.coordEntrada,
  };
  featureUsuario.setGeometry(new Point(origemAtual.coord));
  ui.atualizarSelectOrigem();

  entradaEmbaixoAtiva = true;
  map.getView().setRotation(campusAtual.rotacaoEntradaBaixo);

  if (totalFeicoes === 0) {
    ui.resetarRotaUI(
      `Planta da unidade ${campusAtual.nome} aguardando arquivos GeoJSON em public/geojson/${campusAtual.id}/.`
    );
    map.getView().animate({ center: campusAtual.coordCentro, zoom: 18, duration: 400 });
    return;
  }

  ui.resetarRotaUI();
  selecionarAndar(0);

  const extTerreo = camadasAndares[0]?.getSource().getExtent();
  if (extTerreo && !extTerreo.includes(Infinity)) {
    map.getView().fit(extTerreo, { padding: [45, 45, 45, 45], maxZoom: 20.5 });
  }

  // Aplica parâmetros da URL se vieram de QR Code
  if (opcoesIniciais.origem) {
    const locOrigem = buscarLocalPorChave(opcoesIniciais.origem);
    if (locOrigem) {
      definirOrigem(locOrigem);
    }
  }
  if (opcoesIniciais.destino) {
    const locDestino = buscarLocalPorChave(opcoesIniciais.destino);
    if (locDestino) {
      ui.setTextoBusca(locDestino.rotulo);
      tracarRotaPara(locDestino);
    }
  }
}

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
        ui.setTextoBusca(encontrado.rotulo);
        tracarRotaPara(encontrado);
        return true;
      }
      return false;
    },
    { hitTolerance: 8 }
  );
});

const btnOrientation = document.getElementById('btn-toggle-orientation');
btnOrientation.addEventListener('click', () => {
  entradaEmbaixoAtiva = !entradaEmbaixoAtiva;
  map.getView().animate({
    rotation: entradaEmbaixoAtiva ? campusAtual.rotacaoEntradaBaixo : 0,
    duration: 400,
  });
  btnOrientation.textContent = entradaEmbaixoAtiva ? '🧭 Entrada embaixo' : '🧭 Norte acima';
});

document.getElementById('btn-center-user').addEventListener('click', () => {
  selecionarAndar(origemAtual.andar);
  map.getView().animate({ center: origemAtual.coord, zoom: 20, duration: 450 });
});

// Inicialização lendo eventual QR Code (?campus=...&origem=...&destino=...&pcd=1)
const params = new URLSearchParams(window.location.search);
if (params.get('pcd') === '1' || params.get('pcd') === 'true') {
  ui.setModoPCD(true);
}

carregarCampus(params.get('campus') || CAMPUS_PADRAO, {
  origem: params.get('origem'),
  destino: params.get('destino'),
});

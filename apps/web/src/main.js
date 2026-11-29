import 'ol/ol.css';
import './css/base.css';
import './css/layout.css';
import './css/modal.css';
import './css/mobile.css';
import Map from 'ol/Map';
import View from 'ol/View';
import Feature from 'ol/Feature';
import Point from 'ol/geom/Point';
import LineString from 'ol/geom/LineString';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import GeoJSON from 'ol/format/GeoJSON';
import { fromLonLat } from 'ol/proj';
import { CAMPUSES, CAMPUS_PADRAO } from './campuses.js';
import { normalizarTexto } from './constants.js';
import { estiloPlanta, estiloRotulosBlocos, estiloUsuario, estiloRota } from './styles.js';
import { planejarRotaCompleta } from './routing.js';
import { criarControladorUI } from './ui.js';

const viewHome = document.getElementById('view-home');
const viewMap = document.getElementById('view-map');
const btnOrientation = document.getElementById('btn-toggle-orientation');

const formatoGeoJSON = new GeoJSON({
  dataProjection: 'EPSG:4326',
  featureProjection: 'EPSG:3857',
});

let campusAtual = CAMPUSES[CAMPUS_PADRAO];
let andarAtual = 0;
let entradaEmbaixoAtiva = true;
let destinoSelecionado = null;
let rotaAtiva = null;
let dadosCampusAtual = null;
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
const origensQROcultas = [];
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

window.addEventListener('resize', () => {
  map.updateSize();
});

function animarView(opcoes) {
  const duracao = ui.isAnimacaoReduzida() ? 0 : (opcoes.duration ?? 400);
  map.getView().animate({ ...opcoes, duration: duracao });
}

function abrirMapaSobDemanda() {
  if (viewHome) {
    viewHome.hidden = true;
  }
  if (viewMap) {
    viewMap.hidden = false;
  }
  requestAnimationFrame(() => {
    map.updateSize();
    map.renderSync();
  });
}

function voltarParaHome() {
  if (viewMap) {
    viewMap.hidden = true;
  }
  if (viewHome) {
    viewHome.hidden = false;
  }
}

async function lerGeoJSONSeguro(url) {
  try {
    const resp = await fetch(url);
    if (!resp.ok) {
      return [];
    }
    const texto = await resp.text();
    if (texto.trim().startsWith('<')) {
      return [];
    }
    return formatoGeoJSON.readFeatures(JSON.parse(texto));
  } catch {
    return [];
  }
}

function normalizarCoordParaMapa(coord) {
  if (!Array.isArray(coord) || coord.length < 2) {
    return null;
  }
  const [x, y] = coord;
  if (typeof x !== 'number' || typeof y !== 'number') {
    return null;
  }
  return Math.abs(x) <= 180 && Math.abs(y) <= 90 ? fromLonLat([x, y]) : [x, y];
}

async function lerGrafoSeguro(url) {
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
    const bruto = JSON.parse(texto);
    if (!Array.isArray(bruto?.pontos) || !Array.isArray(bruto?.conexoes)) {
      return null;
    }

    const pontos = bruto.pontos.map((p) => {
      const coordBruta =
        p.coord ||
        (typeof p.lon === 'number' && typeof p.lat === 'number' ? [p.lon, p.lat] : null) ||
        (typeof p.lng === 'number' && typeof p.lat === 'number' ? [p.lng, p.lat] : null);
      return {
        ...p,
        coord: normalizarCoordParaMapa(coordBruta),
      };
    });

    return {
      ...bruto,
      pontos,
    };
  } catch {
    return null;
  }
}

function renderizarRotaNoAndar(andar) {
  sourceRota.clear();
  if (!rotaAtiva || rotaAtiva.sucesso === false) {
    return;
  }

  const { origem, destino, transicao, etapas, trechosPorAndar, direcao } = rotaAtiva;

  let coordsTrecho = null;

  if (trechosPorAndar && trechosPorAndar[andar]?.length >= 2) {
    coordsTrecho = trechosPorAndar[andar];
  } else if (Array.isArray(etapas) && etapas.length > 0) {
    const coordsEtapaAndar = etapas
      .filter((e) => e.andar === andar && e.coord && e.conectado !== false)
      .map((e) => e.coord);

    if (coordsEtapaAndar.length >= 2) {
      coordsTrecho = coordsEtapaAndar;
    }
  }

  if (coordsTrecho && coordsTrecho.length >= 2) {
    sourceRota.addFeature(new Feature({ geometry: new LineString(coordsTrecho) }));
  }

  if (transicao?.coord && (andar === origem.andar || andar === destino.andar)) {
    const acaoTexto =
      andar === origem.andar
        ? `${direcao} via ${transicao.rotulo || transicao.nome || 'Acesso'}`
        : `Chegada (${transicao.rotulo || transicao.nome || 'Acesso'})`;

    sourceRota.addFeature(
      new Feature({
        geometry: new Point(transicao.coord),
        marcadorTipo: 'transicao',
        label: acaoTexto,
      })
    );
  }

  if (andar === destino.andar && destino.coord) {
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
  onLimparDestino: () => {
    destinoSelecionado = null;
  },
  onLimparRota: limparRota,
  onFocarCoordenada: (coord, zoom = 20) => {
    animarView({ center: coord, zoom, duration: 400 });
  },
  onAlterarTema: () => {
    Object.values(camadasAndares).forEach((layer) => layer.changed());
    if (camadaRotulosBlocos) {
      camadaRotulosBlocos.changed();
    }
    camadaRota.changed();
  },
  onAbrirMapaMobile: abrirMapaSobDemanda,
  onFecharMapaMobile: voltarParaHome,
  onSelecionarBloco: (bloco) => {
    abrirMapaSobDemanda();
    selecionarAndar(bloco.andarFoco, false);
    const refLocal = catalogoLocais.find(
      (c) =>
        c.andar === bloco.andarFoco && c.buscaNormalizada.includes(normalizarTexto(bloco.termoFoco))
    );
    if (refLocal) {
      animarView({ center: refLocal.coord, zoom: 20.2, duration: 400 });
    }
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
    requestAnimationFrame(() => {
      map.updateSize();
      map.getView().fit(sourceRota.getExtent(), {
        padding: [95, 45, 70, 45],
        maxZoom: 20.4,
        duration: ui.isAnimacaoReduzida() ? 0 : 450,
      });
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
  animarView({ center: local.coord, zoom: 20, duration: 400 });
}

function resolverIdNoGrafo(local) {
  if (!local || !dadosCampusAtual?.pontos) {
    return local?.id;
  }
  const pontos = dadosCampusAtual.pontos;
  if (local.id === 'ENTRADA') {
    const entradaNoGrafo = pontos.find(
      (p) =>
        normalizarTexto(p.id) === 'par-t-entrada' ||
        normalizarTexto(p.id) === 'par-t-portaria' ||
        /entrada|portaria/i.test(normalizarTexto(p.nome || p.id))
    );
    return entradaNoGrafo ? entradaNoGrafo.id : local.id;
  }
  const exato = pontos.find((p) => p.id === local.id);
  return exato ? exato.id : local.id;
}

function tracarRotaPara(local) {
  if (!local) {
    return;
  }
  destinoSelecionado = local;

  const origemComIdGrafo = {
    ...origemAtual,
    id: resolverIdNoGrafo(origemAtual),
  };
  const destinoComIdGrafo = {
    ...local,
    id: resolverIdNoGrafo(local),
  };

  const resultado = planejarRotaCompleta({
    origem: origemComIdGrafo,
    destino: destinoComIdGrafo,
    modoPCD: ui.isModoPCD(),
    dadosCampus: dadosCampusAtual,
    segmentosCorredorPorAndar,
    catalogoLocais,
    transicoesVerticais: campusAtual.transicoesVerticais,
  });

  if (resultado.sucesso === false) {
    rotaAtiva = null;
    sourceRota.clear();
    ui.exibirErroRota(resultado.erro || 'Não foi possível traçar a rota.');
    return;
  }

  rotaAtiva = resultado;

  const passosParaUI =
    Array.isArray(resultado.etapas) && resultado.etapas.length > 0
      ? resultado.etapas
      : resultado.passos || [];

  ui.exibirRotaNaUI({ ...resultado, passos: passosParaUI });
  selecionarAndar(origemAtual.andar, true);
}

function limparRota() {
  rotaAtiva = null;
  destinoSelecionado = null;
  sourceRota.clear();
  ui.resetarRotaUI();
  selecionarAndar(origemAtual.andar);
  voltarParaHome();
}

function buscarLocalPorChave(termo) {
  if (!termo) {
    return null;
  }
  const q = normalizarTexto(termo);
  if (
    q === 'entrada' ||
    q === 'par-t-entrada' ||
    q === 'portaria_principal' ||
    q === 'par-t-portaria'
  ) {
    return origemAtual.id === 'ENTRADA' ? origemAtual : null;
  }
  return (
    catalogoLocais.find((c) => normalizarTexto(c.id) === q) ||
    catalogoLocais.find((c) => normalizarTexto(c.slugQrcode) === q) ||
    origensQROcultas.find(
      (c) => normalizarTexto(c.id) === q || normalizarTexto(c.slugQrcode) === q
    ) ||
    catalogoLocais.find((c) => normalizarTexto(c.rotulo) === q) ||
    catalogoLocais.find((c) => c.buscaNormalizada.includes(q)) ||
    null
  );
}

async function carregarCampus(campusId, opcoesIniciais = {}) {
  campusAtual = CAMPUSES[campusId] || CAMPUSES[CAMPUS_PADRAO];
  rotaAtiva = null;
  destinoSelecionado = null;
  dadosCampusAtual = null;
  sourceRota.clear();
  catalogoLocais.length = 0;
  origensQROcultas.length = 0;

  Object.values(camadasAndares).forEach((layer) => map.removeLayer(layer));
  if (camadaRotulosBlocos) {
    map.removeLayer(camadaRotulosBlocos);
  }
  camadasAndares = {};
  Object.keys(segmentosCorredorPorAndar).forEach((k) => delete segmentosCorredorPorAndar[k]);

  ui.configurarCampusNaUI(campusAtual);
  dadosCampusAtual = await lerGrafoSeguro(campusAtual.urlGrafo);

  let totalFeicoes = 0;

  for (const andarCfg of campusAtual.andares) {
    const andar = andarCfg.id;
    segmentosCorredorPorAndar[andar] = [];
    const features = [...(await lerGeoJSONSeguro(andarCfg.url))];

    if (Array.isArray(andarCfg.camadasExtras)) {
      for (const extraUrl of andarCfg.camadasExtras) {
        const extraFeats = await lerGeoJSONSeguro(extraUrl);
        features.push(...extraFeats);
      }
    }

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

      const camada = String(feat.get('camada') || '').toLowerCase();
      const idBruto = String(feat.get('ID') || feat.get('id') || '').trim();
      const rotulo = feat.get('Rótulo') || feat.get('rotulo') || '';
      const nome = feat.get('Nome') || feat.get('nome') || rotulo;
      const tipo = (feat.get('Tipo') || feat.get('tipo') || '').toLowerCase();
      const slugQrcode = feat.get('slug_qrcode') || '';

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
      const jaExisteMesmoId = catalogoLocais.some((item) => item.id === idBase);
      const idFinal = jaExisteMesmoId ? `${idBase}-andar-${andar}` : idBase;
      const coord = geom.getCoordinates();
      const itemLocal = {
        id: idFinal,
        camada,
        slugQrcode: String(slugQrcode).trim(),
        rotulo: String(rotulo || nome).trim(),
        nome: String(nome).trim(),
        tipo,
        andar,
        coord,
        buscaNormalizada: normalizarTexto(`${rotulo} ${nome} ${tipo}`),
      };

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

  const featuresBlocos = await lerGeoJSONSeguro(campusAtual.urlBlocos);
  camadaRotulosBlocos = new VectorLayer({
    source: new VectorSource({ features: featuresBlocos }),
    style: estiloRotulosBlocos,
    zIndex: 10,
    declutter: true,
  });
  map.addLayer(camadaRotulosBlocos);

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
  btnOrientation.textContent = '🧭 Entrada embaixo';

  if (totalFeicoes === 0) {
    ui.resetarRotaUI(
      `Planta da unidade ${campusAtual.nome} aguardando arquivos GeoJSON em public/data/${campusAtual.id}/.`
    );
    animarView({ center: campusAtual.coordCentro, zoom: 18, duration: 400 });
    return;
  }

  ui.resetarRotaUI();
  selecionarAndar(0);

  const extTerreo = camadasAndares[0]?.getSource().getExtent();
  if (extTerreo && !extTerreo.includes(Infinity)) {
    const isMobile = window.innerWidth <= 768;
    map.getView().fit(extTerreo, {
      padding: isMobile ? [95, 36, 40, 36] : [55, 55, 55, 55],
      maxZoom: 20.5,
    });
  }

  if (opcoesIniciais.origem) {
    const locOrigem = buscarLocalPorChave(opcoesIniciais.origem);
    if (locOrigem) {
      definirOrigem(locOrigem);
      abrirMapaSobDemanda();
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
        (rotulo &&
          catalogoLocais.find((c) => c.andar === andarAtual && c.rotulo === String(rotulo).trim()));
      if (encontrado) {
        ui.setTextoBusca(encontrado.rotulo);
        tracarRotaPara(encontrado);
        return true;
      }
      return false;
    },
    { hitTolerance: 10 }
  );
});

btnOrientation.addEventListener('click', () => {
  entradaEmbaixoAtiva = !entradaEmbaixoAtiva;
  animarView({
    rotation: entradaEmbaixoAtiva ? campusAtual.rotacaoEntradaBaixo : 0,
    duration: 400,
  });
  btnOrientation.textContent = entradaEmbaixoAtiva ? '🧭 Entrada embaixo' : '🧭 Norte acima';
});

document.getElementById('btn-center-user').addEventListener('click', () => {
  selecionarAndar(origemAtual.andar);
  animarView({ center: origemAtual.coord, zoom: 20, duration: 450 });
});

const params = new URLSearchParams(window.location.search);
if (params.get('pcd') === '1' || params.get('pcd') === 'true') {
  ui.setModoPCD(true);
}

carregarCampus(params.get('campus') || params.get('polo') || CAMPUS_PADRAO, {
  origem: params.get('origem') || params.get('loc'),
  destino: params.get('destino'),
});

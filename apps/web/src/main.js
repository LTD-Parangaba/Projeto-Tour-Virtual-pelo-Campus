import 'ol/ol.css';
import './css/base.css';
import './css/layout.css';
import './css/modal.css';
import './css/mobile.css';
import OlMap from 'ol/Map';
import View from 'ol/View';
import Feature from 'ol/Feature';
import Point from 'ol/geom/Point';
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

const btnOrientation = document.getElementById('btn-toggle-orientation');
const btnZoomIn = document.getElementById('btn-zoom-in');
const btnZoomOut = document.getElementById('btn-zoom-out');
const btnCenterUser = document.getElementById('btn-center-user');

const formatoGeoJSON = new GeoJSON({
  dataProjection: 'EPSG:4326',
  featureProjection: 'EPSG:3857',
});

let campusAtual = CAMPUSES[CAMPUS_PADRAO];
let andarAtual = 0;
let entradaEmbaixoAtiva = true;
let destinoSelecionado = null;
let rotaAtiva = null;
let etapaAtivaIdx = 0;
let aguardandoDestinoNoMapa = false;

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
  view: new View({
    center: campusAtual.coordCentro,
    zoom: 19.2,
    rotation: campusAtual.rotacaoEntradaBaixo,
  }),
});

if (mapElement && typeof ResizeObserver === 'function') {
  const mapResizeObserver = new ResizeObserver((entries) => {
    const rect = entries[0]?.contentRect;
    if (rect && rect.width > 0 && rect.height > 0) {
      map.updateSize();
      map.renderSync();
    }
  });
  mapResizeObserver.observe(mapElement);
}

window.addEventListener('resize', () => {
  map.updateSize();
});

function animarView(opcoes) {
  const view = map.getView();
  view.cancelAnimations();
  const duracao = ui.isAnimacaoReduzida() ? 0 : (opcoes.duration ?? 380);
  view.animate({ ...opcoes, duration: duracao });
}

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

function enquadrarPlantaTerreo() {
  const extTerreo = camadasAndares[andarAtual]?.getSource().getExtent();
  if (extTerreo && !extTerreo.includes(Infinity)) {
    const isMobile = window.innerWidth <= 768;
    map.getView().fit(extTerreo, {
      padding: isMobile ? [85, 32, 65, 32] : [60, 60, 60, 60],
      maxZoom: 20.2,
    });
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
    ui.abrirVisaoMapa();
    selecionarAndar(origemAtual.andar, false);
    requestAnimationFrame(() => {
      map.updateSize();
      enquadrarPlantaTerreo();
      map.renderSync();
    });
  },
  onFocarSalaNoMapa: (sala) => {
    aguardandoDestinoNoMapa = false;
    limparRota();
    ui.abrirVisaoMapa();
    selecionarAndar(sala.andar, false);
    ui.exibirPoiNoMapa(sala);
    requestAnimationFrame(() => {
      map.updateSize();
      animarView({ center: sala.coord, zoom: 20.4, duration: 380 });
    });
  },
  onMapaVisivel: () => {
    requestAnimationFrame(() => {
      map.updateSize();
      map.renderSync();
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
    requestAnimationFrame(() => {
      const view = map.getView();
      view.cancelAnimations();
      map.updateSize();
      view.fit(sourceRota.getExtent(), {
        padding: zoomFocadoEtapa ? [70, 38, 60, 38] : [90, 45, 70, 45],
        maxZoom: zoomFocadoEtapa ? 20.9 : 20.4,
        duration: ui.isAnimacaoReduzida() ? 0 : 420,
      });
      map.renderSync();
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
    animarView({ center: origemAtual.coord, zoom: 20, duration: 380 });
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

  entradaEmbaixoAtiva = true;
  map.getView().setRotation(campusAtual.rotacaoEntradaBaixo);

  ui.resetarRotaUI();
  selecionarAndar(0, false);

  let abriuViaUrl = false;
  if (opcoesIniciais.origem) {
    const locOrigem = buscarNoCampus(opcoesIniciais.origem);
    if (locOrigem) {
      definirOrigem(locOrigem, { focar: true });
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
    requestAnimationFrame(() => {
      map.updateSize();
      animarView({ center: origemAtual.coord, zoom: 20, duration: 350 });
    });
  }
}

// Clique direto no mapa OpenLayers:
// - Sem rota ativa: 1º clique define "De:" e 2º clique define "Para:" e traça rota
// - Com rota ativa: abre modal de confirmação para trocar rota ou cancelar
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
  animarView({ zoom: Math.min(22, (view.getZoom() || 19) + 0.6), duration: 220 });
});

btnZoomOut?.addEventListener('click', () => {
  const view = map.getView();
  animarView({ zoom: Math.max(17, (view.getZoom() || 19) - 0.6), duration: 220 });
});

btnOrientation?.addEventListener('click', () => {
  entradaEmbaixoAtiva = !entradaEmbaixoAtiva;
  animarView({
    rotation: entradaEmbaixoAtiva ? campusAtual.rotacaoEntradaBaixo : 0,
    duration: 360,
  });
  ui.showToast(entradaEmbaixoAtiva ? 'Orientação: Entrada embaixo' : 'Orientação: Norte acima');
});

btnCenterUser?.addEventListener('click', () => {
  const etapaAtual = rotaAtiva?.etapas?.[etapaAtivaIdx] || null;
  if (etapaAtual && sourceRota.getFeatures().length > 0) {
    selecionarEtapaRota(etapaAtivaIdx, true);
    return;
  }
  selecionarAndar(origemAtual.andar, false);
  animarView({ center: origemAtual.coord, zoom: 20, duration: 380 });
});

const params = new URLSearchParams(window.location.search);
if (params.get('pcd') === '1' || params.get('pcd') === 'true') {
  ui.setModoPCD(true);
}

carregarCampus(params.get('polo') || params.get('campus') || CAMPUS_PADRAO, {
  origem: params.get('origem') || params.get('loc'),
  destino: params.get('destino'),
});

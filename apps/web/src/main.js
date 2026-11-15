import 'ol/ol.css';
import Map from 'ol/Map';
import View from 'ol/View';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import GeoJSON from 'ol/format/GeoJSON';
import { fromLonLat } from 'ol/proj';
import { Style, Fill, Stroke, Text, Circle as CircleStyle } from 'ol/style';

// Coordenadas do Pátio Central (PAR-T-PATIO) como ponto inicial da câmera
const CENTRO_ESTACIO = fromLonLat([-38.574916, -3.766781]);

// Leitor padrão convertendo de GPS (EPSG:4326) para o mapa web (EPSG:3857)
const formatoGeoJSON = new GeoJSON({
  dataProjection: 'EPSG:4326',
  featureProjection: 'EPSG:3857',
});

// Paleta por categoria baseada no campo "Tipo" do mapeamento
const coresPorTipo = {
  laboratorio: '#00D2FF',
  sala: '#76C7A1',
  banheiro: '#38BDF8',
  elevador: '#FBBF24',
  escada: '#F59E0B',
  acesso: '#10B981',
  servico: '#A78BFA',
  convivencia: '#34D399',
  biblioteca: '#60A5FA',
};

// Estilo dinâmico para polígonos, corredores e pontos do Térreo
function estiloTerreo(feature) {
  const tipo = (feature.get('Tipo') || feature.get('tipo') || '').toLowerCase();
  const rotulo =
    feature.get('Rótulo') ||
    feature.get('rotulo') ||
    feature.get('Nome') ||
    feature.get('nome') ||
    '';

  const corDestaque = coresPorTipo[tipo] || '#76C7A1';

  return new Style({
    fill: new Fill({
      color: 'rgba(35, 53, 41, 0.45)',
    }),
    stroke: new Stroke({
      color: corDestaque,
      width: 1.5,
    }),
    image: new CircleStyle({
      radius: 5,
      fill: new Fill({ color: corDestaque }),
      stroke: new Stroke({ color: '#0B0F0D', width: 1.5 }),
    }),
    text: rotulo
      ? new Text({
          text: String(rotulo),
          font: '600 11px system-ui, sans-serif',
          fill: new Fill({ color: '#E2E8F0' }),
          stroke: new Stroke({ color: '#0B0F0D', width: 3 }),
          offsetY: -12,
          overflow: true,
        })
      : undefined,
  });
}

// Estilo exclusivo para os nomes principais dos blocos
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
      font: '800 13px system-ui, sans-serif',
      fill: new Fill({ color: '#00D2FF' }),
      stroke: new Stroke({ color: '#0B0F0D', width: 4 }),
      overflow: true,
    }),
  });
}

// Camada 1: Planta e salas do Térreo
const sourceTerreo = new VectorSource({
  url: '/geojson/andar_0_terreo.geojson',
  format: formatoGeoJSON,
});

// Camada 1: Planta e salas do Térreo
const camadaTerreo = new VectorLayer({
  source: sourceTerreo,
  style: estiloTerreo,
});

// Camada 2: Rótulos dos Blocos
const camadaRotulosBlocos = new VectorLayer({
  source: new VectorSource({
    url: '/geojson/09_rotulos_blocos.geojson',
    format: formatoGeoJSON,
  }),
  style: estiloRotulosBlocos,
  zIndex: 10,
});

// Seleciona o elemento do mapa pelo ID ou diretamente pela classe do CSS
const containerMapa = document.getElementById('map') || document.querySelector('.map-target');

const map = new Map({
  target: containerMapa,
  layers: [camadaTerreo, camadaRotulosBlocos],
  view: new View({
    center: CENTRO_ESTACIO,
    zoom: 19,
  }),
});
// Assim que o GeoJSON carregar, enquadra a câmera exatamente em cima do campus
sourceTerreo.on('featuresloadend', () => {
  const extensao = sourceTerreo.getExtent();
  console.log('Planta carregada! Elementos encontrados:', sourceTerreo.getFeatures().length);
  if (extensao && !extensao.includes(Infinity)) {
    map.getView().fit(extensao, { padding: [40, 40, 40, 40], maxZoom: 21 });
  }
});

// Se o caminho do arquivo estiver errado (404), avisa no console
sourceTerreo.on('featuresloaderror', () => {
  console.error(
    'Não foi possível encontrar /geojson/andar_0_terreo.geojson. Verifique a pasta public/geojson.'
  );
});

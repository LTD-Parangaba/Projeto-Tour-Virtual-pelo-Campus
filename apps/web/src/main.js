import './style.css';
import 'ol/ol.css';
import OLLMap from 'ol/Map.js';
import View from 'ol/View.js';
import TileLayer from 'ol/layer/Tile.js';
import OSM from 'ol/source/OSM.js';
import VectorLayer from 'ol/layer/Vector.js';
import VectorSource from 'ol/source/Vector.js';
import GeoJSON from 'ol/format/GeoJSON.js';
import { fromLonLat } from 'ol/proj.js';

// Camada base do OpenStreetMap
const mapaBase = new TileLayer({
  source: new OSM(),
});

// Camada vetorial do GeoJSON
const camadaCampus = new VectorLayer({
  source: new VectorSource({
    url: '/teste-campus.geojson',
    format: new GeoJSON(),
  }),
});

// Instanciação do mapa conectada ao ID 'app'
const map = new OLLMap({
  target: 'app',
  layers: [mapaBase, camadaCampus],
  view: new View({
    center: fromLonLat([-38.5635, -3.7785]),
    zoom: 17,
  }),
});

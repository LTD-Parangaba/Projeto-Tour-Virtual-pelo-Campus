import { listarNosNavegaveis } from '../data/layers.js';

const RAIO_TERRA_METROS = 6371000;

/**
 * Normaliza qualquer formato de coordenada (GeoJSON [lon, lat] / [x, y], Cartesiano { x, y }
 * ou padrão geolib { latitude, longitude }) para um par numérico { x, y }.
 *
 * @param {Array<number>|object} ponto Coordenada de entrada
 * @returns {{ x: number, y: number }} Coordenada normalizada
 */
export function normalizarCoordenada(ponto) {
  let x;
  let y;

  if (Array.isArray(ponto) && ponto.length >= 2) {
    if (typeof ponto[0] === 'number' && typeof ponto[1] === 'number') {
      x = ponto[0];
      y = ponto[1];
    }
  } else if (ponto && typeof ponto === 'object') {
    if (typeof ponto.x === 'number' && typeof ponto.y === 'number') {
      x = ponto.x;
      y = ponto.y;
    } else if (typeof ponto.longitude === 'number' && typeof ponto.latitude === 'number') {
      x = ponto.longitude;
      y = ponto.latitude;
    }
  }

  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    throw new Error('Coordenada inválida: informe [x, y], { x, y } ou { latitude, longitude }.');
  }

  return { x, y };
}

/**
 * Detecta se um par de coordenadas está em graus geográficos WGS84 (RFC 7946)
 * ou em plano cartesiano métrico local, bloqueando mistura de sistemas de referência (CRS).
 *
 * @param {{ x: number, y: number }} a Ponto A
 * @param {{ x: number, y: number }} b Ponto B
 * @returns {boolean} True se ambos forem coordenadas geográficas WGS84
 */
function ehCoordenadaGeograficaWGS84(a, b) {
  const ehPontoWGS84 = (p) => p.x >= -180 && p.x <= -10 && p.y >= -90 && p.y <= 15;
  const aGeo = ehPontoWGS84(a);
  const bGeo = ehPontoWGS84(b);

  if (aGeo !== bGeo) {
    throw new Error('Incompatibilidade de CRS: não é permitido misturar WGS84 e plano cartesiano.');
  }

  return aGeo && bGeo;
}

/**
 * Calcula a distância trigonométrica em metros entre dois pontos no campus,
 * suportando tanto coordenadas geográficas WGS84 do GeoLibre Desktop (via Fórmula de Haversine,
 * idêntica ao geolib.getDistance) quanto coordenadas métricas planas (Euclidiana).
 *
 * @param {Array<number>|object} origem Ponto A
 * @param {Array<number>|object} destino Ponto B
 * @returns {number} Distância em metros (arredondada em 2 casas decimais)
 */
export function getDistance(origem, destino) {
  const a = normalizarCoordenada(origem);
  const b = normalizarCoordenada(destino);

  if (ehCoordenadaGeograficaWGS84(a, b)) {
    const paraRad = (graus) => (graus * Math.PI) / 180;
    const dLat = paraRad(b.y - a.y);
    const dLon = paraRad(b.x - a.x);
    const lat1 = paraRad(a.y);
    const lat2 = paraRad(b.y);

    const h =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
    return Number((RAIO_TERRA_METROS * c).toFixed(2));
  }

  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Number(Math.hypot(dx, dy).toFixed(2));
}

/**
 * Encontra o ponto mais próximo de uma coordenada de referência dentre uma lista de candidatos,
 * implementando a assinatura e comportamento determinístico de `findNearest(point, points)` (geolib)
 * conforme Seção 7.4 do PESQUISA.md:
 *
 * v_ancora = argmin_{v in V} Distancia(P_clique, v_geom)
 *
 * @param {Array<number>|object} pontoClique Coordenada onde o usuário clicou no mapa
 * @param {Array<object>} listaPontos Lista de nós candidatos do grafo
 * @returns {object|null} Nó mais próximo acrescido de `distanciaMetros`, ou null se a lista for vazia
 */
export function findNearest(pontoClique, listaPontos) {
  if (!Array.isArray(listaPontos) || listaPontos.length === 0) {
    return null;
  }

  let noMaisProximo = null;
  let menorDistancia = Infinity;

  for (const candidato of listaPontos) {
    const distancia = getDistance(pontoClique, candidato);
    if (distancia < menorDistancia) {
      menorDistancia = distancia;
      noMaisProximo = {
        ...candidato,
        distanciaMetros: distancia,
      };
    }
  }

  return noMaisProximo;
}

/**
 * Realiza o Snapping (ancoragem) do clique do usuário na tela do mapa (GeoLibre / OpenLayers)
 * diretamente para o nó válido mais próximo do GeoJSON do campus, respeitando
 * o pavimento atual e o filtro de acessibilidade PCD.
 *
 * @param {Array<number>|object} pontoClique Coordenada do clique no mapa
 * @param {object} featureCollection Objeto GeoJSON canônico do campus
 * @param {object} [opcoes={}] Filtros ({ pavimento, apenasAcessivelPCD })
 * @returns {object|null} Nó do grafo ancorado com a distância em metros
 */
export function ancorarCliqueNoGrafo(pontoClique, featureCollection, opcoes = {}) {
  const candidatos = listarNosNavegaveis(featureCollection, opcoes);
  return findNearest(pontoClique, candidatos);
}

/**
 * Localiza um nó da camada de entradas a partir do parâmetro `origem` lido do QR Code na URL
 * (ex: `?polo=parangaba&origem=portaria_principal`) ou pelo ID canônico (`PAR-T-PORTARIA`).
 *
 * @param {object} featureCollection Objeto GeoJSON canônico
 * @param {string} origemParam Valor do parâmetro `origem` da Query String
 * @returns {object|null} Nó correspondente encontrado ou null
 */
export function resolverOrigemPorQRCode(featureCollection, origemParam) {
  if (!origemParam || typeof origemParam !== 'string') {
    return null;
  }

  const termo = origemParam.trim().toLowerCase();
  if (!termo) {
    return null;
  }

  const nos = listarNosNavegaveis(featureCollection);

  const porSlug = nos.find((no) => no.slug_qrcode && no.slug_qrcode.toLowerCase() === termo);
  if (porSlug) {
    return porSlug;
  }

  return nos.find((no) => no.id.toLowerCase() === termo) || null;
}

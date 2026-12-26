/**
 * Camadas Oficiais da Modelagem Espacial GeoLibre v3 (Seção 7.2 do PESQUISA.md)
 */
export const CAMADAS_GEOLIBRE = Object.freeze({
  ESTRUTURAS: 'estruturas',
  AREAS_SALAS: 'areas_salas',
  ENTRADAS: 'entradas',
  ROTULOS_SALAS: 'rotulos_salas',
  ROTULOS_BLOCOS: 'rotulos_blocos',
  CORREDORES: 'corredores',
});

/**
 * Filtra as features de uma FeatureCollection GeoJSON por camada do GeoLibre
 * e opcionalmente por pavimento (0 = Térreo, 1 = 1º Andar, 2 = 2º Andar).
 * Para camadas estruturais ou rótulos de blocos que definem `andares` em vez de
 * `pavimento`, aplica a regra `andares > pavimento`.
 *
 * @param {object} featureCollection Objeto GeoJSON FeatureCollection
 * @param {string} nomeCamada Nome da camada ('estruturas' | 'areas_salas' | 'entradas' | 'rotulos_salas' | 'rotulos_blocos' | 'corredores')
 * @param {number|null} [pavimento=null] Filtro opcional de andar
 * @returns {Array<object>} Lista de features pertencentes à camada
 */
export function extrairCamada(featureCollection, nomeCamada, pavimento = null) {
  if (!featureCollection || !Array.isArray(featureCollection.features)) {
    return [];
  }

  return featureCollection.features.filter((feature) => {
    const props = feature.properties || {};
    const mesmaCamada = props.camada === nomeCamada;
    const mesmoPavimento =
      pavimento === null ||
      props.pavimento === pavimento ||
      (props.pavimento === undefined &&
        typeof props.andares === 'number' &&
        props.andares >= 1 &&
        pavimento >= 0 &&
        props.andares > pavimento);
    return mesmaCamada && mesmoPavimento;
  });
}

/**
 * Separa o GeoJSON completo nas camadas visuais independentes do GeoLibre
 * mais a camada de centerlines (corredores), gerando objetos FeatureCollection prontos
 * para o OpenLayers renderizar individualmente.
 *
 * @param {object} featureCollection Objeto GeoJSON canônico
 * @param {number|null} [pavimento=null] Filtro opcional de andar
 * @returns {object} Dicionário com as FeatureCollections separadas por camada
 */
export function separarCamadasGeoLibre(featureCollection, pavimento = null) {
  const criarColecao = (features) => ({
    type: 'FeatureCollection',
    features,
  });

  return {
    estruturas: criarColecao(
      extrairCamada(featureCollection, CAMADAS_GEOLIBRE.ESTRUTURAS, pavimento)
    ),
    areas_salas: criarColecao(
      extrairCamada(featureCollection, CAMADAS_GEOLIBRE.AREAS_SALAS, pavimento)
    ),
    entradas: criarColecao(extrairCamada(featureCollection, CAMADAS_GEOLIBRE.ENTRADAS, pavimento)),
    rotulos_salas: criarColecao(
      extrairCamada(featureCollection, CAMADAS_GEOLIBRE.ROTULOS_SALAS, pavimento)
    ),
    rotulos_blocos: criarColecao(
      extrairCamada(featureCollection, CAMADAS_GEOLIBRE.ROTULOS_BLOCOS, pavimento)
    ),
    corredores: criarColecao(
      extrairCamada(featureCollection, CAMADAS_GEOLIBRE.CORREDORES, pavimento)
    ),
  };
}

/**
 * Extrai todos os nós navegáveis (Pontos de entradas, interseções e salas)
 * para uso no Snapping trigonométrico (geolib) e no grafo de Dijkstra,
 * excluindo pontos puramente visuais como rótulos de blocos (`rotulos_blocos`).
 *
 * @param {object} featureCollection Objeto GeoJSON canônico
 * @param {object} [opcoes={}] Opções de filtragem ({ pavimento, apenasAcessivelPCD })
 * @returns {Array<object>} Lista de nós navegáveis normalizados
 */
export function listarNosNavegaveis(featureCollection, opcoes = {}) {
  const { pavimento = null, apenasAcessivelPCD = false } = opcoes;

  if (!featureCollection || !Array.isArray(featureCollection.features)) {
    return [];
  }

  return featureCollection.features
    .filter((feature) => {
      if (!feature.geometry || feature.geometry.type !== 'Point') {
        return false;
      }
      const props = feature.properties || {};
      if (props.camada === CAMADAS_GEOLIBRE.ROTULOS_BLOCOS || props.tipo === 'rotulo_bloco') {
        return false;
      }
      if (pavimento !== null && props.pavimento !== pavimento) {
        return false;
      }
      if (apenasAcessivelPCD && props.acessivel_pcd === false) {
        return false;
      }
      return true;
    })
    .map((feature) => {
      const [x, y] = feature.geometry.coordinates;
      const props = feature.properties || {};
      return {
        id: props.id || feature.id,
        nome: props.nome,
        rotulo: props.rotulo || props.nome,
        slug_qrcode: props.slug_qrcode || null,
        camada: props.camada,
        tipo: props.tipo,
        bloco: props.bloco || null,
        pavimento: props.pavimento,
        acessivel_pcd: Boolean(props.acessivel_pcd),
        x,
        y,
        // Compatibilidade direta com o formato { latitude, longitude } usado pelo geolib
        latitude: y,
        longitude: x,
      };
    });
}

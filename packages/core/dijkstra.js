/**
 * dijkstra.js — Algoritmo de Menor Caminho com Suporte a Filtro de Acessibilidade e Multi-Andar
 * Laboratório de Transformação Digital (LTD) — Estácio Ceará
 *
 * Implementação pura em JavaScript ES6+ para cálculo de menor caminho em grafos
 * ponderados com suporte a restrições arquitetônicas (PCD / Cadeirantes) e isolamento de pavimentos.
 */

export const NOS_ESCADA_CONHECIDOS = new Set([
  'PAR-T-ESCADA-F',
  'PAR-1-ESCADA-CENTRAL',
  'PAR-2-ESCADA-CENTRAL',
  'PAR-T-ESCADA-SECRETARIA',
  'PAR-1-ESCADA-SEC',
]);

// Cache inteligente em memória (WeakMap evita vazamento quando os arrays saem de escopo)
const cacheMapaPontos = new WeakMap();
const cacheGrafos = new WeakMap();

function obterMapaPontos(pontos) {
  let mapa = cacheMapaPontos.get(pontos);
  if (!mapa) {
    mapa = new Map(pontos.map((p) => [p.id, p]));
    cacheMapaPontos.set(pontos, mapa);
  }
  return mapa;
}

function obterGrafo(conexoes, somenteAcessivel) {
  let porModo = cacheGrafos.get(conexoes);
  if (!porModo) {
    porModo = { padrao: null, pcd: null };
    cacheGrafos.set(conexoes, porModo);
  }
  const chave = somenteAcessivel ? 'pcd' : 'padrao';
  if (!porModo[chave]) {
    porModo[chave] = construirGrafo(conexoes, somenteAcessivel);
  }
  return porModo[chave];
}

/**
 * Constrói a lista de adjacência do grafo a partir dos dados brutos,
 * deduplicando arestas quando o lote já vem bidirecional do PostGIS (`export.js`).
 *
 * @param {Array} conexoes - Lista de conexões entre nós
 * @param {boolean} somenteAcessivel - Se verdadeiro, ignora escadas e vias inacessíveis
 * @returns {Map} Mapa de adjacência { idNo -> [ { vizinho, distancia, tipo, acessivel, pavimento, transicao_andar, instrucao } ] }
 */
export function construirGrafo(conexoes, somenteAcessivel = false) {
  const grafo = new Map();
  const chavesInseridas = new Set();

  // Identifica pares direcionados que já existem explicitamente no lote de entrada
  const direcoesExplicitas = new Set();
  for (const c of conexoes) {
    const pav = c.pavimento ?? '';
    direcoesExplicitas.add(`${c.origem}->${c.destino}@${pav}`);
  }

  const adicionarAresta = (origem, destino, dados) => {
    const pav = dados.pavimento ?? '';
    const chave = `${origem}->${destino}@${pav}`;
    if (chavesInseridas.has(chave)) {
      return;
    }
    chavesInseridas.add(chave);

    if (!grafo.has(origem)) {
      grafo.set(origem, []);
    }
    if (!grafo.has(destino)) {
      grafo.set(destino, []);
    }

    grafo.get(origem).push({
      vizinho: destino,
      distancia: dados.distancia,
      tipo: dados.tipo,
      acessivel: dados.acessivel,
      pavimento: dados.pavimento,
      transicao_andar: dados.transicao_andar,
      instrucao: dados.instrucao,
    });
  };

  for (const conexao of conexoes) {
    const acessivel = conexao.acessivel ?? conexao.pcd ?? true;
    if (somenteAcessivel && !acessivel) {
      continue;
    }

    const distancia = conexao.distancia ?? conexao.metros;
    const { origem, destino, tipo, pavimento, transicao_andar, instrucao } = conexao;

    adicionarAresta(origem, destino, {
      distancia,
      tipo,
      acessivel,
      pavimento,
      transicao_andar,
      instrucao,
    });

    // Só sintetiza a aresta reversa se o lote não trouxer a direção oposta explícita
    const pavKey = pavimento ?? '';
    if (!direcoesExplicitas.has(`${destino}->${origem}@${pavKey}`)) {
      adicionarAresta(destino, origem, {
        distancia,
        tipo,
        acessivel,
        pavimento,
        transicao_andar,
        instrucao: `Retorne pelo trajeto em direção ao ${origem}.`,
      });
    }
  }

  return grafo;
}

/**
 * Verifica se um nó atua como escada (proibindo troca vertical de pavimento no modo PCD,
 * mas permitindo passagem horizontal pelo corredor/patamar do mesmo pavimento).
 *
 * @param {string} noId ID do nó
 * @param {Map} mapaPontos Mapa de pontos do campus
 * @returns {boolean} True se o nó for uma escada
 */
function ehNoEscada(noId, mapaPontos) {
  if (NOS_ESCADA_CONHECIDOS.has(noId)) {
    return true;
  }
  const ponto = mapaPontos.get(noId);
  if (!ponto) {
    return false;
  }
  return ponto.tipo === 'escada' || ponto.acessivel_pcd === false || ponto.acessivel === false;
}

/**
 * Executa o Algoritmo de Dijkstra para encontrar o menor caminho entre dois pontos.
 *
 * Pré-condição de cache (WeakMap): Os arrays `dadosCampus.pontos` e `dadosCampus.conexoes`
 * são indexados por referência em memória para evitar reconstrução O(V + E) a cada rota.
 * Caso o consumidor precise alterar pontos ou arestas dinamicamente, deve fornecer uma
 * nova instância de array (imutabilidade por referência) em vez de mutar in-place.
 *
 * @param {Object} dadosCampus - Objeto contendo { pontos, conexoes }
 * @param {string} origemId - ID do ponto de partida
 * @param {string} destinoId - ID do ponto de destino
 * @param {boolean} somenteAcessivel - Se verdadeiro, filtra rotas livres de escadas
 * @returns {Object} Resultado detalhado do cálculo da rota
 */
export function calcularMenorCaminho(dadosCampus, origemId, destinoId, somenteAcessivel = false) {
  const mapaPontos = obterMapaPontos(dadosCampus.pontos);

  if (!mapaPontos.has(origemId)) {
    return {
      sucesso: false,
      mensagemErro: `Ponto de origem "${origemId}" não encontrado no campus.`,
    };
  }

  if (!mapaPontos.has(destinoId)) {
    return {
      sucesso: false,
      mensagemErro: `Ponto de destino "${destinoId}" não encontrado no campus.`,
    };
  }

  if (origemId === destinoId) {
    const ponto = mapaPontos.get(origemId);
    return {
      sucesso: true,
      origem: ponto,
      destino: ponto,
      distanciaTotal: 0,
      tempoEstimadoMinutos: 0,
      caminho: [ponto],
      instrucoes: [`Você já está no local: ${ponto.nome}.`],
      rotaAcessivel: Boolean(somenteAcessivel),
    };
  }

  const grafo = obterGrafo(dadosCampus.conexoes, somenteAcessivel);

  const pontoOrigem = mapaPontos.get(origemId);
  const pavInicial = pontoOrigem?.andar ?? pontoOrigem?.pavimento ?? null;
  const estadoInicial = `${origemId}@${pavInicial ?? ''}`;

  const distancias = new Map([[estadoInicial, 0]]);
  const anteriores = new Map();
  const arestaUsada = new Map();
  const infoEstado = new Map([[estadoInicial, { noId: origemId, pavimento: pavInicial }]]);
  const visitados = new Set();
  const fronteira = new Set([estadoInicial]);

  let estadoDestinoFinal = null;

  while (fronteira.size > 0) {
    let estadoAtual = null;
    let menorDistancia = Infinity;

    for (const candidato of fronteira) {
      const d = distancias.get(candidato) ?? Infinity;
      if (d < menorDistancia) {
        menorDistancia = d;
        estadoAtual = candidato;
      }
    }

    if (estadoAtual === null || menorDistancia === Infinity) {
      break;
    }

    const { noId: noAtual, pavimento: pavAtual } = infoEstado.get(estadoAtual);

    if (noAtual === destinoId) {
      estadoDestinoFinal = estadoAtual;
      break;
    }

    fronteira.delete(estadoAtual);
    visitados.add(estadoAtual);

    const vizinhos = grafo.get(noAtual) || [];

    for (const aresta of vizinhos) {
      const pontoDestino = mapaPontos.get(aresta.vizinho);
      const proxPav =
        pontoDestino?.andar ?? pontoDestino?.pavimento ?? aresta.pavimento ?? pavAtual ?? null;

      // No modo PCD, proíbe mudança vertical de andar (pavAtual !== proxPav) através de escadas,
      // permitindo apenas travessia horizontal no mesmo pavimento (pavAtual === proxPav).
      if (
        somenteAcessivel &&
        pavAtual !== null &&
        proxPav !== null &&
        pavAtual !== proxPav &&
        ehNoEscada(noAtual, mapaPontos)
      ) {
        continue;
      }

      const proxEstado = `${aresta.vizinho}@${proxPav ?? ''}`;
      if (visitados.has(proxEstado)) {
        continue;
      }

      const novaDistancia = menorDistancia + aresta.distancia;
      const distAtualVizinho = distancias.get(proxEstado) ?? Infinity;

      if (novaDistancia < distAtualVizinho) {
        distancias.set(proxEstado, novaDistancia);
        anteriores.set(proxEstado, estadoAtual);
        arestaUsada.set(proxEstado, aresta);
        infoEstado.set(proxEstado, { noId: aresta.vizinho, pavimento: proxPav });
        fronteira.add(proxEstado);
      }
    }
  }

  if (!estadoDestinoFinal) {
    return {
      sucesso: false,
      mensagemErro: somenteAcessivel
        ? 'Não foi encontrada uma rota 100% livre de escadas até este destino.'
        : 'Não foi possível traçar uma rota entre os pontos selecionados.',
    };
  }

  const estadosCaminho = [];
  let cursor = estadoDestinoFinal;
  while (cursor) {
    estadosCaminho.push(cursor);
    cursor = anteriores.get(cursor);
  }
  estadosCaminho.reverse();

  const caminhoPontos = estadosCaminho.map((est) => mapaPontos.get(infoEstado.get(est).noId));
  const instrucoes = [];

  for (let i = 1; i < estadosCaminho.length; i++) {
    const est = estadosCaminho[i];
    const estAnt = estadosCaminho[i - 1];
    const aresta = arestaUsada.get(est);
    const noAnt = infoEstado.get(estAnt).noId;
    const noProx = infoEstado.get(est).noId;

    const textoInstrucao =
      aresta && aresta.instrucao
        ? aresta.instrucao
        : `Siga de ${mapaPontos.get(noAnt).nome} até ${mapaPontos.get(noProx).nome}.`;

    instrucoes.push(textoInstrucao);
  }

  const distanciaTotal = distancias.get(estadoDestinoFinal);
  const tempoEstimadoMinutos = Math.max(1, Math.round(distanciaTotal / 70));

  return {
    sucesso: true,
    origem: mapaPontos.get(origemId),
    destino: mapaPontos.get(destinoId),
    distanciaTotal,
    tempoEstimadoMinutos,
    caminho: caminhoPontos,
    instrucoes,
    rotaAcessivel: somenteAcessivel,
  };
}

export default { calcularMenorCaminho, construirGrafo };

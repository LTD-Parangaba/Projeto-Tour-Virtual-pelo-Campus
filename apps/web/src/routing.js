/**
 * routing.js — Planejamento de Rota com Suporte Multi-Andar e Acessibilidade PCD
 *
 * Integra packages/core/dijkstra.js e grafo_parangaba_completo.json para calcular
 * rotas sequenciais em múltiplas etapas (etapas[] e trechosPorAndar[] suavizados
 * pela malha de corredores vetoriais).
 */

import LineString from 'ol/geom/LineString';
import { getLength } from 'ol/sphere';
import { calcularMenorCaminho } from '../../../packages/core/dijkstra.js';
import { NOMES_ANDARES } from './constants.js';

// ─── helpers de geometria plana (sem dependência de browser/node) ─────────────

export function distancia2D(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

function projetarNoSegmento(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const lenSq = dx * dx + dy * dy;

  if (lenSq === 0) {
    return { point: [a[0], a[1]], t: 0, dist: distancia2D(p, a) };
  }

  let t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));

  const point = [a[0] + t * dx, a[1] + t * dy];
  return { point, t, dist: distancia2D(p, point) };
}

function construirGrafoCorredores(linhas) {
  const arestasBrutas = [];
  const verticesUnicos = [];

  function registrarVertice(coord) {
    for (const v of verticesUnicos) {
      if (distancia2D(v, coord) < 0.6) {
        return v;
      }
    }
    verticesUnicos.push(coord);
    return coord;
  }

  linhas.forEach((coords) => {
    for (let i = 0; i < coords.length - 1; i++) {
      const a = registrarVertice(coords[i]);
      const b = registrarVertice(coords[i + 1]);
      if (distancia2D(a, b) > 0.2) {
        arestasBrutas.push([a, b]);
      }
    }
  });

  // Divide segmentos onde um corredor encontra o meio de outro corredor (junção em T)
  const arestasDivididas = [];
  arestasBrutas.forEach(([a, b]) => {
    const cortes = [
      { t: 0, point: a },
      { t: 1, point: b },
    ];

    verticesUnicos.forEach((v) => {
      if (distancia2D(v, a) < 0.6 || distancia2D(v, b) < 0.6) {
        return;
      }
      const proj = projetarNoSegmento(v, a, b);
      if (proj.dist <= 2.5 && proj.t > 0.03 && proj.t < 0.97) {
        cortes.push({ t: proj.t, point: proj.point });
      }
    });

    cortes.sort((c1, c2) => c1.t - c2.t);

    for (let i = 0; i < cortes.length - 1; i++) {
      const p1 = cortes[i].point;
      const p2 = cortes[i + 1].point;
      if (distancia2D(p1, p2) > 0.2) {
        arestasDivididas.push([p1, p2]);
      }
    }
  });

  const nos = [];
  const adj = [];
  const arestasFinais = [];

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

  arestasDivididas.forEach(([a, b]) => {
    const u = obterOuCriarNo(a);
    const v = obterOuCriarNo(b);
    const w = distancia2D(nos[u], nos[v]);
    if (u !== v) {
      adj[u].push({ to: v, w });
      adj[v].push({ to: u, w });
      arestasFinais.push([u, v]);
    }
  });

  // Fecha pequenas folgas de digitalização entre nós próximos
  for (let i = 0; i < nos.length; i++) {
    for (let j = i + 1; j < nos.length; j++) {
      const d = distancia2D(nos[i], nos[j]);
      if (d > 0.8 && d <= 2.2) {
        adj[i].push({ to: j, w: d });
        adj[j].push({ to: i, w: d });
        arestasFinais.push([i, j]);
      }
    }
  }

  return { nos, adj, arestasFinais };
}

function encontrarMelhorSnap(coord, nos, arestasFinais) {
  let melhor = null;
  arestasFinais.forEach(([u, v]) => {
    const proj = projetarNoSegmento(coord, nos[u], nos[v]);
    if (!melhor || proj.dist < melhor.dist) {
      melhor = { u, v, point: proj.point, dist: proj.dist };
    }
  });
  return melhor;
}

/**
 * Calcula o caminho mais curto dentro de um único andar usando os corredores vetoriais.
 * Retorna { coords, conectado }.
 */
export function calcularCaminhoNoAndar(origemCoord, destinoCoord, linhasCorredor) {
  if (!linhasCorredor || linhasCorredor.length === 0) {
    return { coords: [origemCoord, destinoCoord], conectado: false };
  }

  const { nos, adj, arestasFinais } = construirGrafoCorredores(linhasCorredor);
  if (nos.length === 0 || arestasFinais.length === 0) {
    return { coords: [origemCoord, destinoCoord], conectado: false };
  }

  const snapOrigem = encontrarMelhorSnap(origemCoord, nos, arestasFinais);
  const snapDestino = encontrarMelhorSnap(destinoCoord, nos, arestasFinais);
  if (!snapOrigem || !snapDestino) {
    return { coords: [origemCoord, destinoCoord], conectado: false };
  }

  const nosTemp = [...nos, snapOrigem.point, snapDestino.point];
  const adjTemp = adj.map((vizinhos) => [...vizinhos]);
  const idxStart = nosTemp.length - 2;
  const idxEnd = nosTemp.length - 1;
  adjTemp.push([], []);

  function ligarNoSnap(idxTemp, snap) {
    const dU = distancia2D(nosTemp[idxTemp], nosTemp[snap.u]);
    const dV = distancia2D(nosTemp[idxTemp], nosTemp[snap.v]);
    adjTemp[idxTemp].push({ to: snap.u, w: dU });
    adjTemp[snap.u].push({ to: idxTemp, w: dU });
    adjTemp[idxTemp].push({ to: snap.v, w: dV });
    adjTemp[snap.v].push({ to: idxTemp, w: dV });
  }

  ligarNoSnap(idxStart, snapOrigem);
  ligarNoSnap(idxEnd, snapDestino);

  const mesmoTrecho =
    (snapOrigem.u === snapDestino.u && snapOrigem.v === snapDestino.v) ||
    (snapOrigem.u === snapDestino.v && snapOrigem.v === snapDestino.u);

  if (mesmoTrecho) {
    const dDireta = distancia2D(snapOrigem.point, snapDestino.point);
    adjTemp[idxStart].push({ to: idxEnd, w: dDireta });
    adjTemp[idxEnd].push({ to: idxStart, w: dDireta });
  }

  const dist = new Array(nosTemp.length).fill(Infinity);
  const prev = new Array(nosTemp.length).fill(-1);
  const visitado = new Array(nosTemp.length).fill(false);
  dist[idxStart] = 0;

  for (let step = 0; step < nosTemp.length; step++) {
    let u = -1;
    for (let i = 0; i < nosTemp.length; i++) {
      if (!visitado[i] && (u === -1 || dist[i] < dist[u])) {
        u = i;
      }
    }
    if (u === -1 || u === idxEnd || dist[u] === Infinity) {
      break;
    }
    visitado[u] = true;

    adjTemp[u].forEach(({ to, w }) => {
      if (dist[u] + w < dist[to]) {
        dist[to] = dist[u] + w;
        prev[to] = u;
      }
    });
  }

  if (dist[idxEnd] === Infinity) {
    return {
      coords: [origemCoord, snapOrigem.point],
      conectado: false,
    };
  }

  const caminhoCorredor = [];
  let atual = idxEnd;
  while (atual !== -1) {
    caminhoCorredor.unshift(nosTemp[atual]);
    atual = prev[atual];
  }

  return {
    coords: [origemCoord, ...caminhoCorredor, destinoCoord],
    conectado: true,
  };
}

/**
 * Agrupa todos os nós do caminho do Dijkstra por pavimento e refina cada
 * segmento consecutivo usando a malha de corredores (segmentosCorredorPorAndar),
 * garantindo que a linha tracejada acompanhe curvas e esquinas da planta.
 */
function construirTrechosSuavizadosPorAndar(
  caminho,
  mapaPontos,
  origemCoord,
  destinoCoord,
  segmentosCorredorPorAndar
) {
  const sequenciasPorAndar = {};

  caminho.forEach((ponto, idx) => {
    const andar = ponto?.andar ?? ponto?.pavimento ?? 0;
    let coord = ponto.coord || (mapaPontos ? mapaPontos.get(ponto.id)?.coord : null);

    if (idx === 0 && origemCoord) {
      coord = origemCoord;
    } else if (idx === caminho.length - 1 && destinoCoord) {
      coord = destinoCoord;
    }

    if (!coord) {
      return;
    }

    if (!sequenciasPorAndar[andar]) {
      sequenciasPorAndar[andar] = [];
    }

    const lista = sequenciasPorAndar[andar];
    const ultima = lista[lista.length - 1];
    if (!ultima || distancia2D(ultima, coord) > 0.2) {
      lista.push(coord);
    }
  });

  const trechosPorAndar = {};

  Object.entries(sequenciasPorAndar).forEach(([andarStr, pontosAndar]) => {
    const andar = Number(andarStr);
    const linhasCorredor = segmentosCorredorPorAndar?.[andar];

    if (pontosAndar.length < 2) {
      trechosPorAndar[andar] = pontosAndar;
      return;
    }

    if (!linhasCorredor || linhasCorredor.length === 0) {
      trechosPorAndar[andar] = pontosAndar;
      return;
    }

    const coordsSuavizadas = [pontosAndar[0]];

    for (let i = 0; i < pontosAndar.length - 1; i++) {
      const a = pontosAndar[i];
      const b = pontosAndar[i + 1];
      const resSegmento = calcularCaminhoNoAndar(a, b, linhasCorredor);

      const trecho =
        resSegmento.conectado && resSegmento.coords.length > 1 ? resSegmento.coords : [a, b];

      for (let j = 1; j < trecho.length; j++) {
        const pt = trecho[j];
        const prev = coordsSuavizadas[coordsSuavizadas.length - 1];
        if (!prev || distancia2D(prev, pt) > 0.15) {
          coordsSuavizadas.push(pt);
        }
      }
    }

    trechosPorAndar[andar] = coordsSuavizadas;
  });

  return trechosPorAndar;
}

// ─── integração com dijkstra.js ───────────────────────────────────────────────

function dijkstraParaEtapas(resultadoDijkstra, mapaPontos, modoPCD, nomeOrigem, nomeDestino) {
  if (!resultadoDijkstra.sucesso) {
    return { etapas: [], conectado: false, erro: resultadoDijkstra.mensagemErro };
  }

  const caminho = resultadoDijkstra.caminho;
  if (!caminho || caminho.length === 0) {
    return { etapas: [], conectado: false, erro: 'Rota sem pontos calculados.' };
  }

  const etapas = [];
  let andarAtual = caminho[0]?.andar ?? caminho[0]?.pavimento ?? 0;

  let segmentoInicio = caminho[0];
  for (let i = 1; i < caminho.length; i++) {
    const ponto = caminho[i];
    const andarPonto = ponto?.andar ?? ponto?.pavimento ?? andarAtual;

    if (andarPonto !== andarAtual) {
      const pontoAnterior = caminho[i - 1];
      const nomeAndarAtual = NOMES_ANDARES[andarAtual] || `${andarAtual}º Andar`;

      etapas.push({
        andar: andarAtual,
        titulo: `Siga pelo ${nomeAndarAtual}`,
        detalhe: `De ${segmentoInicio.nome || nomeOrigem} até ${pontoAnterior.nome || ponto.nome}`,
        coord: pontoAnterior.coord || (mapaPontos ? mapaPontos.get(pontoAnterior.id)?.coord : null),
        conectado: true,
      });

      const direcao = andarPonto > andarAtual ? 'Suba' : 'Desça';
      const nomeAndarProximo = NOMES_ANDARES[andarPonto] || `${andarPonto}º Andar`;
      etapas.push({
        andar: andarPonto,
        titulo: `${direcao} para o ${nomeAndarProximo}`,
        detalhe: `Use ${pontoAnterior.nome || ponto.nome}`,
        coord: ponto.coord || (mapaPontos ? mapaPontos.get(ponto.id)?.coord : null),
        conectado: true,
      });

      andarAtual = andarPonto;
      segmentoInicio = ponto;
    }
  }

  const ultimo = caminho[caminho.length - 1];
  const nomeAndarFinal = NOMES_ANDARES[andarAtual] || `${andarAtual}º Andar`;
  etapas.push({
    andar: andarAtual,
    titulo: `Chegada em ${ultimo.nome || nomeDestino}`,
    detalhe: nomeAndarFinal,
    coord: ultimo.coord || (mapaPontos ? mapaPontos.get(ultimo.id)?.coord : null),
    conectado: true,
  });

  return { etapas, conectado: true, erro: null };
}

// ─── API pública ──────────────────────────────────────────────────────────────

export function planejarRotaCompleta({
  origem,
  destino,
  modoPCD,
  dadosCampus,
  segmentosCorredorPorAndar,
  catalogoLocais,
  transicoesVerticais = [],
}) {
  // ── MODO DIJKSTRA (C1) ─────────────────────────────────────────────────────
  if (dadosCampus && origem.id && destino.id) {
    const resultadoDijkstra = calcularMenorCaminho(
      dadosCampus,
      origem.id,
      destino.id,
      Boolean(modoPCD)
    );

    if (!resultadoDijkstra.sucesso) {
      const erroMsg = modoPCD
        ? `Não foi encontrada uma rota acessível (PCD) entre "${origem.rotulo || origem.id}" e "${destino.rotulo || destino.id}". ${resultadoDijkstra.mensagemErro || ''}`
        : resultadoDijkstra.mensagemErro || 'Não foi possível traçar uma rota.';

      return {
        origem,
        destino,
        modoPCD,
        etapas: [],
        trechosPorAndar: {},
        transicao: null,
        direcao: '',
        metros: 0,
        minutos: 0,
        passos: [],
        sucesso: false,
        erro: erroMsg,
      };
    }

    const mapaPontos = new Map((dadosCampus.pontos || []).map((p) => [p.id, p]));

    const { etapas, conectado, erro } = dijkstraParaEtapas(
      resultadoDijkstra,
      mapaPontos,
      modoPCD,
      origem.rotulo || origem.nome || origem.id,
      destino.rotulo || destino.nome || destino.id
    );

    if (!conectado) {
      return {
        origem,
        destino,
        modoPCD,
        etapas: [],
        trechosPorAndar: {},
        transicao: null,
        direcao: '',
        metros: 0,
        minutos: 0,
        passos: [],
        sucesso: false,
        erro: erro || 'Rota desconectada: não foi possível traçar um caminho contínuo.',
      };
    }

    const distanciaTotal = resultadoDijkstra.distanciaTotal ?? 0;
    const metros = Math.max(8, Math.round(distanciaTotal));
    const minutos = Math.max(1, Math.ceil(metros / (modoPCD ? 45 : 65)));

    const caminho = resultadoDijkstra.caminho || [];
    let transicaoEscolhida = null;
    let direcao = '';
    if (origem.andar !== destino.andar) {
      direcao = destino.andar > origem.andar ? 'Suba' : 'Desça';
      for (let i = 1; i < caminho.length; i++) {
        const andarAnterior = caminho[i - 1]?.andar ?? caminho[i - 1]?.pavimento;
        const andarAtual = caminho[i]?.andar ?? caminho[i]?.pavimento;
        if (andarAnterior !== andarAtual) {
          transicaoEscolhida = caminho[i - 1];
          break;
        }
      }
    }

    const trechosPorAndar = construirTrechosSuavizadosPorAndar(
      caminho,
      mapaPontos,
      origem.coord,
      destino.coord,
      segmentosCorredorPorAndar
    );

    const passos = etapas.map((e) => ({
      andar: e.andar,
      titulo: e.titulo,
      detalhe: e.detalhe,
      coord: e.coord,
    }));

    return {
      origem,
      destino,
      modoPCD,
      etapas,
      trechosPorAndar,
      transicao: transicaoEscolhida,
      direcao,
      metros,
      minutos,
      passos,
      sucesso: true,
      erro: null,
    };
  }

  // ── MODO LEGADO (corredores vetoriais) ─────────────────────────────────────
  const etapas = [];
  const trechosPorAndar = {};
  let transicaoEscolhida = null;
  let direcao = '';
  let metrosTotais = 0;
  const passos = [];

  if (origem.andar === destino.andar) {
    const resultado = calcularCaminhoNoAndar(
      origem.coord,
      destino.coord,
      segmentosCorredorPorAndar?.[destino.andar]
    );

    if (resultado.conectado && resultado.coords.length > 1) {
      trechosPorAndar[destino.andar] = resultado.coords;
      metrosTotais = getLength(new LineString(resultado.coords));
    }

    const conectado = resultado.conectado;
    const nomeAndar = NOMES_ANDARES[origem.andar] || `${origem.andar}º Andar`;

    etapas.push(
      {
        andar: origem.andar,
        titulo: `Saia de ${origem.rotulo}`,
        detalhe: `Siga pelo corredor do ${nomeAndar}`,
        coord: origem.coord,
        conectado,
      },
      {
        andar: destino.andar,
        titulo: `Chegada em ${destino.rotulo}`,
        detalhe: destino.nome,
        coord: destino.coord,
        conectado,
      }
    );

    if (!conectado) {
      return {
        origem,
        destino,
        modoPCD,
        etapas,
        trechosPorAndar,
        transicao: null,
        direcao: '',
        metros: 0,
        minutos: 0,
        passos: etapas.map((e) => ({
          andar: e.andar,
          titulo: e.titulo,
          detalhe: e.detalhe,
          coord: e.coord,
        })),
        sucesso: false,
        erro: 'Rota desconectada: não foi possível encontrar caminho contínuo pelos corredores.',
      };
    }

    passos.push(
      {
        andar: origem.andar,
        titulo: `Saia de ${origem.rotulo}`,
        detalhe: `Siga pelo corredor do ${nomeAndar}`,
        coord: origem.coord,
      },
      {
        andar: destino.andar,
        titulo: `Chegada em ${destino.rotulo}`,
        detalhe: destino.nome,
        coord: destino.coord,
      }
    );
  } else {
    direcao = destino.andar > origem.andar ? 'Suba' : 'Desça';

    const baseConectores =
      transicoesVerticais.length > 0
        ? transicoesVerticais
        : (catalogoLocais || [])
            .filter(
              (item) =>
                (item.andar === origem.andar || item.andar === destino.andar) &&
                (item.tipo === 'elevador' ||
                  item.tipo === 'escada' ||
                  item.tipo === 'rampa_elevador')
            )
            .map((item) => ({
              id: item.id,
              rotulo: item.rotulo,
              coord: item.coord,
              andares: [origem.andar, destino.andar],
              acessivelPCD: item.tipo === 'elevador' || item.tipo === 'rampa_elevador',
            }));

    const candidatas = baseConectores.filter(
      (t) =>
        t.andares.includes(origem.andar) &&
        t.andares.includes(destino.andar) &&
        (!modoPCD || t.acessivelPCD)
    );

    if (candidatas.length === 0) {
      const erroMsg = modoPCD
        ? `Não existe rota acessível (PCD) entre "${origem.rotulo}" e "${destino.rotulo}": nenhum elevador ou rampa conecta os andares ${origem.andar} e ${destino.andar}.`
        : `Nenhuma transição vertical disponível entre os andares ${origem.andar} e ${destino.andar}.`;

      return {
        origem,
        destino,
        modoPCD,
        etapas: [],
        trechosPorAndar: {},
        transicao: null,
        direcao,
        metros: 0,
        minutos: 0,
        passos: [],
        sucesso: false,
        erro: erroMsg,
      };
    }

    let melhorOpcao = null;
    for (const candidata of candidatas) {
      const resSaida = calcularCaminhoNoAndar(
        origem.coord,
        candidata.coord,
        segmentosCorredorPorAndar?.[origem.andar]
      );
      const resChegada = calcularCaminhoNoAndar(
        candidata.coord,
        destino.coord,
        segmentosCorredorPorAndar?.[destino.andar]
      );

      const penalidadeDesconexao =
        (resSaida.conectado ? 0 : 10000) + (resChegada.conectado ? 0 : 10000);
      const custo =
        getLength(new LineString(resSaida.coords)) +
        getLength(new LineString(resChegada.coords)) +
        penalidadeDesconexao;

      if (!melhorOpcao || custo < melhorOpcao.custo) {
        melhorOpcao = {
          transicao: candidata,
          custo,
          trechoSaida: resSaida.coords,
          trechoChegada: resChegada.coords,
          saidaConectada: resSaida.conectado,
          chegadaConectada: resChegada.conectado,
        };
      }
    }

    transicaoEscolhida = melhorOpcao.transicao;

    if (!melhorOpcao.saidaConectada || !melhorOpcao.chegadaConectada) {
      return {
        origem,
        destino,
        modoPCD,
        etapas: [],
        trechosPorAndar: {},
        transicao: transicaoEscolhida,
        direcao,
        metros: 0,
        minutos: 0,
        passos: [],
        sucesso: false,
        erro: 'Rota desconectada: corredores insuficientes para ligar os pontos à transição vertical.',
      };
    }

    if (melhorOpcao.trechoSaida.length > 1) {
      trechosPorAndar[origem.andar] = melhorOpcao.trechoSaida;
    }
    if (melhorOpcao.trechoChegada.length > 1) {
      trechosPorAndar[destino.andar] = melhorOpcao.trechoChegada;
    }

    const diferencaAndares = Math.abs(destino.andar - origem.andar);
    metrosTotais =
      getLength(new LineString(melhorOpcao.trechoSaida)) +
      getLength(new LineString(melhorOpcao.trechoChegada)) +
      diferencaAndares * 12;

    const nomeAndarOrigem = NOMES_ANDARES[origem.andar] || `${origem.andar}º Andar`;
    const nomeAndarDestino = NOMES_ANDARES[destino.andar] || `${destino.andar}º Andar`;

    etapas.push(
      {
        andar: origem.andar,
        titulo: `Vá até ${transicaoEscolhida.rotulo}`,
        detalhe: `No ${nomeAndarOrigem}, saindo de ${origem.rotulo}`,
        coord: transicaoEscolhida.coord,
        conectado: true,
      },
      {
        andar: destino.andar,
        titulo: `${direcao} para o ${nomeAndarDestino}`,
        detalhe: `Use ${transicaoEscolhida.rotulo}`,
        coord: transicaoEscolhida.coord,
        conectado: true,
      },
      {
        andar: destino.andar,
        titulo: `Siga até ${destino.rotulo}`,
        detalhe: destino.nome,
        coord: destino.coord,
        conectado: true,
      }
    );

    passos.push(
      {
        andar: origem.andar,
        titulo: `Vá até ${transicaoEscolhida.rotulo}`,
        detalhe: `No ${nomeAndarOrigem}, saindo de ${origem.rotulo}`,
        coord: transicaoEscolhida.coord,
      },
      {
        andar: destino.andar,
        titulo: `${direcao} para o ${nomeAndarDestino}`,
        detalhe: `Use ${transicaoEscolhida.rotulo}`,
        coord: transicaoEscolhida.coord,
      },
      {
        andar: destino.andar,
        titulo: `Siga até ${destino.rotulo}`,
        detalhe: destino.nome,
        coord: destino.coord,
      }
    );
  }

  const metros = Math.max(8, Math.round(metrosTotais));
  const minutos = Math.max(1, Math.ceil(metros / (modoPCD ? 45 : 65)));

  return {
    origem,
    destino,
    transicao: transicaoEscolhida,
    etapas,
    trechosPorAndar,
    direcao,
    modoPCD,
    metros,
    minutos,
    passos,
    sucesso: true,
    erro: null,
  };
}

import LineString from 'ol/geom/LineString';
import { getLength } from 'ol/sphere';
import { NOMES_ANDARES } from './constants.js';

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

  // Fecha apenas pequenas folgas de digitalização entre nós muito próximos
  for (let i = 0; i < nos.length; i++) {
    for (let j = i + 1; j < nos.length; j++) {
      const d = distancia2D(nos[i], nos[j]);
      if (d > 0.8 && d <= 1.8) {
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
    // Sem caminho contínuo no grafo: conecta cada ponta ao seu snap mais próximo sem puxar reta longa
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

function avaliarTransicao(transicao, origem, destino, segmentosCorredorPorAndar) {
  const resSaida = calcularCaminhoNoAndar(
    origem.coord,
    transicao.coord,
    segmentosCorredorPorAndar[origem.andar]
  );
  const resChegada = calcularCaminhoNoAndar(
    transicao.coord,
    destino.coord,
    segmentosCorredorPorAndar[destino.andar]
  );

  const penalidadeDesconexao =
    (resSaida.conectado ? 0 : 10000) + (resChegada.conectado ? 0 : 10000);
  const custo =
    getLength(new LineString(resSaida.coords)) +
    getLength(new LineString(resChegada.coords)) +
    penalidadeDesconexao;

  return {
    custo,
    trechoSaida: resSaida.coords,
    trechoChegada: resChegada.coords,
  };
}

export function planejarRotaCompleta({
  origem,
  destino,
  modoPCD,
  segmentosCorredorPorAndar,
  catalogoLocais,
  transicoesVerticais = [],
}) {
  const trechosPorAndar = {};
  let transicaoEscolhida = null;
  let direcao = '';
  let metrosTotais = 0;
  const passos = [];

  if (origem.andar === destino.andar) {
    const { coords } = calcularCaminhoNoAndar(
      origem.coord,
      destino.coord,
      segmentosCorredorPorAndar[destino.andar]
    );
    trechosPorAndar[destino.andar] = coords;
    metrosTotais = getLength(new LineString(coords));

    passos.push(
      {
        andar: origem.andar,
        titulo: `Saia de ${origem.rotulo}`,
        detalhe: `Siga pelo corredor do ${NOMES_ANDARES[origem.andar] || `${origem.andar}º Andar`}`,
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
        : catalogoLocais
            .filter(
              (item) =>
                (item.andar === origem.andar || item.andar === destino.andar) &&
                (item.tipo === 'elevador' || item.tipo === 'escada')
            )
            .map((item) => ({
              id: item.id,
              rotulo: item.rotulo,
              coord: item.coord,
              andares: [origem.andar, destino.andar],
              acessivelPCD: item.tipo === 'elevador',
            }));

    const candidatas = baseConectores.filter(
      (t) =>
        t.andares.includes(origem.andar) &&
        t.andares.includes(destino.andar) &&
        (!modoPCD || t.acessivelPCD)
    );

    const listaAvaliacao = candidatas.length > 0 ? candidatas : baseConectores;
    let melhorOpcao = null;

    for (const candidata of listaAvaliacao) {
      const avaliada = avaliarTransicao(candidata, origem, destino, segmentosCorredorPorAndar);
      if (!melhorOpcao || avaliada.custo < melhorOpcao.custo) {
        melhorOpcao = { transicao: candidata, ...avaliada };
      }
    }

    transicaoEscolhida = melhorOpcao?.transicao || {
      rotulo: modoPCD ? 'Elevador Central' : 'Escada Central',
      coord: destino.coord,
    };

    const trechoSaida =
      melhorOpcao?.trechoSaida ||
      calcularCaminhoNoAndar(
        origem.coord,
        transicaoEscolhida.coord,
        segmentosCorredorPorAndar[origem.andar]
      ).coords;
    const trechoChegada =
      melhorOpcao?.trechoChegada ||
      calcularCaminhoNoAndar(
        transicaoEscolhida.coord,
        destino.coord,
        segmentosCorredorPorAndar[destino.andar]
      ).coords;

    trechosPorAndar[origem.andar] = trechoSaida;
    trechosPorAndar[destino.andar] = trechoChegada;

    const diferencaAndares = Math.abs(destino.andar - origem.andar);
    metrosTotais =
      getLength(new LineString(trechoSaida)) +
      getLength(new LineString(trechoChegada)) +
      diferencaAndares * 12;

    passos.push(
      {
        andar: origem.andar,
        titulo: `Vá até ${transicaoEscolhida.rotulo}`,
        detalhe: `No ${NOMES_ANDARES[origem.andar]}, saindo de ${origem.rotulo}`,
        coord: transicaoEscolhida.coord,
      },
      {
        andar: destino.andar,
        titulo: `${direcao} para o ${NOMES_ANDARES[destino.andar]}`,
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
    trechosPorAndar,
    direcao,
    modoPCD,
    metros,
    minutos,
    passos,
  };
}

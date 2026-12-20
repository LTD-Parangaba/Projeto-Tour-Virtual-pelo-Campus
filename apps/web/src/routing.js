import { calcularMenorCaminho, NOS_ESCADA_CONHECIDOS } from '../../../packages/core/dijkstra.js';
import { NOMES_ANDARES } from './constants.js';

const ALIAS_ENTRADA_LEGADO = new Set(['ENTRADA', 'PAR-T-ENTRADA', 'PORTARIA_PRINCIPAL']);

function obterNomeAndar(andar) {
  return NOMES_ANDARES[andar] || `${andar}º Andar`;
}

function obterRotuloNo(no) {
  if (no?.id === 'PAR-T-PORTARIA') {
    return 'Entrada Principal';
  }
  return no?.rotulo || no?.nome || no?.id || 'Local';
}

function obterAndarNo(no) {
  if (typeof no?.andar === 'number') {
    return no.andar;
  }
  if (typeof no?.pavimento === 'number') {
    return no.pavimento;
  }
  return 0;
}

function ehNoEscada(no) {
  if (!no) {
    return false;
  }
  return (
    NOS_ESCADA_CONHECIDOS.has(no.id) ||
    no.tipo === 'escada' ||
    no.acessivel_pcd === false ||
    no.acessivel === false
  );
}

function resolverIdNo(pontoOuId, mapaPontos) {
  const idBruto = typeof pontoOuId === 'string' ? pontoOuId : pontoOuId?.id;
  if (!idBruto) {
    return null;
  }
  if (mapaPontos.has(idBruto)) {
    return idBruto;
  }

  const upper = String(idBruto).trim().toUpperCase();
  if (ALIAS_ENTRADA_LEGADO.has(upper) && mapaPontos.has('PAR-T-PORTARIA')) {
    return 'PAR-T-PORTARIA';
  }

  for (const ponto of mapaPontos.values()) {
    if (ponto.id?.toUpperCase() === upper) {
      return ponto.id;
    }
    if (ponto.slugQrcode && ponto.slugQrcode.toUpperCase() === upper) {
      return ponto.id;
    }
    if (ponto.slug_qrcode && ponto.slug_qrcode.toUpperCase() === upper) {
      return ponto.id;
    }
  }

  return idBruto;
}

const cacheMapaPontos = new WeakMap();
const cacheMapaDistancias = new WeakMap();

function obterMapaPontosSeguro(pontos) {
  let mapa = cacheMapaPontos.get(pontos);
  if (!mapa) {
    mapa = new Map();
    for (const p of pontos) {
      if (p && typeof p.id === 'string' && p.id.length > 0) {
        mapa.set(p.id, p);
      }
    }
    cacheMapaPontos.set(pontos, mapa);
  }
  return mapa;
}

function construirMapaDistanciasArestas(conexoes) {
  const cached = cacheMapaDistancias.get(conexoes);
  if (cached) {
    return cached;
  }
  const mapa = new Map();
  for (const c of conexoes) {
    if (!c || !c.origem || !c.destino) {
      continue;
    }
    const dist = Number(c.distancia ?? c.metros ?? 0);
    if (!Number.isFinite(dist)) {
      continue;
    }
    const chaveDireta = `${c.origem}->${c.destino}`;
    if (!mapa.has(chaveDireta) || dist < mapa.get(chaveDireta)) {
      mapa.set(chaveDireta, dist);
    }
    const chaveReversa = `${c.destino}->${c.origem}`;
    if (!mapa.has(chaveReversa) || dist < mapa.get(chaveReversa)) {
      mapa.set(chaveReversa, dist);
    }
  }
  cacheMapaDistancias.set(conexoes, mapa);
  return mapa;
}

function anexarCoordenadasSemDuplicar(destino, trecho) {
  for (const coord of trecho) {
    if (!Array.isArray(coord) || coord.length < 2) {
      continue;
    }
    const ultimo = destino[destino.length - 1];
    if (ultimo && ultimo[0] === coord[0] && ultimo[1] === coord[1]) {
      continue;
    }
    destino.push(coord);
  }
}

function extrairCoordsSegmento(nosSegmento, geometriasCorredor) {
  const coords = [];
  if (nosSegmento.length === 0) {
    return coords;
  }

  if (nosSegmento.length === 1) {
    if (Array.isArray(nosSegmento[0].coord)) {
      coords.push(nosSegmento[0].coord);
    }
    return coords;
  }

  for (let i = 0; i < nosSegmento.length - 1; i += 1) {
    const a = nosSegmento[i];
    const b = nosSegmento[i + 1];
    const trechoCorredor = geometriasCorredor?.get(`${a.id}->${b.id}`);

    if (Array.isArray(trechoCorredor) && trechoCorredor.length >= 2) {
      anexarCoordenadasSemDuplicar(coords, trechoCorredor);
    } else {
      const fallback = [];
      if (Array.isArray(a.coord)) {
        fallback.push(a.coord);
      }
      if (Array.isArray(b.coord)) {
        fallback.push(b.coord);
      }
      anexarCoordenadasSemDuplicar(coords, fallback);
    }
  }

  return coords;
}

function rotuloAcessoVertical(noTransicao) {
  const tipo = String(noTransicao?.tipo || '').toLowerCase();
  const rotuloLower = String(obterRotuloNo(noTransicao)).toLowerCase();
  if (tipo === 'elevador' || rotuloLower.includes('elevador')) {
    return { tipoIcone: 'pcd', substantivo: 'no elevador' };
  }
  if (tipo === 'rampa' || tipo === 'rampa_elevador' || rotuloLower.includes('rampa')) {
    return { tipoIcone: 'pcd', substantivo: 'na rampa' };
  }
  return { tipoIcone: 'stairs', substantivo: 'na escada' };
}

function dividirCaminhoEmSegmentosPorAndar(caminho, instrucoes, mapaDistancias) {
  const segmentosBrutos = [];

  let segAtual = {
    andar: obterAndarNo(caminho[0]),
    nos: [caminho[0]],
    instrucoes: [],
    metros: 0,
    metrosTransicaoSaida: 0,
  };

  for (let i = 1; i < caminho.length; i += 1) {
    const noAnterior = caminho[i - 1];
    const noAtual = caminho[i];
    const andarAnterior = obterAndarNo(noAnterior);
    const andarAtual = obterAndarNo(noAtual);
    const distAresta = mapaDistancias.get(`${noAnterior.id}->${noAtual.id}`) ?? 0;
    const instrucaoAresta = instrucoes[i - 1] || '';

    if (andarAtual === andarAnterior) {
      segAtual.nos.push(noAtual);
      segAtual.metros += distAresta;
      if (instrucaoAresta) {
        segAtual.instrucoes.push(instrucaoAresta);
      }
    } else {
      segAtual.metrosTransicaoSaida = distAresta;
      if (instrucaoAresta) {
        segAtual.instrucoes.push(instrucaoAresta);
      }
      segmentosBrutos.push(segAtual);
      segAtual = {
        andar: andarAtual,
        nos: [noAtual],
        instrucoes: [],
        metros: 0,
        metrosTransicaoSaida: 0,
      };
    }
  }

  segmentosBrutos.push(segAtual);

  // Colapsa passagens puramente verticais sem deslocamento horizontal em andares intermediários
  // (ex.: Térreo -> 1º -> 2º diretamente pela mesma escada/rampa sem caminhar no 1º andar)
  const segmentos = [];
  for (let i = 0; i < segmentosBrutos.length; i += 1) {
    const seg = segmentosBrutos[i];
    const ehIntermediario = i > 0 && i < segmentosBrutos.length - 1;
    if (ehIntermediario && seg.nos.length === 1 && segmentos.length > 0) {
      const anterior = segmentos[segmentos.length - 1];
      anterior.metrosTransicaoSaida += seg.metros + seg.metrosTransicaoSaida;
      if (seg.instrucoes.length > 0) {
        anterior.instrucoes.push(...seg.instrucoes);
      }
      continue;
    }
    segmentos.push(seg);
  }

  return segmentos;
}

function construirEtapasSequenciais(segmentos, geometriasCorredor, origemRef, destinoRef) {
  const etapas = [];
  const transicoes = [];

  for (let i = 0; i < segmentos.length; i += 1) {
    const seg = segmentos[i];
    const proxSeg = segmentos[i + 1] || null;
    const ehUltima = !proxSeg;
    const origemNo = seg.nos[0];
    const destinoNo = seg.nos[seg.nos.length - 1];
    const nomeAndarAtual = obterNomeAndar(seg.andar);
    const coords = extrairCoordsSegmento(seg.nos, geometriasCorredor);
    const metrosEtapa = Math.round(seg.metros + (proxSeg ? seg.metrosTransicaoSaida : 0));

    let transicao = null;
    let titulo = '';
    let detalhe = '';
    let textoBotaoProximo = 'Finalizar rota';
    let iconeBotaoProximo = 'check';
    let proximoAndar = null;
    let direcaoVertical = '';

    if (proxSeg) {
      proximoAndar = proxSeg.andar;
      const nomeProximoAndar = obterNomeAndar(proximoAndar);
      const subindo = proximoAndar > seg.andar;
      direcaoVertical = subindo ? 'Suba' : 'Desça';
      const verboInfinitivo = subindo ? 'Subir' : 'Descer';
      const rotuloTransicao = obterRotuloNo(destinoNo);
      const { tipoIcone, substantivo } = rotuloAcessoVertical(destinoNo);

      transicao = {
        id: destinoNo.id,
        rotulo: rotuloTransicao,
        nome: destinoNo.nome || rotuloTransicao,
        tipo: destinoNo.tipo || '',
        acessivelPCD: !ehNoEscada(destinoNo),
        coord: destinoNo.coord,
        andarOrigem: seg.andar,
        andarDestino: proximoAndar,
        proximoNoId: proxSeg.nos[0]?.id || null,
        direcao: direcaoVertical,
      };
      transicoes.push(transicao);

      const prefixo = i === 0 ? `Saindo de ${obterRotuloNo(origemRef)}` : `No ${nomeAndarAtual}`;
      if (i === 0 && seg.nos.length === 1) {
        titulo = `Você está em ${rotuloTransicao}`;
        detalhe = `${direcaoVertical} por ${rotuloTransicao} até o ${nomeProximoAndar} para seguir o trajeto.`;
      } else {
        titulo = `Siga até ${rotuloTransicao}`;
        detalhe = `${prefixo}, vá até ${rotuloTransicao} e ${direcaoVertical.toLowerCase()} para o ${nomeProximoAndar}.`;
      }
      textoBotaoProximo = `Cheguei ${substantivo} · ${verboInfinitivo} ao ${nomeProximoAndar}`;
      iconeBotaoProximo = tipoIcone;
    } else if (segmentos.length === 1 && origemNo.id === destinoNo.id) {
      titulo = `Você já está em ${obterRotuloNo(destinoRef)}`;
      detalhe = destinoRef?.nome || obterRotuloNo(destinoRef);
    } else if (segmentos.length === 1) {
      titulo = `Siga até ${obterRotuloNo(destinoRef)}`;
      detalhe = `Saindo de ${obterRotuloNo(origemRef)} pelo corredor do ${nomeAndarAtual} até ${destinoRef?.nome || obterRotuloNo(destinoRef)}.`;
    } else if (seg.nos.length === 1) {
      titulo = `Chegada em ${obterRotuloNo(destinoRef)}`;
      detalhe = `Ao chegar ao ${nomeAndarAtual}, você estará em ${destinoRef?.nome || obterRotuloNo(destinoRef)}.`;
    } else {
      const noEntradaAndar = obterRotuloNo(origemNo);
      titulo = `No ${nomeAndarAtual}: siga até ${obterRotuloNo(destinoRef)}`;
      detalhe = `Ao chegar por ${noEntradaAndar}, siga pelo corredor até ${destinoRef?.nome || obterRotuloNo(destinoRef)}.`;
    }

    etapas.push({
      indice: i,
      andar: seg.andar,
      nomeAndar: nomeAndarAtual,
      origemNo,
      destinoNo,
      nos: seg.nos,
      nosIds: seg.nos.map((n) => n.id),
      coords,
      metros: metrosEtapa,
      instrucoes: seg.instrucoes,
      ehTransicaoVertical: Boolean(transicao),
      ehFinal: ehUltima,
      transicao,
      proximoAndar,
      direcaoVertical,
      titulo,
      detalhe,
      coordFoco: transicao ? transicao.coord : destinoNo.coord,
      textoBotaoProximo,
      iconeBotaoProximo,
    });
  }

  return { etapas, transicoes };
}

/**
 * Planeja uma rota completa multi-etapas utilizando o motor canônico `packages/core/dijkstra.js`
 * sobre o grafo unificado do campus (ex.: `grafo_parangaba_completo.json`).
 *
 * - Suporta múltiplas transições verticais e revisitas ao mesmo pavimento (`etapas[]`).
 * - Quando `modoPCD === true`, bloqueia rigorosamente qualquer uso de escadas e retorna
 *   `{ sucesso: false, codigoErro: 'SEM_ROTA_PCD' }` sem fallback inseguro.
 *
 * @param {object} opcoes
 * @param {object} opcoes.origem Ponto de origem ({ id, rotulo, nome, andar, coord })
 * @param {object} opcoes.destino Ponto de destino ({ id, rotulo, nome, andar, coord })
 * @param {boolean} [opcoes.modoPCD=false] Restrição estrita para rotas livres de escadas
 * @param {{ pontos: Array<object>, conexoes: Array<object> }} opcoes.grafoCampus Grafo completo do campus
 * @param {Map<string, Array<Array<number>>>|null} [opcoes.geometriasCorredor=null] Geometrias de corredores por aresta
 * @returns {object} Contrato estruturado da rota planejada ou erro explícito
 */
export function planejarRotaCompleta({
  origem,
  destino,
  modoPCD = false,
  grafoCampus,
  geometriasCorredor = null,
}) {
  const somenteAcessivel = Boolean(modoPCD);

  if (!origem || !destino) {
    return {
      sucesso: false,
      codigoErro: 'PARAMETROS_INVALIDOS',
      mensagemErro: 'Selecione um ponto de origem e um destino válidos.',
      origem,
      destino,
      modoPCD: somenteAcessivel,
      etapas: [],
      passos: [],
      transicoes: [],
      metros: 0,
      minutos: 0,
    };
  }

  if (
    !grafoCampus ||
    !Array.isArray(grafoCampus.pontos) ||
    !Array.isArray(grafoCampus.conexoes) ||
    grafoCampus.conexoes.length === 0
  ) {
    return {
      sucesso: false,
      codigoErro: 'GRAFO_INDISPONIVEL',
      mensagemErro: 'O grafo de rotas deste campus ainda não está disponível.',
      origem,
      destino,
      modoPCD: somenteAcessivel,
      etapas: [],
      passos: [],
      transicoes: [],
      metros: 0,
      minutos: 0,
    };
  }

  const mapaPontos = obterMapaPontosSeguro(grafoCampus.pontos);
  const pontosLimpos =
    mapaPontos.size === grafoCampus.pontos.length
      ? grafoCampus.pontos
      : Array.from(mapaPontos.values());
  const grafoNormalizado =
    pontosLimpos === grafoCampus.pontos
      ? grafoCampus
      : { pontos: pontosLimpos, conexoes: grafoCampus.conexoes };

  const origemId = resolverIdNo(origem, mapaPontos);
  const destinoId = resolverIdNo(destino, mapaPontos);

  const resultado = calcularMenorCaminho(grafoNormalizado, origemId, destinoId, somenteAcessivel);

  if (!resultado.sucesso) {
    return {
      sucesso: false,
      codigoErro: somenteAcessivel ? 'SEM_ROTA_PCD' : 'SEM_ROTA',
      mensagemErro:
        resultado.mensagemErro ||
        (somenteAcessivel
          ? 'Não foi encontrada uma rota 100% livre de escadas até este destino.'
          : 'Não foi possível traçar uma rota entre os pontos selecionados.'),
      origem,
      destino,
      modoPCD: somenteAcessivel,
      etapas: [],
      passos: [],
      transicoes: [],
      metros: 0,
      minutos: 0,
    };
  }

  // Barreira defensiva: garante invariante absoluta de zero escada em transições verticais no modo PCD
  if (somenteAcessivel) {
    for (let i = 1; i < resultado.caminho.length; i += 1) {
      const ant = resultado.caminho[i - 1];
      const atual = resultado.caminho[i];
      if (obterAndarNo(ant) !== obterAndarNo(atual) && (ehNoEscada(ant) || ehNoEscada(atual))) {
        return {
          sucesso: false,
          codigoErro: 'SEM_ROTA_PCD',
          mensagemErro: 'Não foi encontrada uma rota 100% livre de escadas até este destino.',
          origem,
          destino,
          modoPCD: true,
          etapas: [],
          passos: [],
          transicoes: [],
          metros: 0,
          minutos: 0,
        };
      }
    }
  }

  const mapaDistancias = construirMapaDistanciasArestas(grafoCampus.conexoes);
  const segmentos = dividirCaminhoEmSegmentosPorAndar(
    resultado.caminho,
    resultado.instrucoes || [],
    mapaDistancias
  );

  const origemResolvida = mapaPontos.get(origemId) || (typeof origem === 'object' ? origem : {});
  const destinoResolvido =
    mapaPontos.get(destinoId) || (typeof destino === 'object' ? destino : {});
  const origemFinal =
    typeof origem === 'object' && origem !== null
      ? { ...origemResolvida, ...origem, id: origemId }
      : { ...origemResolvida, id: origemId };
  const destinoFinal =
    typeof destino === 'object' && destino !== null
      ? { ...destinoResolvido, ...destino, id: destinoId }
      : { ...destinoResolvido, id: destinoId };

  const { etapas, transicoes } = construirEtapasSequenciais(
    segmentos,
    geometriasCorredor,
    origemFinal,
    destinoFinal
  );

  const distanciaTotal = Number(resultado.distanciaTotal ?? 0);
  const metros = distanciaTotal === 0 ? 0 : Math.max(1, Math.round(distanciaTotal));
  const minutos = metros === 0 ? 0 : Math.max(1, Math.ceil(metros / (somenteAcessivel ? 45 : 65)));

  const passos = etapas.map((etapa) => ({
    etapaIdx: etapa.indice,
    andar: etapa.andar,
    titulo: etapa.titulo,
    detalhe: etapa.detalhe,
    coord: etapa.coordFoco,
    ehTransicaoVertical: etapa.ehTransicaoVertical,
    textoBotaoProximo: etapa.textoBotaoProximo,
  }));

  return {
    sucesso: true,
    origem: origemFinal,
    destino: destinoFinal,
    modoPCD: somenteAcessivel,
    distanciaTotal,
    metros,
    minutos,
    etapas,
    passos,
    transicoes,
    caminhoIds: resultado.caminho.map((p) => p.id),
    instrucoes: resultado.instrucoes || [],
  };
}

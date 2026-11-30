import { normalizarTexto } from './constants.js';

const CHAVES_PORTARIA_PRINCIPAL = new Set([
  'entrada',
  'entrada principal',
  'par-t-entrada',
  'portaria_principal',
  'par-t-portaria',
]);

/**
 * Resolve um local do campus a partir de um termo de URL/QR Code ou busca textual.
 * Aceita `portaria_principal` / `entrada` / `PAR-T-PORTARIA` independentemente de qual
 * seja a origem atual do usuário, priorizando salas (`rotulos_salas`) em buscas parciais.
 *
 * @param {string} termo Chave, ID, slug QR ou nome do local
 * @param {object} fontes Catálogos carregados do campus
 * @param {Array<object>} [fontes.catalogoLocais=[]] Locais visíveis no catálogo
 * @param {Array<object>} [fontes.origensQROcultas=[]] Junções com slug_qrcode
 * @param {Array<object>} [fontes.nosGrafo=[]] Todos os nós navegáveis do grafo
 * @param {object|null} [fontes.entradaPrincipal=null] Nó canônico da Entrada Principal
 * @returns {object|null} Local encontrado ou null
 */
export function buscarLocalPorChave(termo, fontes = {}) {
  const {
    catalogoLocais = [],
    origensQROcultas = [],
    nosGrafo = [],
    entradaPrincipal = null,
  } = fontes && typeof fontes === 'object' ? fontes : {};

  if (!termo || typeof termo !== 'string') {
    return null;
  }

  const q = normalizarTexto(termo);
  if (!q) {
    return null;
  }

  if (CHAVES_PORTARIA_PRINCIPAL.has(q)) {
    return (
      entradaPrincipal ||
      nosGrafo.find((c) => normalizarTexto(c.id) === 'par-t-portaria') ||
      catalogoLocais.find((c) => normalizarTexto(c.id) === 'par-t-portaria') ||
      null
    );
  }

  const poolsPrioritarios = [catalogoLocais, origensQROcultas, nosGrafo];

  for (const pool of poolsPrioritarios) {
    const porId = pool.find((c) => normalizarTexto(c.id) === q);
    if (porId) {
      return porId;
    }
  }

  for (const pool of poolsPrioritarios) {
    const porSlug = pool.find((c) => normalizarTexto(c.slugQrcode || c.slug_qrcode) === q);
    if (porSlug) {
      return porSlug;
    }
  }

  const exatoRotulo = catalogoLocais.filter((c) => normalizarTexto(c.rotulo) === q);
  if (exatoRotulo.length > 0) {
    return exatoRotulo.find((c) => c.camada === 'rotulos_salas') || exatoRotulo[0];
  }

  const contem = catalogoLocais.filter((c) =>
    (c.buscaNormalizada || normalizarTexto(`${c.rotulo} ${c.nome} ${c.tipo}`)).includes(q)
  );
  if (contem.length > 0) {
    return contem.find((c) => c.camada === 'rotulos_salas') || contem[0];
  }

  return null;
}

/**
 * Seleciona o local de foco de um bloco priorizando estritamente salas (`camada === 'rotulos_salas'`)
 * para evitar focar escadas ou junções com nome parecido (ex.: Sala NAE vs Escada NAE).
 *
 * @param {{ andarFoco: number, termoFoco: string, idFoco?: string }} bloco Configuração do bloco
 * @param {Array<object>} catalogoLocais Catálogo carregado
 * @returns {object|null} Local de referência encontrado
 */
export function selecionarLocalFocoBloco(bloco, catalogoLocais = []) {
  if (!bloco || !Array.isArray(catalogoLocais) || catalogoLocais.length === 0) {
    return null;
  }

  if (bloco.idFoco) {
    const porId = catalogoLocais.find(
      (c) => normalizarTexto(c.id) === normalizarTexto(bloco.idFoco)
    );
    if (porId) {
      return porId;
    }
  }

  const termo = normalizarTexto(bloco.termoFoco);
  if (!termo) {
    return null;
  }
  const candidatosNoAndar = catalogoLocais.filter(
    (c) =>
      c.andar === bloco.andarFoco &&
      (c.buscaNormalizada || normalizarTexto(`${c.rotulo} ${c.nome}`)).includes(termo)
  );

  return (
    candidatosNoAndar.find((c) => c.camada === 'rotulos_salas') ||
    candidatosNoAndar[0] ||
    catalogoLocais.find(
      (c) =>
        c.camada === 'rotulos_salas' &&
        (c.buscaNormalizada || normalizarTexto(`${c.rotulo} ${c.nome}`)).includes(termo)
    ) ||
    null
  );
}

/**
 * Gera uma URL de QR Code limpa e canônica preservando polo, origem (preferindo `slugQrcode`),
 * modo PCD (`pcd=1`) e destino opcional, removendo duplicidade de `campus` e `polo`.
 *
 * @param {object} opcoes
 * @param {string} opcoes.baseHref URL base (ex.: `window.location.href`)
 * @param {string} opcoes.polo Identificador do polo (ex.: `'parangaba'`)
 * @param {object|null} opcoes.origem Ponto de origem atual
 * @param {object|null} [opcoes.destino=null] Ponto de destino opcional
 * @param {boolean} [opcoes.modoPCD=false] Se o filtro acessível PCD está ativo
 * @returns {string} URL canônica serializada
 */
export function gerarLinkQR({ baseHref, polo, origem, destino = null, modoPCD = false }) {
  let url;
  try {
    url = new URL(baseHref || 'http://localhost/');
  } catch {
    url = new URL('http://localhost/');
  }
  url.searchParams.delete('campus');
  url.searchParams.delete('loc');

  if (polo) {
    url.searchParams.set('polo', String(polo).trim().toLowerCase());
  }

  if (origem) {
    const chaveOrigem =
      String(origem.slugQrcode || origem.slug_qrcode || '').trim() ||
      (origem.id === 'ENTRADA' ? 'portaria_principal' : String(origem.id || '').trim());
    if (chaveOrigem) {
      url.searchParams.set('origem', chaveOrigem);
    }
  } else {
    url.searchParams.delete('origem');
  }

  if (destino) {
    const chaveDestino =
      String(destino.slugQrcode || destino.slug_qrcode || '').trim() ||
      String(destino.id || '').trim();
    if (chaveDestino) {
      url.searchParams.set('destino', chaveDestino);
    }
  } else {
    url.searchParams.delete('destino');
  }

  if (modoPCD) {
    url.searchParams.set('pcd', '1');
  } else {
    url.searchParams.delete('pcd');
  }

  return url.toString();
}

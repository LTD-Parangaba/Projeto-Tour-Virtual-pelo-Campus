import { Style, Fill, Stroke, Text, Circle as CircleStyle } from 'ol/style';
import { CORES_POR_TIPO } from './constants.js';

// Limiares de resolução (metros/pixel em EPSG:3857) calibrados para o alcance [18.8..20.8]:
// - Zoom afastado       (resolution >= 0.29, zoom <= ~19.04): apenas planta e rótulos de blocos
// - Zoom médio          (0.21 <= resolution < 0.29, zoom ~19.04 a ~19.51): pontos principais
// - Zoom próximo        (0.115 <= resolution < 0.21, zoom ~19.51 a ~20.38): todas as salas/serviços (rótulo curto)
// - Zoom próximo máximo (resolution < 0.115, zoom >= ~20.38 até 20.8): rótulos completos de salas e serviços
const RES_LIMIAR_ZOOM_MEDIO = 0.29;
const RES_LIMIAR_ZOOM_PROXIMO = 0.21;
const RES_LIMIAR_ROTULO_COMPLETO = 0.115;
const RES_LIMIAR_DETALHE_MAXIMO = 0.098;

const TIPOS_PONTOS_PRINCIPAIS = new Set([
  'atendimento',
  'coordenacao',
  'biblioteca',
  'auditorio',
  'alimentacao',
  'elevador',
  'rampa_elevador',
  'rampa',
  'escada',
]);

function isModoEscuro() {
  return document.documentElement.getAttribute('data-theme') === 'dark';
}

function isAltoContraste() {
  return document.documentElement.getAttribute('data-contrast') === 'high';
}

function ehPontoPrincipalMapa(idFeature, tipo, slugQrcode) {
  if (idFeature === 'PAR-T-PORTARIA' || slugQrcode === 'portaria_principal') {
    return true;
  }
  return TIPOS_PONTOS_PRINCIPAIS.has(tipo);
}

function formatarNomeSala(texto, exibirCompleto, detalheMaximo = false) {
  const limpo = texto
    .replace(/\s*\((Térreo|1º\s*Andar|2º\s*Andar|QR)\)/gi, '')
    .replace(/\s*->\s*/g, ' - ')
    .trim();

  const limiteCaracteres = detalheMaximo ? 44 : 30;
  const partes = limpo.split(/\s*[—-]\s*/);

  if (!exibirCompleto) {
    const curto = partes[0].trim();
    return curto.length > 26 ? `${curto.slice(0, 24)}…` : curto;
  }

  if (partes.length > 1) {
    const codigo = partes[0].trim();
    const descricao = partes.slice(1).join(' - ').trim();
    const descCurta =
      descricao.length > limiteCaracteres
        ? `${descricao.slice(0, limiteCaracteres - 2)}…`
        : descricao;
    return `${codigo}\n${descCurta}`;
  }

  return limpo.length > limiteCaracteres ? `${limpo.slice(0, limiteCaracteres - 2)}…` : limpo;
}

export function estiloPlanta(feature, resolution = 0.25) {
  const escuro = isModoEscuro();
  const altoContraste = isAltoContraste();
  const geomType = feature.getGeometry()?.getType();
  const idFeature = String(feature.get('id') || feature.get('ID') || '').trim();
  const camada = String(feature.get('camada') || '').toLowerCase();
  const slugQrcode = String(feature.get('slug_qrcode') || '').trim();
  const tipo = (feature.get('Tipo') || feature.get('tipo') || '').toLowerCase();
  const rotuloBruto =
    idFeature === 'PAR-T-PORTARIA'
      ? 'Entrada Principal'
      : feature.get('Rótulo') ||
        feature.get('rotulo') ||
        feature.get('Nome') ||
        feature.get('nome') ||
        '';

  const texto = String(rotuloBruto).trim();
  const zoomAfastado = resolution >= RES_LIMIAR_ZOOM_MEDIO;
  const zoomProximo = resolution < RES_LIMIAR_ZOOM_PROXIMO;
  const exibirRotuloCompleto = resolution < RES_LIMIAR_ROTULO_COMPLETO;
  const detalheMaximo = resolution < RES_LIMIAR_DETALHE_MAXIMO;

  if (geomType === 'Polygon' || geomType === 'MultiPolygon') {
    return new Style({
      fill: new Fill({
        color: escuro ? 'rgba(19, 38, 69, 0.95)' : 'rgba(255, 255, 255, 0.96)',
      }),
      stroke: new Stroke({
        color: altoContraste ? (escuro ? '#91faf3' : '#0c1830') : escuro ? '#2b4b7e' : '#0c1830',
        width: altoContraste ? 2.2 : zoomAfastado ? 1.6 : 1.4,
      }),
    });
  }

  if (geomType === 'LineString' || geomType === 'MultiLineString') {
    if (zoomAfastado) {
      return new Style({
        stroke: new Stroke({
          color: escuro ? 'rgba(56, 88, 138, 0.32)' : 'rgba(148, 163, 184, 0.35)',
          width: 1.1,
        }),
      });
    }
    return new Style({
      stroke: new Stroke({
        color: escuro ? 'rgba(56, 88, 138, 0.65)' : 'rgba(148, 163, 184, 0.65)',
        width: 1.5,
        lineDash: [4, 4],
      }),
    });
  }

  // No zoom afastado, exibe apenas a planta arquitetônica e os rótulos de blocos
  if (zoomAfastado) {
    return null;
  }

  const ehSalaOuQR = camada === 'rotulos_salas' || slugQrcode.length > 0;
  const ehDuplicadoOuRuido =
    !ehSalaOuQR &&
    (tipo === 'acesso' ||
      tipo === 'corredor' ||
      tipo === 'rotulo_bloco' ||
      camada === 'rotulos_blocos' ||
      (tipo === 'intersecao' && !/\bqr\b/i.test(texto)) ||
      /^(acesso|corredor|juncao|junção|bloco\s+[a-z]|praça principal|área de mesas|campus estácio|torre central|estacionamento)/i.test(
        texto
      ));

  if (ehDuplicadoOuRuido) {
    return null;
  }

  const pontoPrincipal = ehPontoPrincipalMapa(idFeature, tipo, slugQrcode);

  // No zoom médio, exibe apenas os pontos principais de referência e circulação
  if (!zoomProximo && !pontoPrincipal) {
    return null;
  }

  const corDestaque = CORES_POR_TIPO[tipo] || (escuro ? '#2bc7c3' : '#0e7490');
  const mostrarTexto = texto.length > 0;

  const estiloMarcador = new Style({
    image: new CircleStyle({
      radius: exibirRotuloCompleto ? 5.2 : zoomProximo ? 4.9 : 4.6,
      fill: new Fill({ color: corDestaque }),
      stroke: new Stroke({ color: escuro ? '#060d1a' : '#ffffff', width: 1.6 }),
    }),
    zIndex: 1,
  });

  if (!mostrarTexto) {
    return estiloMarcador;
  }

  const estiloRotulo = new Style({
    text: new Text({
      text: formatarNomeSala(texto, exibirRotuloCompleto, detalheMaximo),
      font: exibirRotuloCompleto
        ? '600 11px system-ui, sans-serif'
        : '700 10.5px system-ui, sans-serif',
      fill: new Fill({ color: escuro ? '#e2f2f8' : '#0c1830' }),
      backgroundFill: new Fill({
        color: escuro ? 'rgba(12, 24, 48, 0.94)' : 'rgba(255, 255, 255, 0.95)',
      }),
      backgroundStroke: new Stroke({
        color: escuro ? '#2bc7c3' : '#cbd5e1',
        width: altoContraste ? 1.5 : 1,
      }),
      padding: [2, 6, 2, 6],
      offsetY: -15,
    }),
    zIndex: 2,
  });

  return [estiloMarcador, estiloRotulo];
}

export function estiloRotulosBlocos(feature, resolution = 0.25) {
  const escuro = isModoEscuro();
  const textoBloco =
    feature.get('Rótulo') ||
    feature.get('rotulo') ||
    feature.get('Nome') ||
    feature.get('nome') ||
    feature.get('bloco') ||
    '';

  const zoomAfastado = resolution >= RES_LIMIAR_ZOOM_MEDIO;
  const zoomProximo = resolution < RES_LIMIAR_ZOOM_PROXIMO;
  const zoomMuitoProximo = resolution < RES_LIMIAR_ROTULO_COMPLETO;

  const font = zoomAfastado
    ? '800 11.5px system-ui, sans-serif'
    : zoomProximo
      ? '700 9.5px system-ui, sans-serif'
      : '800 10.5px system-ui, sans-serif';

  const corTexto = escuro
    ? zoomMuitoProximo
      ? 'rgba(145, 250, 243, 0.34)'
      : zoomProximo
        ? 'rgba(145, 250, 243, 0.5)'
        : 'rgba(145, 250, 243, 0.92)'
    : zoomMuitoProximo
      ? 'rgba(12, 24, 48, 0.32)'
      : zoomProximo
        ? 'rgba(12, 24, 48, 0.48)'
        : 'rgba(12, 24, 48, 0.82)';

  return new Style({
    text: new Text({
      text: String(textoBloco).toUpperCase(),
      font,
      fill: new Fill({ color: corTexto }),
      stroke: new Stroke({
        color: escuro ? 'rgba(12, 24, 48, 0.96)' : 'rgba(255, 255, 255, 0.96)',
        width: zoomAfastado ? 3.4 : 2.8,
      }),
    }),
  });
}

export const estiloUsuario = [
  new Style({
    image: new CircleStyle({
      radius: 13,
      fill: new Fill({ color: 'rgba(234, 88, 12, 0.22)' }),
    }),
  }),
  new Style({
    image: new CircleStyle({
      radius: 7.5,
      fill: new Fill({ color: '#ea580c' }),
      stroke: new Stroke({ color: '#ffffff', width: 2.5 }),
    }),
    text: new Text({
      text: 'VOCÊ ESTÁ AQUI',
      font: '800 10.5px system-ui, sans-serif',
      fill: new Fill({ color: '#ffffff' }),
      backgroundFill: new Fill({ color: '#ea580c' }),
      backgroundStroke: new Stroke({ color: '#ffffff', width: 1.5 }),
      padding: [3, 8, 3, 8],
      offsetY: -18,
    }),
  }),
];

export function estiloRota(feature) {
  const escuro = isModoEscuro();
  const tipoMarcador = feature.get('marcadorTipo');
  const modoPCD = Boolean(feature.get('modoPCD'));

  const corLinha = modoPCD ? (escuro ? '#60a5fa' : '#2563eb') : escuro ? '#2bc7c3' : '#0e7490';
  const corHalo = modoPCD
    ? escuro
      ? 'rgba(96, 165, 250, 0.28)'
      : 'rgba(37, 99, 235, 0.22)'
    : escuro
      ? 'rgba(43, 199, 195, 0.28)'
      : 'rgba(145, 250, 243, 0.65)';

  if (tipoMarcador === 'destino') {
    return [
      new Style({
        image: new CircleStyle({
          radius: 12.5,
          fill: new Fill({ color: corHalo }),
        }),
      }),
      new Style({
        image: new CircleStyle({
          radius: 7.5,
          fill: new Fill({ color: corLinha }),
          stroke: new Stroke({ color: '#ffffff', width: 2.5 }),
        }),
        text: new Text({
          text: String(feature.get('label') || ''),
          font: '800 11px system-ui, sans-serif',
          fill: new Fill({ color: escuro && !modoPCD ? '#0c1830' : '#ffffff' }),
          backgroundFill: new Fill({ color: corLinha }),
          backgroundStroke: new Stroke({ color: '#ffffff', width: 1.5 }),
          padding: [3, 8, 3, 8],
          offsetY: -18,
        }),
      }),
    ];
  }

  if (tipoMarcador === 'transicao') {
    return new Style({
      image: new CircleStyle({
        radius: 7.5,
        fill: new Fill({ color: corLinha }),
        stroke: new Stroke({ color: '#ffffff', width: 2 }),
      }),
      text: new Text({
        text: String(feature.get('label') || ''),
        font: '800 10px system-ui, sans-serif',
        fill: new Fill({ color: escuro ? '#91faf3' : '#0c1830' }),
        backgroundFill: new Fill({ color: escuro ? '#172b4d' : '#e0fcfa' }),
        backgroundStroke: new Stroke({ color: corLinha, width: 1.4 }),
        padding: [3, 7, 3, 7],
        offsetY: -16,
      }),
    });
  }

  return [
    new Style({
      stroke: new Stroke({
        color: corHalo,
        width: 10,
        lineCap: 'round',
        lineJoin: 'round',
      }),
    }),
    new Style({
      stroke: new Stroke({
        color: corLinha,
        width: 4.5,
        lineCap: 'round',
        lineJoin: 'round',
        lineDash: [8, 7],
      }),
    }),
  ];
}

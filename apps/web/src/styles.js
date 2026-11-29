import { Style, Fill, Stroke, Text, Circle as CircleStyle } from 'ol/style';
import { CORES_POR_TIPO } from './constants.js';

function isModoEscuro() {
  return document.documentElement.getAttribute('data-theme') === 'dark';
}

function isAltoContraste() {
  return document.documentElement.getAttribute('data-contrast') === 'high';
}

function formatarNomeSala(texto, zoomMuitoProximo) {
  const limpo = texto
    .replace(/\s*\((Térreo|1º\s*Andar|2º\s*Andar|QR)\)/gi, '')
    .replace(/\s*->\s*/g, ' → ')
    .trim();

  const partes = limpo.split(/\s*[—-]\s*/);

  if (!zoomMuitoProximo && partes.length > 1) {
    return partes[0].trim();
  }

  if (partes.length > 1) {
    const codigo = partes[0].trim();
    const descricao = partes.slice(1).join(' - ').trim();
    const descCurta = descricao.length > 26 ? `${descricao.slice(0, 24)}…` : descricao;
    return `${codigo}\n${descCurta}`;
  }

  return limpo.length > 26 ? `${limpo.slice(0, 24)}…` : limpo;
}

export function estiloPlanta(feature, resolution) {
  const escuro = isModoEscuro();
  const altoContraste = isAltoContraste();
  const geomType = feature.getGeometry()?.getType();
  const tipo = (feature.get('Tipo') || feature.get('tipo') || '').toLowerCase();
  const rotuloBruto =
    feature.get('Rótulo') ||
    feature.get('rotulo') ||
    feature.get('Nome') ||
    feature.get('nome') ||
    '';

  const texto = String(rotuloBruto).trim();

  if (geomType === 'Polygon' || geomType === 'MultiPolygon') {
    return new Style({
      fill: new Fill({
        color: escuro ? 'rgba(12, 38, 63, 0.92)' : 'rgba(255, 255, 255, 0.96)',
      }),
      stroke: new Stroke({
        color: altoContraste ? (escuro ? '#38BDF8' : '#1450C8') : escuro ? '#1E4976' : '#93C5FD',
        width: altoContraste ? 2.2 : 1.3,
      }),
    });
  }

  if (geomType === 'LineString' || geomType === 'MultiLineString') {
    return new Style({
      stroke: new Stroke({
        color: escuro ? 'rgba(56, 189, 248, 0.24)' : 'rgba(20, 80, 200, 0.2)',
        width: 1.2,
        lineDash: [4, 4],
      }),
    });
  }

  const ehDuplicadoOuRuido =
    tipo === 'acesso' ||
    tipo === 'corredor' ||
    tipo === 'rotulo_bloco' ||
    (tipo === 'intersecao' && !/\bqr\b/i.test(texto)) ||
    /^(acesso|corredor|juncao|junção|bloco\s+[a-z]|praça principal|área de mesas|campus estácio|torre central|estacionamento)/i.test(
      texto
    );

  if (ehDuplicadoOuRuido) {
    return null;
  }

  const corDestaque = CORES_POR_TIPO[tipo] || '#1450C8';
  const mostrarTexto = resolution < 0.14 && texto.length > 0;
  const zoomMuitoProximo = resolution < 0.085;

  return new Style({
    image: new CircleStyle({
      radius: 4,
      fill: new Fill({ color: corDestaque }),
      stroke: new Stroke({ color: escuro ? '#061829' : '#FFFFFF', width: 1.4 }),
    }),
    text: mostrarTexto
      ? new Text({
          text: formatarNomeSala(texto, zoomMuitoProximo),
          font: '600 10.5px system-ui, sans-serif',
          fill: new Fill({ color: escuro ? '#E2E8F0' : '#072840' }),
          backgroundFill: new Fill({
            color: escuro ? 'rgba(7, 40, 64, 0.88)' : 'rgba(255, 255, 255, 0.92)',
          }),
          backgroundStroke: new Stroke({
            color: escuro ? '#1E4976' : '#CBD5E1',
            width: altoContraste ? 1.5 : 0.8,
          }),
          padding: [2, 5, 2, 5],
          offsetY: -13,
        })
      : undefined,
  });
}

export function estiloRotulosBlocos(feature) {
  const escuro = isModoEscuro();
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
      font: '700 10px system-ui, sans-serif',
      fill: new Fill({
        color: escuro ? 'rgba(148, 163, 184, 0.85)' : 'rgba(7, 40, 64, 0.65)',
      }),
      stroke: new Stroke({
        color: escuro ? 'rgba(6, 24, 41, 0.95)' : 'rgba(255, 255, 255, 0.95)',
        width: 3,
      }),
    }),
  });
}

export const estiloUsuario = new Style({
  image: new CircleStyle({
    radius: 7.5,
    fill: new Fill({ color: '#EA580C' }),
    stroke: new Stroke({ color: '#FFFFFF', width: 2.5 }),
  }),
  text: new Text({
    text: '📍 VOCÊ ESTÁ AQUI',
    font: '800 10.5px system-ui, sans-serif',
    fill: new Fill({ color: '#FFFFFF' }),
    backgroundFill: new Fill({ color: '#EA580C' }),
    backgroundStroke: new Stroke({ color: '#FFFFFF', width: 1.5 }),
    padding: [3, 7, 3, 7],
    offsetY: -17,
  }),
});

export function estiloRota(feature) {
  const escuro = isModoEscuro();
  const tipoMarcador = feature.get('marcadorTipo');

  if (tipoMarcador === 'destino') {
    return new Style({
      image: new CircleStyle({
        radius: 8,
        fill: new Fill({ color: '#009670' }),
        stroke: new Stroke({ color: '#FFFFFF', width: 2.5 }),
      }),
      text: new Text({
        text: `🎯 ${feature.get('label')}`,
        font: '800 11px system-ui, sans-serif',
        fill: new Fill({ color: '#FFFFFF' }),
        backgroundFill: new Fill({ color: '#009670' }),
        backgroundStroke: new Stroke({ color: '#FFFFFF', width: 1.5 }),
        padding: [3, 8, 3, 8],
        offsetY: -18,
      }),
    });
  }

  if (tipoMarcador === 'transicao') {
    return new Style({
      image: new CircleStyle({
        radius: 7,
        fill: new Fill({ color: '#1450C8' }),
        stroke: new Stroke({ color: '#FFFFFF', width: 2 }),
      }),
      text: new Text({
        text: `↕ ${feature.get('label')}`,
        font: '800 10px system-ui, sans-serif',
        fill: new Fill({ color: '#FFFFFF' }),
        backgroundFill: new Fill({ color: '#1450C8' }),
        backgroundStroke: new Stroke({ color: '#FFFFFF', width: 1.2 }),
        padding: [3, 7, 3, 7],
        offsetY: -16,
      }),
    });
  }

  return [
    new Style({
      stroke: new Stroke({
        color: escuro ? 'rgba(18, 184, 134, 0.35)' : 'rgba(20, 80, 200, 0.25)',
        width: 9,
      }),
    }),
    new Style({
      stroke: new Stroke({
        color: escuro ? '#12B886' : '#1450C8',
        width: 4,
        lineDash: [10, 7],
      }),
    }),
  ];
}

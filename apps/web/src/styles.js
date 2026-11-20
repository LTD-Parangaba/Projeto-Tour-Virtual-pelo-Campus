import { Style, Fill, Stroke, Text, Circle as CircleStyle } from 'ol/style';
import { CORES_POR_TIPO } from './constants.js';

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
      fill: new Fill({ color: 'rgba(255, 255, 255, 0.94)' }),
      stroke: new Stroke({ color: '#86EFAC', width: 1.5 }),
    });
  }

  if (geomType === 'LineString' || geomType === 'MultiLineString') {
    return new Style({
      stroke: new Stroke({
        color: 'rgba(5, 150, 105, 0.25)',
        width: 1.2,
        lineDash: [4, 4],
      }),
    });
  }

  const ehDuplicadoOuRuido =
    tipo === 'acesso' ||
    tipo === 'corredor' ||
    /^(acesso|corredor|bloco\s+[a-z]|praça principal|área de mesas|campus estácio|torre central|estacionamento)/i.test(
      texto
    );

  if (ehDuplicadoOuRuido) {
    return null;
  }

  const corDestaque = CORES_POR_TIPO[tipo] || '#10B981';
  const mostrarTexto = resolution < 0.17 && texto.length > 0;
  const zoomMuitoProximo = resolution < 0.09;

  return new Style({
    image: new CircleStyle({
      radius: 4.5,
      fill: new Fill({ color: corDestaque }),
      stroke: new Stroke({ color: '#FFFFFF', width: 1.5 }),
    }),
    text: mostrarTexto
      ? new Text({
          text: formatarNomeSala(texto, zoomMuitoProximo),
          font: '600 11px system-ui, sans-serif',
          fill: new Fill({ color: '#0F172A' }),
          backgroundFill: new Fill({ color: 'rgba(255, 255, 255, 0.94)' }),
          backgroundStroke: new Stroke({ color: '#BBF7D0', width: 1 }),
          padding: [2, 6, 2, 6],
          offsetY: -14,
        })
      : undefined,
  });
}

export function estiloRotulosBlocos(feature) {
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
      font: '800 11px system-ui, sans-serif',
      fill: new Fill({ color: '#065F46' }),
      backgroundFill: new Fill({ color: 'rgba(255, 255, 255, 0.96)' }),
      backgroundStroke: new Stroke({ color: '#059669', width: 1.4 }),
      padding: [3, 8, 3, 8],
    }),
  });
}

export const estiloUsuario = new Style({
  image: new CircleStyle({
    radius: 8,
    fill: new Fill({ color: '#EA580C' }),
    stroke: new Stroke({ color: '#FFFFFF', width: 2.5 }),
  }),
  text: new Text({
    text: '📍 VOCÊ ESTÁ AQUI',
    font: '800 11px system-ui, sans-serif',
    fill: new Fill({ color: '#FFFFFF' }),
    backgroundFill: new Fill({ color: '#EA580C' }),
    backgroundStroke: new Stroke({ color: '#FFFFFF', width: 1.5 }),
    padding: [3, 8, 3, 8],
    offsetY: -18,
  }),
});

export function estiloRota(feature) {
  const tipoMarcador = feature.get('marcadorTipo');

  if (tipoMarcador === 'destino') {
    return new Style({
      image: new CircleStyle({
        radius: 8,
        fill: new Fill({ color: '#059669' }),
        stroke: new Stroke({ color: '#FFFFFF', width: 2.5 }),
      }),
      text: new Text({
        text: `🎯 ${feature.get('label')}`,
        font: '800 11px system-ui, sans-serif',
        fill: new Fill({ color: '#FFFFFF' }),
        backgroundFill: new Fill({ color: '#059669' }),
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
        fill: new Fill({ color: '#0D9488' }),
        stroke: new Stroke({ color: '#FFFFFF', width: 2 }),
      }),
      text: new Text({
        text: `↕ ${feature.get('label')}`,
        font: '800 10px system-ui, sans-serif',
        fill: new Fill({ color: '#064E3B' }),
        backgroundFill: new Fill({ color: '#CCFBF1' }),
        backgroundStroke: new Stroke({ color: '#0D9488', width: 1.2 }),
        padding: [3, 7, 3, 7],
        offsetY: -16,
      }),
    });
  }

  return [
    new Style({
      stroke: new Stroke({ color: 'rgba(16, 185, 129, 0.28)', width: 9 }),
    }),
    new Style({
      stroke: new Stroke({ color: '#059669', width: 4, lineDash: [10, 7] }),
    }),
  ];
}

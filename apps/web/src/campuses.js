import { boundingExtent, buffer } from 'ol/extent';
import { fromLonLat } from 'ol/proj';

const EXTENT_BRUTO_PARANGABA = boundingExtent([
  fromLonLat([-38.575373, -3.767605]),
  fromLonLat([-38.57416, -3.766209]),
]);

export const CAMPUSES = {
  parangaba: {
    id: 'parangaba',
    nome: 'Estácio Parangaba',
    disponivel: true,
    watermark: 'MAPA DA ESTÁCIO • PARANGABA',
    coordEntrada: fromLonLat([-38.574519, -3.766498]), // PAR-T-PORTARIA
    coordCentro: fromLonLat([-38.574767, -3.766907]), // Centro geométrico da planta
    rotacaoVertical: 2.67,
    rotacaoEntradaBaixo: 2.67,
    fatorBufferExtent: 0.18,
    extentInicial: buffer(EXTENT_BRUTO_PARANGABA, 28.03),
    grafoUrl: '/data/grafo_parangaba_completo.json',
    andares: [
      {
        id: 0,
        sigla: 'TR',
        label: 'Térreo',
        url: '/data/campus_parangaba_p0.geojson',
      },
      {
        id: 1,
        sigla: '1A',
        label: '1º andar',
        url: '/data/campus_parangaba_p1.geojson',
      },
      {
        id: 2,
        sigla: '2A',
        label: '2º andar',
        url: '/data/campus_parangaba_p2.geojson',
      },
    ],
    urlBlocos: '/data/09_rotulos_blocos.geojson',
    blocos: [
      {
        id: 'bloco-a',
        codigo: 'A',
        nome: 'Bloco A',
        badge: 'T · 1º',
        descricao: 'Entrada, NAE, Secretaria',
        subtituloSheet: 'Entrada, Secretaria, NAE e LTD',
        andarFoco: 0,
        termoFoco: 'nae',
        idFoco: 'PAR-T-NAE',
      },
      {
        id: 'bloco-c',
        codigo: 'C',
        nome: 'Bloco C',
        badge: 'Térreo',
        descricao: 'Coordenação, Labs C01–C02',
        subtituloSheet: 'Coordenação, Refeitório e Labs C01–C02',
        andarFoco: 0,
        termoFoco: 'coordenacao',
      },
      {
        id: 'bloco-d',
        codigo: 'D',
        nome: 'Bloco D',
        badge: 'Térreo',
        descricao: 'Labs D01–D04, DML',
        subtituloSheet: 'Laboratórios de Informática, Radiologia e DML',
        andarFoco: 0,
        termoFoco: 'd01',
      },
      {
        id: 'bloco-e',
        codigo: 'E',
        nome: 'Bloco E',
        badge: '3 pisos',
        descricao: 'Auditório, Biblioteca, NTI',
        subtituloSheet: 'Auditório, Biblioteca, NTI e Salas E01–E207',
        andarFoco: 0,
        termoFoco: 'biblioteca',
      },
      {
        id: 'bloco-f',
        codigo: 'F',
        nome: 'Bloco F',
        badge: '3 pisos',
        descricao: 'Labs F01–F04, F101+',
        subtituloSheet: 'Laboratórios F01–F04 e Salas F101–F206',
        andarFoco: 0,
        termoFoco: 'f01',
      },
      {
        id: 'bloco-h',
        codigo: 'H',
        nome: 'Bloco H',
        badge: '3 pisos',
        descricao: 'Torre Central, H101–H205',
        subtituloSheet: 'Torre Central — Pilotis no Térreo · 1º e 2º Andar',
        andarFoco: 1,
        termoFoco: 'h101',
      },
    ],
  },

  viacorpvs: {
    id: 'viacorpvs',
    nome: 'Estácio Via Corpvs',
    disponivel: false,
    watermark: 'MAPA DA ESTÁCIO • VIA CORPVS',
    coordEntrada: fromLonLat([-38.4805, -3.7545]),
    coordCentro: fromLonLat([-38.4805, -3.7545]),
    rotacaoVertical: 0,
    rotacaoEntradaBaixo: 0,
    fatorBufferExtent: 0.18,
    grafoUrl: '/data/viacorpvs/grafo_viacorpvs_completo.json',
    andares: [
      { id: 0, sigla: 'TR', label: 'Térreo', url: '/data/viacorpvs/campus_viacorpvs_p0.geojson' },
      {
        id: 1,
        sigla: '1A',
        label: '1º andar',
        url: '/data/viacorpvs/campus_viacorpvs_p1.geojson',
      },
      {
        id: 2,
        sigla: '2A',
        label: '2º andar',
        url: '/data/viacorpvs/campus_viacorpvs_p2.geojson',
      },
    ],
    urlBlocos: '/data/viacorpvs/09_rotulos_blocos.geojson',
    blocos: [],
  },
};

export const CAMPUS_PADRAO = 'parangaba';

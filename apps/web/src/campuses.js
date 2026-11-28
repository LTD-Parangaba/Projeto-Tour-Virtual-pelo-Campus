import { fromLonLat } from 'ol/proj';

export const CAMPUSES = {
  parangaba: {
    id: 'parangaba',
    nome: 'Estácio Parangaba',
    watermark: 'MAPA DA ESTÁCIO • PARANGABA',
    coordEntrada: fromLonLat([-38.574503, -3.766506]), // PAR-T-ENTRADA
    coordCentro: fromLonLat([-38.574916, -3.766781]), // PAR-T-PATIO
    rotacaoEntradaBaixo: 2.18,
    andares: [
      { id: 0, label: 'Térreo', url: '/geojson/andar_0_terreo.geojson' },
      { id: 1, label: '1º andar', url: '/geojson/andar_1_primeiro.geojson' },
      { id: 2, label: '2º andar', url: '/geojson/andar_2_segundo.geojson' },
    ],
    urlBlocos: '/geojson/09_rotulos_blocos.geojson',
    blocos: [
      {
        id: 'bloco-a',
        nome: 'Bloco A',
        badge: 'T · 1º',
        descricao: 'Entrada, NAE, Secretaria',
        andarFoco: 0,
        termoFoco: 'nae',
      },
      {
        id: 'bloco-c',
        nome: 'Bloco C',
        badge: 'Térreo',
        descricao: 'Coordenação, Labs C01–C02',
        andarFoco: 0,
        termoFoco: 'coordenacao',
      },
      {
        id: 'bloco-d',
        nome: 'Bloco D',
        badge: 'Térreo',
        descricao: 'Labs D01–D04, DML',
        andarFoco: 0,
        termoFoco: 'd01',
      },
      {
        id: 'bloco-e',
        nome: 'Bloco E',
        badge: '3 pisos',
        descricao: 'Auditório, Biblioteca, NTI',
        andarFoco: 0,
        termoFoco: 'biblioteca',
      },
      {
        id: 'bloco-f',
        nome: 'Bloco F',
        badge: '3 pisos',
        descricao: 'Labs F01–F04, F101+',
        andarFoco: 0,
        termoFoco: 'f01',
      },
      {
        id: 'bloco-h',
        nome: 'Bloco H',
        badge: '3 pisos',
        descricao: 'Torre Central, H101–H205',
        andarFoco: 1,
        termoFoco: 'h101',
      },
    ],
    transicoesVerticais: [
      {
        id: 'ELEVADOR-CENTRAL',
        rotulo: 'Elevador Central',
        coord: fromLonLat([-38.574815, -3.766976]),
        andares: [0, 1, 2],
        acessivelPCD: true,
      },
      {
        id: 'ESCADA-CENTRAL',
        rotulo: 'Escada Central',
        coord: fromLonLat([-38.574802, -3.766982]),
        andares: [0, 1, 2],
        acessivelPCD: false,
      },
      {
        id: 'ELEVADOR-SECRETARIA',
        rotulo: 'Elevador (Secretaria / Ala Esquerda)',
        coord: fromLonLat([-38.574582, -3.766701]),
        andares: [0, 1],
        acessivelPCD: true,
      },
      {
        id: 'ESCADA-SECRETARIA',
        rotulo: 'Escada Secretaria',
        coord: fromLonLat([-38.574573, -3.766737]),
        andares: [0, 1],
        acessivelPCD: false,
      },
      {
        id: 'ELEVADOR-BLOCO-H',
        rotulo: 'Elevador Bloco H',
        coord: fromLonLat([-38.574877, -3.767255]),
        andares: [1, 2],
        acessivelPCD: true,
      },
    ],
  },

  viacorpvs: {
    id: 'viacorpvs',
    nome: 'Estácio Via Corpvs',
    watermark: 'MAPA DA ESTÁCIO • VIA CORPVS',
    coordEntrada: fromLonLat([-38.4805, -3.7545]),
    coordCentro: fromLonLat([-38.4805, -3.7545]),
    rotacaoEntradaBaixo: 0,
    andares: [
      { id: 0, label: 'Térreo', url: '/geojson/viacorpvs/andar_0_terreo.geojson' },
      { id: 1, label: '1º andar', url: '/geojson/viacorpvs/andar_1_primeiro.geojson' },
      { id: 2, label: '2º andar', url: '/geojson/viacorpvs/andar_2_segundo.geojson' },
    ],
    urlBlocos: '/geojson/viacorpvs/rotulos_blocos.geojson',
    blocos: [],
    transicoesVerticais: [],
  },
};

export const CAMPUS_PADRAO = 'parangaba';

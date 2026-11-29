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
      {
        id: 0,
        label: 'Térreo',
        url: '/data/campus_parangaba_p0.geojson',
      },
      {
        id: 1,
        label: '1º andar',
        url: '/data/campus_parangaba_p1.geojson',
      },
      {
        id: 2,
        label: '2º andar',
        url: '/data/campus_parangaba_p2.geojson',
      },
    ],
    urlBlocos: '/data/09_rotulos_blocos.geojson',
    urlGrafo: '/data/grafo_parangaba_completo.json',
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
        id: 'PAR-T-RAMPA-F',
        rotulo: 'Rampa NTI 1º/2º (PCD)',
        coord: fromLonLat([-38.575143, -3.766736]),
        andares: [0, 1, 2],
        acessivelPCD: true,
      },
      {
        id: 'PAR-T-ESCADA-F',
        rotulo: 'Escada Central',
        coord: fromLonLat([-38.574802, -3.766982]),
        andares: [0, 1, 2],
        acessivelPCD: false,
      },
      {
        id: 'PAR-T-RAMPA-PCD-1',
        rotulo: 'Rampa PCD 1',
        coord: fromLonLat([-38.574681, -3.766947]),
        andares: [0, 1],
        acessivelPCD: true,
      },
      {
        id: 'PAR-T-ELEVADOR-SECRETARIA',
        rotulo: 'Elevador (Secretaria / Ala Esquerda)',
        coord: fromLonLat([-38.574582, -3.766701]),
        andares: [0, 1],
        acessivelPCD: true,
      },
      {
        id: 'PAR-T-ESCADA-SECRETARIA',
        rotulo: 'Escada Secretaria',
        coord: fromLonLat([-38.574573, -3.766737]),
        andares: [0, 1],
        acessivelPCD: false,
      },
      {
        id: 'PAR-1-ELEVADOR-H',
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
      { id: 0, label: 'Térreo', url: '/data/viacorpvs/campus_viacorpvs_p0.geojson' },
      { id: 1, label: '1º andar', url: '/data/viacorpvs/campus_viacorpvs_p1.geojson' },
      { id: 2, label: '2º andar', url: '/data/viacorpvs/campus_viacorpvs_p2.geojson' },
    ],
    urlBlocos: '/data/viacorpvs/09_rotulos_blocos.geojson',
    urlGrafo: '/data/viacorpvs/grafo_viacorpvs_completo.json',
    blocos: [],
    transicoesVerticais: [],
  },
};

export const CAMPUS_PADRAO = 'parangaba';

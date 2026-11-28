import fs from 'fs';
import path from 'path';
import { getDistance } from '../../core/snapping.js';

const DIR_CAMADAS = import.meta.dir;
const GEOLIBRE_PROJ = process.env.GEOLIBRE_PROJ_PATH || null;

// Base ortogonal EXATA extraída das paredes dos blocos da Estácio Parangaba (v3):
const ORIGEM_ESQ = [-38.574525, -3.766495];
const VETOR_VERT = [-0.00036, -0.000702];
const VETOR_HORIZ = [-0.00043, 0.0002215];

const grid = (t, s = 0) => [
  Number((ORIGEM_ESQ[0] + VETOR_VERT[0] * t + VETOR_HORIZ[0] * s).toFixed(6)),
  Number((ORIGEM_ESQ[1] + VETOR_VERT[1] * t + VETOR_HORIZ[1] * s).toFixed(6)),
];

const criarEstrutura = (id, nome, rotulo, tipo, bloco, pavimento, andares, acessivelPcd, ring) => ({
  type: 'Feature',
  id,
  geometry: {
    type: 'Polygon',
    coordinates: [ring],
  },
  properties: {
    id,
    nome,
    rotulo,
    camada: 'estruturas',
    tipo,
    ...(bloco ? { bloco } : {}),
    pavimento,
    andares,
    acessivel_pcd: acessivelPcd,
  },
});

const criarRotuloBloco = (id, estruturaId, nome, rotulo, bloco, andares, coord) => ({
  type: 'Feature',
  id,
  geometry: {
    type: 'Point',
    coordinates: coord,
  },
  properties: {
    id,
    estrutura_id: estruturaId,
    nome,
    rotulo,
    bloco,
    tipo: 'rotulo_bloco',
    camada: 'rotulos_blocos',
    andares,
  },
});

const criarNo = ({
  id,
  nome,
  rotulo,
  coord,
  camada,
  tipo,
  bloco,
  pavimento,
  pcd = true,
  slug = null,
}) => ({
  type: 'Feature',
  id,
  geometry: {
    type: 'Point',
    coordinates: coord,
  },
  properties: {
    id,
    nome,
    rotulo,
    camada,
    tipo,
    bloco,
    pavimento,
    acessivel_pcd: pcd,
    ...(slug ? { slug_qrcode: slug } : {}),
  },
});

// ============================================================================
// 0. CAMADA 00: PERÍMETRO DO CAMPUS (estacio .modelagem.v3)
// ============================================================================
const camada00 = {
  type: 'FeatureCollection',
  name: '00_base_campus',
  features: [
    criarEstrutura(
      'PAR-ESTRUTURA-PERIMETRO-CAMPUS',
      'Perímetro Total do Campus — Estácio Parangaba',
      'Campus Estácio Parangaba',
      'perimetro_campus',
      'CAMPUS',
      0,
      3,
      true,
      [
        [-38.574607, -3.767605],
        [-38.5744, -3.767079],
        [-38.57433, -3.766906],
        [-38.57416, -3.766575],
        [-38.574372, -3.76646],
        [-38.574385, -3.766471],
        [-38.574582, -3.766362],
        [-38.574885, -3.766209],
        [-38.574939, -3.766213],
        [-38.57516, -3.766645],
        [-38.575373, -3.767078],
        [-38.574939, -3.767293],
        [-38.574996, -3.767405],
        [-38.574607, -3.767605],
      ]
    ),
  ],
};

// ============================================================================
// 1. CAMADA 01: ESTRUTURAS E BLOCOS (17 Polígonos Físicos — estacio .modelagem.v3)
// ============================================================================
const camada01 = {
  type: 'FeatureCollection',
  name: '01_estruturas_blocos',
  features: [
    criarEstrutura(
      'PAR-ESTRUTURA-PORTARIA-RECEPCAO',
      'Ala Frontal — Entrada, Matrícula, Hub de Carreiras & Coordenação',
      'Ala Frontal / Entrada',
      'bloco_edificacao',
      'A',
      0,
      1,
      true,
      [
        [-38.574614, -3.7664881],
        [-38.5746365, -3.7665321],
        [-38.5746448, -3.7665278],
        [-38.5746522, -3.7665424],
        [-38.5746439, -3.7665466],
        [-38.5746744, -3.7666063],
        [-38.5749002, -3.76649],
        [-38.5749335, -3.7665553],
        [-38.5750635, -3.7664883],
        [-38.57508, -3.7664799],
        [-38.5749978, -3.7663181],
        [-38.5749965, -3.7663188],
        [-38.5749948, -3.7663197],
        [-38.5749565, -3.7663394],
        [-38.5749453, -3.7663174],
        [-38.574614, -3.7664881],
      ]
    ),
    criarEstrutura(
      'PAR-ESTRUTURA-ALA-ESQUERDA',
      'Ala Principal Esquerda — LTD, Secretaria do Aluno (Térreo e 1º Andar) & Cantina',
      'Ala LTD & Secretaria',
      'bloco_edificacao',
      'A',
      0,
      2,
      true,
      [
        [-38.5744131, -3.7665277],
        [-38.5745848, -3.7668669],
        [-38.5746227, -3.7668473],
        [-38.5747212, -3.7667966],
        [-38.5747348, -3.7667896],
        [-38.5747611, -3.7667761],
        [-38.5746744, -3.7666063],
        [-38.5746439, -3.7665466],
        [-38.5746365, -3.7665321],
        [-38.574614, -3.7664881],
        [-38.5745882, -3.7664375],
        [-38.5745607, -3.7664517],
        [-38.5744131, -3.7665277],
      ]
    ),
    criarEstrutura(
      'PAR-ESTRUTURA-AREA-MESAS',
      'Área de Mesas (Anexo Cantina)',
      'Área de Mesas',
      'patio_coberto',
      'A',
      0,
      1,
      true,
      [
        [-38.5746716, -3.7669385],
        [-38.5747682, -3.7668887],
        [-38.5747212, -3.7667966],
        [-38.5746227, -3.7668473],
        [-38.5746684, -3.7669405],
        [-38.5746716, -3.7669385],
      ]
    ),
    criarEstrutura(
      'PAR-ESTRUTURA-BLOCO-H',
      'Bloco H — 1º e 2º Andar (Pilotis no Térreo)',
      'Bloco H (1º/2º Andar)',
      'bloco_edificacao',
      'H',
      0,
      3,
      true,
      [
        [-38.574844, -3.767384],
        [-38.574643, -3.767006],
        [-38.574742, -3.766955],
        [-38.57476, -3.766945],
        [-38.574813, -3.767048],
        [-38.574806, -3.767072],
        [-38.574914, -3.76728],
        [-38.574937, -3.767332],
        [-38.574844, -3.767384],
      ]
    ),
    criarEstrutura(
      'PAR-ESTRUTURA-TORRE-CENTRAL',
      'Torre Central — Banheiros & Escada (3 Pavimentos)',
      'Torre Central',
      'bloco_edificacao',
      'H',
      0,
      3,
      true,
      [
        [-38.57476, -3.766945],
        [-38.574813, -3.767048],
        [-38.5748667, -3.7670198],
        [-38.5748143, -3.7669172],
        [-38.57476, -3.766945],
      ]
    ),
    criarEstrutura(
      'PAR-ESTRUTURA-BLOCO-D',
      'Bloco D — Salas de Aula (Térreo)',
      'Bloco D',
      'bloco_edificacao',
      'D',
      0,
      1,
      true,
      [
        [-38.5749335, -3.7665553],
        [-38.5747565, -3.7666465],
        [-38.5748046, -3.7667407],
        [-38.5749816, -3.7666495],
        [-38.5749754, -3.7666374],
        [-38.5749335, -3.7665553],
      ]
    ),
    criarEstrutura(
      'PAR-ESTRUTURA-PRACA-CENTRAL',
      'Praça Principal — Área de Convivência & Mesas',
      'Praça Principal',
      'patio_coberto',
      'CENTRAL',
      0,
      1,
      true,
      [
        [-38.5748, -3.766881],
        [-38.57475, -3.766785],
        [-38.57477, -3.766761],
        [-38.57498, -3.766651],
        [-38.575005, -3.7667],
        [-38.575037, -3.766763],
        [-38.5748, -3.766881],
      ]
    ),
    criarEstrutura(
      'PAR-ESTRUTURA-ALA-DIREITA-C',
      'Bloco C — Salas de Aula, Refeitório dos Professores & Biblioteca (Térreo)',
      'Bloco C (Térreo)',
      'bloco_edificacao',
      'C',
      0,
      1,
      true,
      [
        [-38.5749335, -3.7665553],
        [-38.5749754, -3.7666374],
        [-38.5749816, -3.7666495],
        [-38.5750391, -3.7667621],
        [-38.5750413, -3.7667609],
        [-38.5750565, -3.7667906],
        [-38.5751959, -3.7667188],
        [-38.575171, -3.7666701],
        [-38.5751594, -3.7666761],
        [-38.5751054, -3.7665704],
        [-38.5750635, -3.7664883],
        [-38.5749335, -3.7665553],
      ]
    ),
    criarEstrutura(
      'PAR-ESTRUTURA-BLOCO-E',
      'Bloco E — Térreo, 1º e 2º Andar (3 Pavimentos)',
      'Bloco E (3 Andares)',
      'bloco_edificacao',
      'E',
      0,
      3,
      true,
      [
        [-38.5751959, -3.7667188],
        [-38.5750565, -3.7667906],
        [-38.5750413, -3.7667609],
        [-38.5750391, -3.7667621],
        [-38.5747984, -3.7668861],
        [-38.5748143, -3.7669172],
        [-38.5748667, -3.7670198],
        [-38.5748825, -3.7670507],
        [-38.5751227, -3.7669265],
        [-38.5750731, -3.7668303],
        [-38.5751871, -3.7667715],
        [-38.5752154, -3.766757],
        [-38.5751959, -3.7667188],
      ]
    ),
    criarEstrutura(
      'PAR-ESTRUTURA-BLOCO-F',
      'Bloco F — Salas de Aula & Laboratórios — Térreo, 1º e 2º Andar (3 Pavimentos)',
      'Bloco F (3 Andares)',
      'bloco_edificacao',
      'F',
      0,
      3,
      true,
      [
        [-38.5753331, -3.7670565],
        [-38.5753069, -3.7670052],
        [-38.5751871, -3.7667715],
        [-38.5750731, -3.7668303],
        [-38.5751227, -3.7669265],
        [-38.57516, -3.7669987],
        [-38.5751704, -3.767019],
        [-38.5752196, -3.7671151],
        [-38.5753331, -3.7670565],
      ]
    ),
    criarEstrutura(
      'PAR-ESTRUTURA-AUDITORIO',
      'Bloco do Auditório Principal (Fundo / Rua Doutor Suliano)',
      'Bloco Auditório',
      'bloco_edificacao',
      'E',
      0,
      1,
      true,
      [
        [-38.5749198, -3.7671486],
        [-38.5749139, -3.7671516],
        [-38.5749126, -3.767149],
        [-38.5748946, -3.7671583],
        [-38.5749476, -3.7672618],
        [-38.5749717, -3.7672493],
        [-38.575222, -3.7671199],
        [-38.5752196, -3.7671151],
        [-38.5751704, -3.767019],
        [-38.5751464, -3.7670314],
        [-38.5749745, -3.7671203],
        [-38.5749507, -3.7671326],
        [-38.5749198, -3.7671486],
      ]
    ),
    criarEstrutura(
      'PAR-ESTRUTURA-ESTACIONAMENTO-1',
      'Estacionamento 1 — Principal / Acesso Lateral (P1)',
      'Estacionamento 1 (P1)',
      'estacionamento',
      null,
      0,
      1,
      true,
      [
        [-38.574372, -3.76646],
        [-38.574208, -3.766549],
        [-38.574384, -3.766878],
        [-38.5746091, -3.7676044],
        [-38.574993, -3.7674049],
        [-38.574937, -3.767332],
        [-38.574844, -3.767384],
        [-38.574643, -3.767006],
        [-38.574688, -3.766982],
        [-38.574666, -3.76694],
        [-38.5746716, -3.7669385],
        [-38.5746281, -3.7668524],
        [-38.5745897, -3.766872],
        [-38.5744205, -3.7665415],
        [-38.574372, -3.76646],
      ]
    ),
    criarEstrutura(
      'PAR-ESTRUTURA-ESTACIONAMENTO-2',
      'Estacionamento 2 — Frontal (P2)',
      'Estacionamento 2 (P2)',
      'estacionamento',
      null,
      0,
      1,
      true,
      [
        [-38.574615, -3.766486],
        [-38.574595, -3.766447],
        [-38.574585, -3.766427],
        [-38.57458, -3.766407],
        [-38.574584, -3.766364],
        [-38.574885, -3.76621],
        [-38.574939, -3.766215],
        [-38.574978, -3.766294],
        [-38.574939, -3.766319],
        [-38.574615, -3.766486],
      ]
    ),
    criarEstrutura(
      'PAR-ESTRUTURA-RAMPA-1',
      'Rampa Acessível PCD 1 — Corredor Principal / Pátio Bloco H',
      'Rampa PCD (Corredor)',
      'rampa',
      'H',
      0,
      2,
      true,
      [
        [-38.574688, -3.766982],
        [-38.574666, -3.76694],
        [-38.574685, -3.76693],
        [-38.574706, -3.766972],
        [-38.574688, -3.766982],
      ]
    ),
    criarEstrutura(
      'PAR-ESTRUTURA-RAMPA-F',
      'Rampa Acessível NTI / Bloco F (Térreo <-> 1º <-> 2º Andar)',
      'Rampa NTI / Bloco F',
      'rampa',
      'F',
      0,
      3,
      true,
      [grid(0.62, 0.78), grid(0.62, 0.96), grid(0.68, 0.96), grid(0.68, 0.78), grid(0.62, 0.78)]
    ),
    criarEstrutura(
      'PAR-ESTRUTURA-RAMPA-2',
      'Rampa Acessível PCD 2 — Praça Central / Pátio Elevado',
      'Rampa PCD (Praça)',
      'rampa',
      'CENTRAL',
      0,
      1,
      true,
      [
        [-38.574792, -3.766929],
        [-38.574721, -3.766797],
        [-38.57474, -3.766787],
        [-38.574811, -3.766919],
        [-38.574792, -3.766929],
      ]
    ),
    criarEstrutura(
      'PAR-ESTRUTURA-AREA-VERDE-1',
      'Área Verde 1 — Jardim (Bloco D / Coordenação)',
      'Área Verde 1',
      'area_verde',
      'D',
      0,
      1,
      false,
      [
        [-38.574931, -3.766553],
        [-38.574714, -3.766668],
        [-38.574681, -3.766605],
        [-38.574898, -3.766491],
        [-38.574931, -3.766553],
      ]
    ),
    criarEstrutura(
      'PAR-ESTRUTURA-AREA-VERDE-2',
      'Área Verde 2 — Jardim (Bloco E / Auditório)',
      'Área Verde 2',
      'area_verde',
      'E',
      0,
      1,
      false,
      [
        [-38.575121, -3.766928],
        [-38.575157, -3.766996],
        [-38.574922, -3.76712],
        [-38.574887, -3.767053],
        [-38.575121, -3.766928],
      ]
    ),
  ],
};

// ============================================================================
// 2. NÓS DE ENTRADAS, QR CODES, CONECTORES VERTICAIS E JUNÇÕES (CAMADA 03)
// ============================================================================
const nosEntradasEJuncao = [
  // Entradas, QR Codes e Passagens (Pavimento 0)
  {
    id: 'PAR-T-PORTARIA',
    nome: 'ENTRADA PRINCIPAL — Av. Senador Fernandes Távora (QR Code)',
    rotulo: 'ENTRADA (QR Code)',
    coord: [-38.574519, -3.766498],
    camada: 'entradas',
    tipo: 'qrcode',
    bloco: 'A',
    pavimento: 0,
    pcd: true,
    slug: 'portaria_principal',
  },
  {
    id: 'PAR-T-ESTAC1-ENTRADA',
    nome: 'Entrada de Veículos — Estacionamento 1',
    rotulo: 'Entrada Estac. 1',
    coord: [-38.574357, -3.766489],
    camada: 'entradas',
    tipo: 'qrcode',
    bloco: 'EXTERNO',
    pavimento: 0,
    pcd: true,
    slug: 'estacionamento1_entrada',
  },
  {
    id: 'PAR-T-ESTAC1-SAIDA',
    nome: 'Saída de Veículos — Estacionamento 1',
    rotulo: 'Saída Estac. 1',
    coord: [-38.574248, -3.766546],
    camada: 'entradas',
    tipo: 'qrcode',
    bloco: 'EXTERNO',
    pavimento: 0,
    pcd: true,
    slug: 'estacionamento1_saida',
  },
  {
    id: 'PAR-T-ESTAC2-ACESSO',
    nome: 'Acesso Estacionamento 2 Frontal (QR Code)',
    rotulo: 'Estacionamento 2 (QR)',
    coord: [-38.574744, -3.766352],
    camada: 'entradas',
    tipo: 'qrcode',
    bloco: 'EXTERNO',
    pavimento: 0,
    pcd: true,
    slug: 'estacionamento2_frontal',
  },
  {
    id: 'PAR-T-ENTRADA-ESTACIONAMENTO',
    nome: 'ESTACIONAMENTO — Acesso Lateral de Veículos e Pedestres (QR Code)',
    rotulo: 'ESTACIONAMENTO (QR)',
    coord: [-38.574591, -3.767175],
    camada: 'entradas',
    tipo: 'qrcode',
    bloco: 'EXTERNO',
    pavimento: 0,
    pcd: true,
    slug: 'entrada_estacionamento',
  },
  {
    id: 'PAR-T-PRACA-CENTRAL',
    nome: 'PRAÇA PRINCIPAL — Pátio de Convivência (QR Code)',
    rotulo: 'PRAÇA (QR)',
    coord: [-38.57491, -3.766758],
    camada: 'entradas',
    tipo: 'intersecao',
    bloco: 'CENTRAL',
    pavimento: 0,
    pcd: true,
    slug: 'praca_central',
  },
  {
    id: 'PAR-T-PILAR-F',
    nome: 'Pilar de Acesso ao Bloco F (QR Code)',
    rotulo: 'Pilar Bloco F (QR)',
    coord: [-38.575248, -3.767036],
    camada: 'entradas',
    tipo: 'intersecao',
    bloco: 'F',
    pavimento: 0,
    pcd: true,
    slug: 'pilar_bloco_f',
  },
  {
    id: 'PAR-T-PASSAGEM-BLOCO-H',
    nome: 'Passagem Inferior sob o Bloco H (Pilotis — Acesso ao Estacionamento)',
    rotulo: 'Passagem sob Bloco H',
    coord: [-38.574787, -3.767075],
    camada: 'entradas',
    tipo: 'passagem_inferior',
    bloco: 'H',
    pavimento: 0,
    pcd: true,
    slug: 'passagem_bloco_h',
  },
  {
    id: 'PAR-T-RAMPA-PCD-2',
    nome: 'Rampa Acessível PCD 2 — Praça Central / Pátio Elevado',
    rotulo: 'Rampa PCD 2',
    coord: [-38.574766, -3.766858],
    camada: 'entradas',
    tipo: 'rampa',
    bloco: 'CENTRAL',
    pavimento: 0,
    pcd: true,
    slug: 'rampa_pcd_2',
  },

  // Conectores Verticais — Térreo (0)
  {
    id: 'PAR-T-ESCADA-F',
    nome: 'Acesso Andares Superiores — Escada Central Torre/Bloco E/Bloco H (Térreo <-> 1º <-> 2º)',
    rotulo: 'Escada Central (Térreo)',
    coord: [-38.574802, -3.766982],
    camada: 'entradas',
    tipo: 'escada',
    bloco: 'E',
    pavimento: 0,
    pcd: false,
  },
  {
    id: 'PAR-T-RAMPA-F',
    nome: 'Acesso Andares Superiores — Rampa / NTI Acessível PCD (Térreo <-> 1º <-> 2º)',
    rotulo: 'Rampa NTI 1º/2º (PCD)',
    coord: [-38.575143, -3.766736],
    camada: 'entradas',
    tipo: 'rampa_elevador',
    bloco: 'F',
    pavimento: 0,
    pcd: true,
  },
  {
    id: 'PAR-T-RAMPA-PCD-1',
    nome: 'Rampa Acessível PCD 1 — Cantina / Bloco H (Térreo -> 1º Andar)',
    rotulo: 'Rampa PCD 1 (Térreo)',
    coord: [-38.574681, -3.766947],
    camada: 'entradas',
    tipo: 'rampa',
    bloco: 'H',
    pavimento: 0,
    pcd: true,
    slug: 'rampa_pcd_1',
  },
  {
    id: 'PAR-T-ELEVADOR-SECRETARIA',
    nome: 'Elevador Acessível PCD (Secretaria do Aluno / LTD)',
    rotulo: 'Elevador PCD',
    coord: [-38.574582, -3.766701],
    camada: 'entradas',
    tipo: 'rampa_elevador',
    bloco: 'A',
    pavimento: 0,
    pcd: true,
    slug: 'elevador_secretaria',
  },
  {
    id: 'PAR-T-ESCADA-SECRETARIA',
    nome: 'Escada de Acesso — 1º Andar Secretaria / Polo EAD',
    rotulo: 'Escada NAE',
    coord: [-38.574573, -3.766737],
    camada: 'entradas',
    tipo: 'escada',
    bloco: 'A',
    pavimento: 0,
    pcd: false,
    slug: 'escada_secretaria',
  },

  // Conectores Verticais — 1º Andar (1)
  {
    id: 'PAR-1-ELEVADOR-SEC',
    nome: 'Chegada Elevador Acessível PCD — Ala Secretaria (1º Andar)',
    rotulo: 'Elevador Secretaria (1º)',
    coord: [-38.574579, -3.7667],
    camada: 'entradas',
    tipo: 'rampa_elevador',
    bloco: 'A',
    pavimento: 1,
    pcd: true,
  },
  {
    id: 'PAR-1-ESCADA-SEC',
    nome: 'Chegada Escada NAE — Ala Secretaria / Polo EAD (1º Andar)',
    rotulo: 'Escada NAE (1º)',
    coord: [-38.57457, -3.766736],
    camada: 'entradas',
    tipo: 'escada',
    bloco: 'A',
    pavimento: 1,
    pcd: false,
  },
  {
    id: 'PAR-1-RAMPA-PCD-1',
    nome: 'Chegada Rampa PCD 1 (Cantina <-> Bloco H 1º Andar)',
    rotulo: 'Rampa PCD 1 (1º)',
    coord: [-38.574684, -3.766946],
    camada: 'entradas',
    tipo: 'rampa',
    bloco: 'H',
    pavimento: 1,
    pcd: true,
  },
  {
    id: 'PAR-1-ESCADA-CENTRAL',
    nome: 'Escada Central — Torre / Bloco E / H (1º Andar)',
    rotulo: 'Escada Central (1º)',
    coord: [-38.574799, -3.766981],
    camada: 'entradas',
    tipo: 'escada',
    bloco: 'E',
    pavimento: 1,
    pcd: false,
  },
  {
    id: 'PAR-1-RAMPA-F',
    nome: 'Passagem Rampa NTI / Bloco F PCD (1º Andar)',
    rotulo: 'Rampa NTI / Bloco F (1º)',
    coord: [-38.575146, -3.766735],
    camada: 'entradas',
    tipo: 'rampa_elevador',
    bloco: 'F',
    pavimento: 1,
    pcd: true,
  },
  {
    id: 'PAR-1-ELEVADOR-H',
    nome: 'Elevador Acessível PCD (Bloco H - 1º Andar <-> 2º Andar)',
    rotulo: 'Elevador H (1º)',
    coord: [-38.574877, -3.767255],
    camada: 'entradas',
    tipo: 'rampa_elevador',
    bloco: 'H',
    pavimento: 1,
    pcd: true,
  },

  // Conectores Verticais — 2º Andar (2)
  {
    id: 'PAR-2-ESCADA-CENTRAL',
    nome: 'Escada Central — Torre / Bloco E / H (2º Andar)',
    rotulo: 'Escada Central (2º)',
    coord: [-38.574796, -3.76698],
    camada: 'entradas',
    tipo: 'escada',
    bloco: 'E',
    pavimento: 2,
    pcd: false,
  },
  {
    id: 'PAR-2-RAMPA-F',
    nome: 'Chegada Rampa NTI / Bloco F PCD (2º Andar)',
    rotulo: 'Rampa NTI / Bloco F (2º)',
    coord: [-38.575149, -3.766734],
    camada: 'entradas',
    tipo: 'rampa_elevador',
    bloco: 'F',
    pavimento: 2,
    pcd: true,
  },
  {
    id: 'PAR-2-ELEVADOR-H',
    nome: 'Elevador Acessível PCD (Bloco H - 2º Andar <-> 1º Andar)',
    rotulo: 'Elevador H (2º)',
    coord: [-38.57488, -3.767254],
    camada: 'entradas',
    tipo: 'rampa_elevador',
    bloco: 'H',
    pavimento: 2,
    pcd: true,
  },

  // Junções de Corredor — Térreo (0)
  ...[
    ['PAR-T-JUNC-MATRICULA', 'Junção Corredor / Matrícula', [-38.574541, -3.76654], 'A'],
    ['PAR-T-JUNC-HUB', 'Junção Corredor / Hub de Carreiras', [-38.574544, -3.766547], 'A'],
    [
      'PAR-T-JUNC-BANHEIRO-FAMILIA',
      'Junção Corredor / Banheiro Família',
      [-38.574555, -3.766568],
      'A',
    ],
    [
      'PAR-T-JUNC-BANHEIROS-ENTRADA',
      'Junção Corredor / Banheiros Entrada',
      [-38.574566, -3.766589],
      'A',
    ],
    ['PAR-T-JUNC-LAB-GESTAO', 'Junção Corredor / LPG', [-38.574569, -3.766596], 'A'],
    [
      'PAR-T-JUNC-LTD',
      'Junção Corredor Esquerdo / Transversal Sul / LTD',
      [-38.574591, -3.766638],
      'A',
    ],
    ['PAR-T-JUNC-ASSISTENCIA', 'Junção Transversal Sul / NPJ', [-38.574795, -3.766534], 'A'],
    [
      'PAR-T-JUNC-COORDENACAO',
      'Junção Transversal Sul / Corredor Direito / Coordenação',
      [-38.57495, -3.766454],
      'C',
    ],
    [
      'PAR-T-JUNC-ELEVADOR-SEC',
      'Junção Corredor / Elevador Secretaria',
      [-38.574614, -3.766684],
      'A',
    ],
    ['PAR-T-JUNC-NAE', 'Junção Corredor / NAE & SEP', [-38.574623, -3.766702], 'A'],
    ['PAR-T-JUNC-ESCADA-SEC', 'Junção Corredor / Escada NAE', [-38.574627, -3.766709], 'A'],
    ['PAR-T-JUNC-CANTINA', 'Junção Corredor / Cantina / Rampa PCD 2', [-38.57467, -3.766793], 'A'],
    [
      'PAR-T-JUNC-CANTINA-R2',
      'Curva Acesso Rampa PCD 2 (Cantina)',
      [-38.57472, -3.766767],
      'CENTRAL',
    ],
    [
      'PAR-T-JUNC-PRACA-R2',
      'Junção Rampa PCD 2 / Praça Principal',
      [-38.574756, -3.766838],
      'CENTRAL',
    ],
    ['PAR-T-JUNC-MESAS', 'Junção Corredor / Área de Mesas', [-38.574706, -3.766863], 'A'],
    [
      'PAR-T-JUNC-ESQ-SUL-H',
      'Curva Corredor Esquerdo / Mesas -> Bloco H',
      [-38.574724, -3.766898],
      'H',
    ],
    ['PAR-T-JUNC-ESQ-CURVA-H', 'Curva Pré-Rampa PCD 1', [-38.57467, -3.766926], 'H'],
    ['PAR-T-JUNC-PILOTIS-SO', 'Pilar Sudoeste Bloco H (Térreo)', [-38.57472, -3.767024], 'H'],
    ['PAR-T-JUNC-E-OESTE', 'Junção Esquerda do Bloco E', [-38.574775, -3.766996], 'E'],
    [
      'PAR-T-JUNC-BANHEIRO-PATIO',
      'Junção Torre / Banheiros do Pátio',
      [-38.574815, -3.766954],
      'H',
    ],
    [
      'PAR-T-TORRE-CENTRAL',
      'Junção Central Torre / Bloco E (Térreo)',
      [-38.574824, -3.766971],
      'E',
    ],
    ['PAR-T-JUNC-PASSAGEM-H', 'Junção Passagem Bloco H / Auditório', [-38.574858, -3.767038], 'H'],
    ['PAR-T-JUNC-AUDITORIO-SUL', 'Esquina Sul Auditório', [-38.574909, -3.767136], 'E'],
    ['PAR-T-JUNC-AUDITORIO', 'Junção Porta Auditório Principal', [-38.57493, -3.767125], 'E'],
    ['PAR-T-JUNC-REFEITORIO', 'Junção Corredor Direito / Refeitório', [-38.574968, -3.766489], 'C'],
    [
      'PAR-T-JUNC-BLOCO-D-DIR',
      'Junção Corredor Direito / Bloco D / C02',
      [-38.575009, -3.76657],
      'D',
    ],
    ['PAR-T-JUNC-D12', 'Junção Bloco D (D01 / D02)', [-38.574923, -3.766614], 'D'],
    ['PAR-T-JUNC-D34', 'Junção Bloco D (D03 / D04)', [-38.574828, -3.766663], 'D'],
    ['PAR-T-JUNC-C01', 'Junção Corredor Direito / C01', [-38.57505, -3.76665], 'C'],
    [
      'PAR-T-JUNC-BIBLIOTECA-PRACA',
      'Junção Praça / Corredor Direito (Biblioteca)',
      [-38.575065, -3.766678],
      'E',
    ],
    ['PAR-T-JUNC-BIBLIOTECA', 'Junção Porta Biblioteca', [-38.575072, -3.766692], 'E'],
    ['PAR-T-JUNC-NTI', 'Junção Corredor Direito / NTI', [-38.57509, -3.766728], 'E'],
    [
      'PAR-T-JUNC-RAMPA-F',
      'Junção Corredor Direito / Rampa NTI (Bloco F)',
      [-38.575104, -3.766756],
      'F',
    ],
    ['PAR-T-JUNC-E49', 'Junção Bloco E (E04 / E09)', [-38.574858, -3.766954], 'E'],
    ['PAR-T-JUNC-ESAUDE8', 'Junção Bloco E (Lab. Saúde / E08)', [-38.574894, -3.766935], 'E'],
    ['PAR-T-JUNC-E37', 'Junção Bloco E (E03 / E07)', [-38.57493, -3.766916], 'E'],
    ['PAR-T-JUNC-E2V', 'Junção Bloco E (1E02 / Vestiário)', [-38.574966, -3.766898], 'E'],
    ['PAR-T-JUNC-E26', 'Junção Bloco E (2E02 / E06)', [-38.575002, -3.766879], 'E'],
    ['PAR-T-JUNC-E15', 'Junção Bloco E (E01 / E05)', [-38.575039, -3.766861], 'E'],
    [
      'PAR-T-JUNC-E-LESTE',
      'Junção Corredor Direito / Bloco E / Banheiros F',
      [-38.575133, -3.766812],
      'F',
    ],
    ['PAR-T-JUNC-F01', 'Junção Bloco F / F01', [-38.575162, -3.766868], 'F'],
    ['PAR-T-JUNC-F02', 'Junção Bloco F / F02', [-38.575191, -3.766924], 'F'],
    [
      'PAR-T-JUNC-F03-TOP',
      'Junção Corredor Topo Auditório / Bloco F',
      [-38.575218, -3.766977],
      'F',
    ],
    ['PAR-T-JUNC-F03', 'Junção Bloco F / F03', [-38.57522, -3.76698], 'F'],
  ].map(([id, nome, coord, bloco]) => ({
    id,
    nome,
    rotulo: nome,
    coord,
    camada: 'entradas',
    tipo: 'intersecao',
    bloco,
    pavimento: 0,
    pcd: true,
  })),

  // Junções de Corredor — 1º Andar (1)
  ...[
    // Ala Secretaria (1º)
    ['PAR-1-JUNC-SEC-CPA', 'Junção Secretaria / CPA (1º)', [-38.574544, -3.76668], 'A'],
    [
      'PAR-1-JUNC-SEC-DESCANSO',
      'Junção Secretaria / Área de Descanso (1º)',
      [-38.574548, -3.766687],
      'A',
    ],
    [
      'PAR-1-JUNC-SEC-MERCADO',
      'Junção Secretaria / Mini Mercado (1º)',
      [-38.574553, -3.766698],
      'A',
    ],
    ['PAR-1-JUNC-SEC-ELEV', 'Junção Secretaria / Elevador PCD (1º)', [-38.57456, -3.766712], 'A'],
    ['PAR-1-JUNC-SEC-WC-MASC', 'Junção Secretaria / WC Masc (1º)', [-38.574567, -3.766726], 'A'],
    ['PAR-1-JUNC-SEC-ESCADA', 'Junção Secretaria / Escada NAE (1º)', [-38.574573, -3.766737], 'A'],
    ['PAR-1-JUNC-SEC-WC-FEM', 'Junção Secretaria / WC Fem (1º)', [-38.574578, -3.766747], 'A'],
    ['PAR-1-JUNC-SEC-PE', 'Junção Secretaria / P.E. (1º)', [-38.57459, -3.76677], 'A'],
    // Bloco H + Torre + E + F (1º)
    ['PAR-1-JUNC-1H101', 'Junção Bloco H / 1H101 / Rampa PCD 1 (1º)', [-38.57472, -3.767024], 'H'],
    ['PAR-1-JUNC-2H101', 'Junção Bloco H / 2H101 (1º)', [-38.574742, -3.767067], 'H'],
    ['PAR-1-JUNC-H102', 'Junção Bloco H / H102 (1º)', [-38.574771, -3.767123], 'H'],
    ['PAR-1-JUNC-H103', 'Junção Bloco H / H103 (1º)', [-38.5748, -3.767179], 'H'],
    ['PAR-1-JUNC-WC-FEM-H', 'Junção Bloco H / WC Fem H (1º)', [-38.574818, -3.767214], 'H'],
    ['PAR-1-JUNC-WC-PCD-FEM-H', 'Junção Bloco H / WC PCD Fem H (1º)', [-38.574832, -3.767242], 'H'],
    ['PAR-1-JUNC-ELEV-H', 'Junção Bloco H / Elevador H (1º)', [-38.574846, -3.76727], 'H'],
    [
      'PAR-1-JUNC-BEB-WC-PCD-MASC-H',
      'Junção Bloco H / Bebedouro & WC PCD Masc (1º)',
      [-38.574861, -3.767298],
      'H',
    ],
    ['PAR-1-JUNC-WC-MASC-H', 'Junção Bloco H / WC Masc H (1º)', [-38.574875, -3.767326], 'H'],
    ['PAR-1-JUNC-TORRE-WC', 'Junção Torre / Banheiros / Escada (1º)', [-38.574802, -3.766982], 'H'],
    ['PAR-1-TORRE-CENTRAL', 'Junção Central Torre / Bloco E (1º)', [-38.574824, -3.766971], 'E'],
    ['PAR-1-JUNC-E104', 'Junção Bloco E / E104 (1º)', [-38.574875, -3.766945], 'E'],
    ['PAR-1-JUNC-E102', 'Junção Bloco E / E102 (1º)', [-38.574905, -3.766929], 'E'],
    ['PAR-1-JUNC-E103', 'Junção Bloco E / E103 (1º)', [-38.574996, -3.766883], 'E'],
    ['PAR-1-JUNC-E101', 'Junção Bloco E / E101 (1º)', [-38.575056, -3.766852], 'E'],
    ['PAR-1-JUNC-E-LESTE', 'Junção Bloco E / Bloco F (1º)', [-38.575133, -3.766812], 'F'],
    ['PAR-1-JUNC-RAMPA-F', 'Junção Rampa NTI / Bloco F (1º)', [-38.575104, -3.766756], 'F'],
    ['PAR-1-JUNC-F101', 'Junção Bloco F / F101 (1º)', [-38.575148, -3.76684], 'F'],
    ['PAR-1-JUNC-F102', 'Junção Bloco F / F102 (1º)', [-38.575169, -3.766882], 'F'],
    ['PAR-1-JUNC-F103', 'Junção Bloco F / F103 (1º)', [-38.575191, -3.766924], 'F'],
    ['PAR-1-JUNC-F104', 'Junção Bloco F / F104 (1º)', [-38.575212, -3.766966], 'F'],
    ['PAR-1-JUNC-F105', 'Junção Bloco F / F105 (1º)', [-38.575234, -3.767008], 'F'],
  ].map(([id, nome, coord, bloco]) => ({
    id,
    nome,
    rotulo: nome,
    coord,
    camada: 'entradas',
    tipo: 'intersecao',
    bloco,
    pavimento: 1,
    pcd: true,
  })),

  // Junções de Corredor — 2º Andar (2)
  ...[
    ['PAR-2-JUNC-H201', 'Junção Bloco H / H201 / Passarela (2º)', [-38.57472, -3.767024], 'H'],
    ['PAR-2-JUNC-H202', 'Junção Bloco H / H202 (2º)', [-38.574746, -3.767074], 'H'],
    ['PAR-2-JUNC-H203', 'Junção Bloco H / H203 (2º)', [-38.574771, -3.767123], 'H'],
    ['PAR-2-JUNC-H204', 'Junção Bloco H / H204 (2º)', [-38.574796, -3.767172], 'H'],
    ['PAR-2-JUNC-WC-FEM-H', 'Junção Bloco H / WC Fem H (2º)', [-38.574818, -3.767214], 'H'],
    ['PAR-2-JUNC-H205', 'Junção Bloco H / H205 (2º)', [-38.574821, -3.767221], 'H'],
    ['PAR-2-JUNC-WC-PCD-FEM-H', 'Junção Bloco H / WC PCD Fem H (2º)', [-38.574832, -3.767242], 'H'],
    ['PAR-2-JUNC-ELEV-H', 'Junção Bloco H / Elevador H (2º)', [-38.574846, -3.76727], 'H'],
    [
      'PAR-2-JUNC-BEB-WC-PCD-MASC-H',
      'Junção Bloco H / Bebedouro & WC PCD Masc (2º)',
      [-38.574861, -3.767298],
      'H',
    ],
    ['PAR-2-JUNC-WC-MASC-H', 'Junção Bloco H / WC Masc H (2º)', [-38.574875, -3.767326], 'H'],
    ['PAR-2-JUNC-TORRE-WC', 'Junção Torre / Banheiros / Escada (2º)', [-38.574802, -3.766982], 'H'],
    ['PAR-2-TORRE-CENTRAL', 'Junção Central Torre / Bloco E (2º)', [-38.574824, -3.766971], 'E'],
    ['PAR-2-JUNC-E207-I', 'Junção Bloco E / 1E207 (2º)', [-38.574854, -3.766956], 'E'],
    ['PAR-2-JUNC-E204-207II', 'Junção Bloco E / E204 & 2E207 (2º)', [-38.574901, -3.766931], 'E'],
    ['PAR-2-JUNC-E203', 'Junção Bloco E / E203 (2º)', [-38.574953, -3.766905], 'E'],
    ['PAR-2-JUNC-E206', 'Junção Bloco E / E206 (2º)', [-38.574963, -3.766899], 'E'],
    ['PAR-2-JUNC-E202', 'Junção Bloco E / E202 (2º)', [-38.575004, -3.766878], 'E'],
    ['PAR-2-JUNC-E205', 'Junção Bloco E / E205 (2º)', [-38.575021, -3.766869], 'E'],
    ['PAR-2-JUNC-E201', 'Junção Bloco E / E201 (2º)', [-38.575056, -3.766852], 'E'],
    ['PAR-2-JUNC-E-LESTE', 'Junção Bloco E / Bloco F (2º)', [-38.575133, -3.766812], 'F'],
    ['PAR-2-JUNC-RAMPA-F', 'Junção Rampa NTI / Bloco F (2º)', [-38.575104, -3.766756], 'F'],
    ['PAR-2-JUNC-F201', 'Junção Bloco F / F201 (2º)', [-38.575148, -3.76684], 'F'],
    ['PAR-2-JUNC-F202', 'Junção Bloco F / F202 (2º)', [-38.575169, -3.766882], 'F'],
    ['PAR-2-JUNC-F203', 'Junção Bloco F / F203 (2º)', [-38.575191, -3.766924], 'F'],
    ['PAR-2-JUNC-F204', 'Junção Bloco F / F204 (2º)', [-38.575212, -3.766966], 'F'],
    ['PAR-2-JUNC-F205', 'Junção Bloco F / F205 (2º)', [-38.575234, -3.767008], 'F'],
  ].map(([id, nome, coord, bloco]) => ({
    id,
    nome,
    rotulo: nome,
    coord,
    camada: 'entradas',
    tipo: 'intersecao',
    bloco,
    pavimento: 2,
    pcd: true,
  })),
];

// ============================================================================
// 3. SALAS, LABORATÓRIOS, BANHEIROS E SERVIÇOS POR PAVIMENTO (CAMADAS 04, 06, 08)
// ============================================================================
const salasTerreo = [
  [
    'PAR-T-MATRICULA',
    'Sala de Matrícula',
    'Sala de Matrícula',
    [-38.574482, -3.76657],
    'atendimento',
    'A',
  ],
  [
    'PAR-T-HUB-CARREIRAS',
    'Hub de Carreiras',
    'Hub de Carreiras',
    [-38.574585, -3.766526],
    'atendimento',
    'A',
  ],
  [
    'PAR-T-BANHEIRO-FAMILIA',
    'Banheiro Família (Corredor de Entrada)',
    'Banheiro Família',
    [-38.574497, -3.766598],
    'banheiro_pcd',
    'A',
  ],
  [
    'PAR-T-BANHEIROS-ENTRADA',
    'Banheiros (Corredor de Entrada — Masc / Fem)',
    'Banheiros',
    [-38.574507, -3.766619],
    'banheiro_pcd',
    'A',
  ],
  [
    'PAR-T-LAB-GESTAO',
    'LPG — Laboratório de Práticas de Gestão',
    'LPG — Lab. de Práticas de Gestão',
    [-38.57461, -3.766576],
    'laboratorio',
    'A',
  ],
  [
    'PAR-T-LTD',
    'LTD — Laboratório de Transformação Digital',
    'LTD',
    [-38.574533, -3.766669],
    'laboratorio',
    'A',
  ],
  [
    'PAR-T-ASSISTENCIA',
    'NPJ — Escritório de Assistência Jurídica',
    'NPJ — Escritório de Assistência Jurídica',
    [-38.574777, -3.766498],
    'atendimento',
    'A',
  ],
  [
    'PAR-T-COORDENACAO',
    'Coordenação de Cursos',
    'Coordenação',
    [-38.574932, -3.766419],
    'coordenacao',
    'C',
  ],
  [
    'PAR-T-NAE',
    'NAE — Núcleo de Apoio Estudantil (Térreo)',
    'NAE — Núcleo de Apoio Estudantil',
    [-38.574565, -3.766732],
    'atendimento',
    'A',
  ],
  ['PAR-T-SEP', 'SEP (Térreo)', 'SEP', [-38.574664, -3.766681], 'atendimento', 'A'],
  ['PAR-T-CANTINA', 'Cantina', 'Cantina', [-38.574612, -3.766823], 'alimentacao', 'A'],
  [
    'PAR-T-D01',
    'D01 — Laboratório de Informática',
    'D01 — Laboratório de Informática',
    [-38.574936, -3.766638],
    'laboratorio',
    'D',
  ],
  [
    'PAR-T-D02',
    'D02 — Laboratório de Informática',
    'D02 — Laboratório de Informática',
    [-38.57491, -3.766589],
    'laboratorio',
    'D',
  ],
  [
    'PAR-T-D03',
    'D03 — Laboratório de Informática',
    'D03 — Laboratório de Informática',
    [-38.574841, -3.766687],
    'laboratorio',
    'D',
  ],
  [
    'PAR-T-D04',
    'D04 — Laboratório de Radiologia',
    'D04 — Laboratório de Radiologia',
    [-38.574816, -3.766638],
    'laboratorio',
    'D',
  ],
  [
    'PAR-T-DML',
    'DML — Depósito de Material de Limpeza (Bloco D - Térreo)',
    'DML',
    [-38.574781, -3.766687],
    'servico',
    'D',
  ],
  [
    'PAR-T-REFEITORIO',
    'Acesso Restrito / Refeitório dos Professores',
    'Refeitório dos Professores',
    [-38.575011, -3.766467],
    'alimentacao',
    'C',
  ],
  [
    'PAR-T-C02',
    'C02 — Saúde / Estética — Laboratório de Fisioterapia',
    'C02 — Saúde / Estética — Lab. de Fisioterapia',
    [-38.575052, -3.766547],
    'laboratorio',
    'C',
  ],
  [
    'PAR-T-C01',
    'C01 — LEPE / LPSS — Laboratório de Informática',
    'C01 — LEPE / LPSS — Lab. de Informática',
    [-38.575093, -3.766628],
    'laboratorio',
    'C',
  ],
  [
    'PAR-T-MESAS',
    'Mesas de Convivência (Praça Principal)',
    'Mesas',
    [-38.574669, -3.766882],
    'convivencia',
    'CENTRAL',
  ],
  [
    'PAR-T-BIBLIOTECA',
    'Biblioteca Central',
    'Biblioteca',
    [-38.575115, -3.76667],
    'biblioteca',
    'E',
  ],
  [
    'PAR-T-NTI',
    'NTI — Núcleo de Tecnologia da Informação',
    'NTI — Núcleo de Tecnologia da Informação',
    [-38.575129, -3.766708],
    'atendimento',
    'E',
  ],
  [
    'PAR-T-BANHEIRO-PATIO',
    'Banheiros (Pátio Central — WC Masc / WC Fem)',
    'Banheiro (Pátio)',
    [-38.574793, -3.766965],
    'banheiro_pcd',
    'H',
  ],
  [
    'PAR-T-E01',
    'E01 — Habilidades Fisioterapêuticas',
    'E01 — Habilidades Fisioterapêuticas',
    [-38.575055, -3.766892],
    'laboratorio',
    'E',
  ],
  [
    'PAR-T-E02-II',
    '2E02 — Laboratório de Avaliação e Medidas em Psicologia',
    '2E02 — Lab. Avaliação e Medidas em Psicologia',
    [-38.575019, -3.766911],
    'laboratorio',
    'E',
  ],
  [
    'PAR-T-E02-I',
    '1E02 — Laboratório de Observação',
    '1E02 — Laboratório de Observação',
    [-38.574983, -3.766929],
    'laboratorio',
    'E',
  ],
  [
    'PAR-T-E03',
    'E03 — Microscopia',
    'E03 — Microscopia',
    [-38.574946, -3.766948],
    'laboratorio',
    'E',
  ],
  [
    'PAR-T-LAB-SAUDE',
    'Laboratório de Saúde (Bloco E - Térreo)',
    'Lab. Saúde',
    [-38.57491, -3.766967],
    'laboratorio',
    'E',
  ],
  ['PAR-T-E04', 'Sala E04 (Bloco E - Térreo)', 'Sala E04', [-38.574874, -3.766985], 'sala', 'E'],
  [
    'PAR-T-E05',
    'E05 — Clínica — Núcleo Integrado de Saúde',
    'E05 — Clínica — Núcleo Integrado de Saúde',
    [-38.575022, -3.766829],
    'laboratorio',
    'E',
  ],
  [
    'PAR-T-E06',
    'E06 — Técnicas de Enfermagem — Semiologia',
    'E06 — Técnicas de Enfermagem — Semiologia',
    [-38.574986, -3.766848],
    'laboratorio',
    'E',
  ],
  [
    'PAR-T-VESTIARIO',
    'Vestiário (Bloco E - Térreo)',
    'Vestiário',
    [-38.57495, -3.766866],
    'servico',
    'E',
  ],
  [
    'PAR-T-E07',
    'E07 — Área Técnica Laboratorial',
    'E07 — Área Técnica Laboratorial',
    [-38.574914, -3.766885],
    'laboratorio',
    'E',
  ],
  [
    'PAR-T-E08',
    'E08 — Sala Multidisciplinar — Química, Saúde e Análises Clínicas',
    'E08 — Sala Multidisciplinar (Química/Saúde)',
    [-38.574878, -3.766903],
    'laboratorio',
    'E',
  ],
  ['PAR-T-E09', 'Sala E09 (Bloco E - Térreo)', 'Sala E09', [-38.574842, -3.766922], 'sala', 'E'],
  [
    'PAR-T-BEBEDOURO-E',
    'Bebedouro (Bloco E - Térreo)',
    'Bebedouro (Bloco E)',
    grid(0.71, 0.64),
    'servico',
    'E',
  ],
  [
    'PAR-T-BANHEIROS-F',
    'Banheiros (Bloco F - Térreo — WC Masc / PCD / Fem)',
    'Banheiros / PCD (Bloco F)',
    [-38.575172, -3.766792],
    'banheiro_pcd',
    'F',
  ],
  [
    'PAR-T-F01',
    'F01 — Laboratório de Informática',
    'F01 — Laboratório de Informática',
    [-38.575201, -3.766848],
    'laboratorio',
    'F',
  ],
  [
    'PAR-T-F02',
    'F02 — Ginástica Artística — Sala de Lutas',
    'F02 — Ginástica Artística — Sala de Lutas',
    [-38.575229, -3.766904],
    'laboratorio',
    'F',
  ],
  [
    'PAR-T-F03',
    'F03 — Tecnologia Farmacêutica',
    'F03 — Tecnologia Farmacêutica',
    [-38.575258, -3.76696],
    'laboratorio',
    'F',
  ],
  [
    'PAR-T-F04',
    'F04 — Laboratório de Informática',
    'F04 — Laboratório de Informática',
    [-38.575261, -3.767061],
    'laboratorio',
    'F',
  ],
  ['PAR-T-AUDITORIO', 'Auditório Principal', 'Auditório', [-38.57496, -3.767185], 'auditorio', 'E'],
  [
    'PAR-T-ESTACIONAMENTO-1',
    'Estacionamento 1 — Principal / Acesso Lateral',
    'Estacionamento 1',
    [-38.574342, -3.766598],
    'estacionamento',
    'EXTERNO',
  ],
  [
    'PAR-T-ESTACIONAMENTO-2',
    'Estacionamento 2 — Frontal',
    'Estacionamento 2',
    [-38.574769, -3.766339],
    'estacionamento',
    'EXTERNO',
  ],
].map(([id, nome, rotulo, coord, tipo, bloco]) => ({
  id,
  nome,
  rotulo,
  coord,
  camada: 'rotulos_salas',
  tipo,
  bloco,
  pavimento: 0,
  pcd: true,
}));

const salasPrimeiroAndar = [
  [
    'PAR-1-SEC-ACESSO-RESTRITO',
    'Acesso Restrito (Ala Secretaria - 1º Andar)',
    'Acesso Restrito (1º)',
    [-38.574535, -3.766663],
    'servico',
    'A',
  ],
  [
    'PAR-1-CPA',
    'Comissão Própria de Avaliação — CPA (1º Andar)',
    'Comissão Própria de Avaliação (1º)',
    [-38.574525, -3.76669],
    'atendimento',
    'A',
  ],
  [
    'PAR-1-AREA-DESCANSO',
    'Área de Descanso / Mesas (Ala Secretaria - 1º Andar)',
    'Área de Descanso (1º)',
    [-38.574565, -3.766679],
    'convivencia',
    'A',
  ],
  [
    'PAR-1-MERCADO',
    'Mini Mercado (Ala Secretaria - 1º Andar)',
    'Mini Mercado (1º)',
    [-38.574534, -3.766708],
    'alimentacao',
    'A',
  ],
  [
    'PAR-1-WC-MASC-SEC',
    'WC Masculino (Ala Secretaria - 1º Andar)',
    'WC Masc Secretaria (1º)',
    [-38.574548, -3.766736],
    'banheiro_pcd',
    'A',
  ],
  [
    'PAR-1-WC-FEM-SEC',
    'WC Feminino (Ala Secretaria - 1º Andar)',
    'WC Fem Secretaria (1º)',
    [-38.574559, -3.766757],
    'banheiro_pcd',
    'A',
  ],
  [
    'PAR-1-SPTI',
    'SPTI — Sala de Professores de T.I. (1º Andar)',
    'SPTI — Sala Prof. T.I. (1º)',
    [-38.574585, -3.766761],
    'coordenacao',
    'A',
  ],
  [
    'PAR-1-PE',
    'P.E. — Pesquisa e Extensão (1º Andar)',
    'P.E. — Pesquisa e Extensão (1º)',
    [-38.574571, -3.76678],
    'coordenacao',
    'A',
  ],
  [
    'PAR-1-COORD-EAD',
    'Coordenação Polo EAD / SPTI (1º Andar)',
    'Coordenação Polo EAD / SPTI (1º)',
    [-38.574596, -3.766782],
    'coordenacao',
    'A',
  ],
  [
    'PAR-1-1H101',
    '1H101 — Análise Sensorial (Bloco H - 1º Andar)',
    '1H101 — Análise Sensorial (1º)',
    [-38.57469, -3.76704],
    'laboratorio',
    'H',
  ],
  [
    'PAR-1-2H101',
    '2H101 — Práticas Dietéticas (Bloco H - 1º Andar)',
    '2H101 — Práticas Dietéticas (1º)',
    [-38.574712, -3.767082],
    'laboratorio',
    'H',
  ],
  [
    'PAR-1-H102',
    'H102 — Laboratório de Anatomia Sintética (Bloco H - 1º Andar)',
    'H102 — Lab. de Anatomia Sintética (1º)',
    [-38.574741, -3.767138],
    'laboratorio',
    'H',
  ],
  [
    'PAR-1-H103',
    'Sala H103 (Bloco H - 1º Andar)',
    'Sala H103 (1º)',
    [-38.57477, -3.767194],
    'sala',
    'H',
  ],
  [
    'PAR-1-BEBEDOURO-H',
    'Bebedouro (Bloco H - 1º Andar)',
    'Bebedouro H (1º)',
    [-38.574831, -3.767314],
    'servico',
    'H',
  ],
  [
    'PAR-1-WC-FEM-H',
    'WC Feminino (Bloco H - 1º Andar)',
    'WC Fem H (1º)',
    [-38.574848, -3.767198],
    'banheiro_pcd',
    'H',
  ],
  [
    'PAR-1-WC-PCD-FEM-H',
    'WC PCD Feminino (Bloco H - 1º Andar)',
    'WC PCD Fem H (1º)',
    [-38.574862, -3.767227],
    'banheiro_pcd',
    'H',
  ],
  [
    'PAR-1-WC-PCD-MASC-H',
    'WC PCD Masculino (Bloco H - 1º Andar)',
    'WC PCD Masc H (1º)',
    [-38.574891, -3.767283],
    'banheiro_pcd',
    'H',
  ],
  [
    'PAR-1-WC-MASC-H',
    'WC Masculino (Bloco H - 1º Andar)',
    'WC Masc H (1º)',
    [-38.574905, -3.767311],
    'banheiro_pcd',
    'H',
  ],
  [
    'PAR-1-WC-MASC-TORRE',
    'Banheiro Masculino & Bebedouro (Torre - 1º Andar)',
    'WC Masc / Bebedouro (1º)',
    [-38.57479, -3.766958],
    'banheiro_pcd',
    'H',
  ],
  [
    'PAR-1-WC-FEM-TORRE',
    'Banheiro Feminino (Torre - 1º Andar)',
    'WC Fem (1º)',
    [-38.574815, -3.767007],
    'banheiro_pcd',
    'H',
  ],
  [
    'PAR-1-E101',
    'Sala E101 (Bloco E - 1º Andar)',
    'Sala E101 (1º)',
    [-38.575072, -3.766883],
    'sala',
    'E',
  ],
  [
    'PAR-1-E102',
    'Sala E102 (Bloco E - 1º Andar)',
    'Sala E102 (1º)',
    [-38.574922, -3.766961],
    'sala',
    'E',
  ],
  [
    'PAR-1-E103',
    'Sala E103 (Bloco E - 1º Andar)',
    'Sala E103 (1º)',
    [-38.574979, -3.766851],
    'sala',
    'E',
  ],
  [
    'PAR-1-E104',
    'Sala E104 (Bloco E - 1º Andar)',
    'Sala E104 (1º)',
    [-38.574859, -3.766913],
    'sala',
    'E',
  ],
  [
    'PAR-1-F101',
    'F101 — Laboratório de Informática (Bloco F - 1º Andar)',
    'F101 — Laboratório de Informática (1º)',
    [-38.575186, -3.76682],
    'laboratorio',
    'F',
  ],
  [
    'PAR-1-F102',
    'F102 — Laboratório de Informática (Bloco F - 1º Andar)',
    'F102 — Laboratório de Informática (1º)',
    [-38.575208, -3.766862],
    'laboratorio',
    'F',
  ],
  [
    'PAR-1-F103',
    'F103 — Habilidades Fisioterapêuticas (Bloco F - 1º Andar)',
    'F103 — Habilidades Fisioterapêuticas (1º)',
    [-38.575229, -3.766904],
    'laboratorio',
    'F',
  ],
  [
    'PAR-1-F104',
    'Sala F104 (Bloco F - 1º Andar)',
    'Sala F104 (1º)',
    [-38.575251, -3.766946],
    'sala',
    'F',
  ],
  [
    'PAR-1-F105',
    'Sala F105 (Bloco F - 1º Andar)',
    'Sala F105 (1º)',
    [-38.575273, -3.766988],
    'sala',
    'F',
  ],
  [
    'PAR-1-F106',
    'Sala F106 (Bloco F - 1º Andar)',
    'Sala F106 (1º)',
    [-38.575261, -3.767061],
    'sala',
    'F',
  ],
].map(([id, nome, rotulo, coord, tipo, bloco]) => ({
  id,
  nome,
  rotulo,
  coord,
  camada: 'rotulos_salas',
  tipo,
  bloco,
  pavimento: 1,
  pcd: true,
}));

const salasSegundoAndar = [
  [
    'PAR-2-H201',
    'Sala H201 (Bloco H - 2º Andar)',
    'Sala H201 (2º)',
    [-38.57469, -3.76704],
    'sala',
    'H',
  ],
  [
    'PAR-2-H202',
    'Sala H202 (Bloco H - 2º Andar)',
    'Sala H202 (2º)',
    [-38.574716, -3.767089],
    'sala',
    'H',
  ],
  [
    'PAR-2-H203',
    'Sala H203 (Bloco H - 2º Andar)',
    'Sala H203 (2º)',
    [-38.574741, -3.767138],
    'sala',
    'H',
  ],
  [
    'PAR-2-H204',
    'Sala H204 (Bloco H - 2º Andar)',
    'Sala H204 (2º)',
    [-38.574766, -3.767187],
    'sala',
    'H',
  ],
  [
    'PAR-2-H205',
    'Sala H205 (Bloco H - 2º Andar)',
    'Sala H205 (2º)',
    [-38.574791, -3.767236],
    'sala',
    'H',
  ],
  [
    'PAR-2-BEBEDOURO-H',
    'Bebedouro (Bloco H - 2º Andar)',
    'Bebedouro H (2º)',
    [-38.574831, -3.767314],
    'servico',
    'H',
  ],
  [
    'PAR-2-WC-FEM-H',
    'WC Feminino (Bloco H - 2º Andar)',
    'WC Fem H (2º)',
    [-38.574848, -3.767198],
    'banheiro_pcd',
    'H',
  ],
  [
    'PAR-2-WC-PCD-FEM-H',
    'WC PCD Feminino (Bloco H - 2º Andar)',
    'WC PCD Fem H (2º)',
    [-38.574862, -3.767227],
    'banheiro_pcd',
    'H',
  ],
  [
    'PAR-2-WC-PCD-MASC-H',
    'WC PCD Masculino (Bloco H - 2º Andar)',
    'WC PCD Masc H (2º)',
    [-38.574891, -3.767283],
    'banheiro_pcd',
    'H',
  ],
  [
    'PAR-2-WC-MASC-H',
    'WC Masculino (Bloco H - 2º Andar)',
    'WC Masc H (2º)',
    [-38.574905, -3.767311],
    'banheiro_pcd',
    'H',
  ],
  [
    'PAR-2-WC-MASC-TORRE',
    'Banheiro Masculino & Bebedouro (Torre - 2º Andar)',
    'WC Masc / Bebedouro (2º)',
    [-38.57479, -3.766958],
    'banheiro_pcd',
    'H',
  ],
  [
    'PAR-2-WC-FEM-TORRE',
    'Banheiro Feminino (Torre - 2º Andar)',
    'WC Fem (2º)',
    [-38.574815, -3.767007],
    'banheiro_pcd',
    'H',
  ],
  [
    'PAR-2-E201',
    'Sala E201 (Bloco E - 2º Andar)',
    'Sala E201 (2º)',
    [-38.575072, -3.766883],
    'sala',
    'E',
  ],
  [
    'PAR-2-E202',
    'Sala E202 (Bloco E - 2º Andar)',
    'Sala E202 (2º)',
    [-38.57502, -3.76691],
    'sala',
    'E',
  ],
  [
    'PAR-2-E203',
    'Sala E203 (Bloco E - 2º Andar)',
    'Sala E203 (2º)',
    [-38.574969, -3.766936],
    'sala',
    'E',
  ],
  [
    'PAR-2-E204',
    'Sala E204 (Bloco E - 2º Andar)',
    'Sala E204 (2º)',
    [-38.574917, -3.766963],
    'sala',
    'E',
  ],
  [
    'PAR-2-E205',
    'Sala E205 (Bloco E - 2º Andar)',
    'Sala E205 (2º)',
    [-38.575005, -3.766838],
    'sala',
    'E',
  ],
  [
    'PAR-2-E206',
    'Sala E206 (Bloco E - 2º Andar)',
    'Sala E206 (2º)',
    [-38.574947, -3.766868],
    'sala',
    'E',
  ],
  [
    'PAR-2-E207-II',
    'Sala E207-II (Bloco E - 2º Andar)',
    'Sala E207 (II) (2º)',
    [-38.574885, -3.7669],
    'sala',
    'E',
  ],
  [
    'PAR-2-E207-I',
    'Sala E207-I (Bloco E - 2º Andar)',
    'Sala E207 (I) (2º)',
    [-38.574838, -3.766924],
    'sala',
    'E',
  ],
  [
    'PAR-2-F201',
    'Sala F201 (Bloco F - 2º Andar)',
    'Sala F201 (2º)',
    [-38.575186, -3.76682],
    'sala',
    'F',
  ],
  [
    'PAR-2-F202',
    'Sala F202 (Bloco F - 2º Andar)',
    'Sala F202 (2º)',
    [-38.575208, -3.766862],
    'sala',
    'F',
  ],
  [
    'PAR-2-F203',
    'Sala F203 (Bloco F - 2º Andar)',
    'Sala F203 (2º)',
    [-38.575229, -3.766904],
    'sala',
    'F',
  ],
  [
    'PAR-2-F204',
    'Sala F204 (Bloco F - 2º Andar)',
    'Sala F204 (2º)',
    [-38.575251, -3.766946],
    'sala',
    'F',
  ],
  [
    'PAR-2-F205',
    'Sala F205 (Bloco F - 2º Andar)',
    'Sala F205 (2º)',
    [-38.575273, -3.766988],
    'sala',
    'F',
  ],
  [
    'PAR-2-F206',
    'Sala F206 (Bloco F - 2º Andar)',
    'Sala F206 (2º)',
    [-38.575261, -3.767061],
    'sala',
    'F',
  ],
].map(([id, nome, rotulo, coord, tipo, bloco]) => ({
  id,
  nome,
  rotulo,
  coord,
  camada: 'rotulos_salas',
  tipo,
  bloco,
  pavimento: 2,
  pcd: true,
}));

// Índice rápido de coordenadas para garantir encaixe exato entre nós e arestas
const coordsPorId = new Map();
for (const no of [
  ...nosEntradasEJuncao,
  ...salasTerreo,
  ...salasPrimeiroAndar,
  ...salasSegundoAndar,
]) {
  coordsPorId.set(no.id, no.coord);
}

function criarCorredor(id, nome, rotulo, source, target, pavimento = 0, pcd = true, extras = {}) {
  const c1 = coordsPorId.get(source);
  const c2 = coordsPorId.get(target);
  if (!c1 || !c2) {
    throw new Error(`Nó inexistente ao criar corredor ${id}: ${source} -> ${target}`);
  }
  const coords = [c1, c2];
  const dist = getDistance(c1, c2);
  const weight = extras.transicao_andar
    ? Math.max(4.0, Number(dist.toFixed(1)))
    : Math.max(0.1, Number(dist.toFixed(1)));
  return {
    type: 'Feature',
    id,
    geometry: {
      type: 'LineString',
      coordinates: coords,
    },
    properties: {
      id,
      nome,
      rotulo,
      camada: 'corredores',
      source,
      target,
      weight,
      pavimento,
      acessivel_pcd: pcd,
      transicao_andar: Boolean(extras.transicao_andar),
      ...extras,
    },
  };
}

function conectarCadeia(prefixo, rotulo, bloco, pavimento, nodeIds, pcd = true, extras = {}) {
  const segmentos = [];
  for (let i = 0; i < nodeIds.length - 1; i += 1) {
    const src = nodeIds[i];
    const tgt = nodeIds[i + 1];
    segmentos.push(
      criarCorredor(
        `${prefixo}-${i + 1}`,
        `${rotulo} (${src} <-> ${tgt})`,
        rotulo,
        src,
        tgt,
        pavimento,
        pcd,
        {
          bloco,
          ...extras,
        }
      )
    );
  }
  return segmentos;
}

// ============================================================================
// 4. CORREDORES E RAMAIS POR PAVIMENTO (100% SEGMENTADOS NÓ-A-NÓ)
// ============================================================================
const camada02 = {
  type: 'FeatureCollection',
  name: '02_corredores_centerlines',
  features: [
    // Eixo Esquerdo Principal
    ...conectarCadeia('PAR-CORR-EIXO-ESQ', 'Corredor Principal', 'A', 0, [
      'PAR-T-PORTARIA',
      'PAR-T-JUNC-MATRICULA',
      'PAR-T-JUNC-HUB',
      'PAR-T-JUNC-BANHEIRO-FAMILIA',
      'PAR-T-JUNC-BANHEIROS-ENTRADA',
      'PAR-T-JUNC-LAB-GESTAO',
      'PAR-T-JUNC-LTD',
      'PAR-T-JUNC-ELEVADOR-SEC',
      'PAR-T-JUNC-NAE',
      'PAR-T-JUNC-ESCADA-SEC',
      'PAR-T-JUNC-CANTINA',
      'PAR-T-JUNC-MESAS',
      'PAR-T-JUNC-ESQ-SUL-H',
      'PAR-T-JUNC-ESQ-CURVA-H',
      'PAR-T-RAMPA-PCD-1',
      'PAR-T-JUNC-PILOTIS-SO',
      'PAR-T-JUNC-E-OESTE',
      'PAR-T-TORRE-CENTRAL',
    ]),
    // Rampa PCD 2 (Cantina <-> Praça <-> Torre Central)
    ...conectarCadeia('PAR-CORR-RAMPA-PCD-2', 'Rampa PCD 2', 'CENTRAL', 0, [
      'PAR-T-JUNC-CANTINA',
      'PAR-T-JUNC-CANTINA-R2',
      'PAR-T-JUNC-PRACA-R2',
      'PAR-T-RAMPA-PCD-2',
      'PAR-T-JUNC-BANHEIRO-PATIO',
      'PAR-T-TORRE-CENTRAL',
    ]),
    // Transversal Sul (LTD -> NPJ -> Coordenação)
    ...conectarCadeia('PAR-CORR-TRANSV-SUL', 'Transversal Coordenação', 'A', 0, [
      'PAR-T-JUNC-LTD',
      'PAR-T-JUNC-ASSISTENCIA',
      'PAR-T-JUNC-COORDENACAO',
    ]),
    // Praça Central -> Biblioteca
    ...conectarCadeia('PAR-CORR-PRACA-BIB', 'Rampa PCD 2 <-> Praça <-> Biblioteca', 'CENTRAL', 0, [
      'PAR-T-JUNC-PRACA-R2',
      'PAR-T-PRACA-CENTRAL',
      'PAR-T-JUNC-BIBLIOTECA-PRACA',
    ]),
    // Eixo Direito Principal
    ...conectarCadeia('PAR-CORR-EIXO-DIR', 'Corredor Direito', 'C', 0, [
      'PAR-T-JUNC-COORDENACAO',
      'PAR-T-JUNC-REFEITORIO',
      'PAR-T-JUNC-BLOCO-D-DIR',
      'PAR-T-JUNC-C01',
      'PAR-T-JUNC-BIBLIOTECA-PRACA',
      'PAR-T-JUNC-BIBLIOTECA',
      'PAR-T-JUNC-NTI',
      'PAR-T-JUNC-RAMPA-F',
      'PAR-T-JUNC-E-LESTE',
      'PAR-T-JUNC-F01',
      'PAR-T-JUNC-F02',
      'PAR-T-JUNC-F03-TOP',
      'PAR-T-JUNC-F03',
      'PAR-T-PILAR-F',
      'PAR-T-F04',
    ]),
    // Bloco D
    ...conectarCadeia('PAR-CORR-BLOCO-D', 'Corredor Bloco D', 'D', 0, [
      'PAR-T-JUNC-BLOCO-D-DIR',
      'PAR-T-JUNC-D12',
      'PAR-T-JUNC-D34',
      'PAR-T-DML',
    ]),
    // Bloco E (inclui Bebedouro Bloco E na cabeceira leste)
    ...conectarCadeia('PAR-CORR-BLOCO-E', 'Corredor Bloco E', 'E', 0, [
      'PAR-T-TORRE-CENTRAL',
      'PAR-T-JUNC-E49',
      'PAR-T-JUNC-ESAUDE8',
      'PAR-T-JUNC-E37',
      'PAR-T-JUNC-E2V',
      'PAR-T-JUNC-E26',
      'PAR-T-JUNC-E15',
      'PAR-T-BEBEDOURO-E',
      'PAR-T-JUNC-E-LESTE',
    ]),
    // Topo Auditório -> Bloco F
    ...conectarCadeia('PAR-CORR-TOPO-AUD', 'Acesso Auditório', 'E', 0, [
      'PAR-T-TORRE-CENTRAL',
      'PAR-T-JUNC-PASSAGEM-H',
      'PAR-T-JUNC-AUDITORIO-SUL',
      'PAR-T-JUNC-AUDITORIO',
      'PAR-T-JUNC-F03-TOP',
    ]),
    // Passagem sob Pilotis Bloco H -> Estacionamento 1
    ...conectarCadeia(
      'PAR-CORR-RAMAL-ESTACIONAMENTO',
      'Passagem sob Bloco H',
      'H',
      0,
      ['PAR-T-JUNC-PASSAGEM-H', 'PAR-T-PASSAGEM-BLOCO-H', 'PAR-T-ENTRADA-ESTACIONAMENTO'],
      true,
      { tipo_passagem: 'sob_edificacao' }
    ),
    // Acessos Externos / Estacionamentos
    criarCorredor(
      'PAR-RAMAL-ESTAC1-PORTARIA',
      'Estac. 1 <-> Portaria',
      '',
      'PAR-T-PORTARIA',
      'PAR-T-ESTAC1-ENTRADA',
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-ESTAC1-SAIDA',
      'Estac. 1 Entrada <-> Saída',
      '',
      'PAR-T-ESTAC1-ENTRADA',
      'PAR-T-ESTAC1-SAIDA',
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-ESTAC1-PATIO',
      'Estac. 1 Entrada <-> Pátio',
      '',
      'PAR-T-ESTAC1-ENTRADA',
      'PAR-T-ESTACIONAMENTO-1',
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-ESTAC2-PORTARIA',
      'Estac. 2 <-> Portaria',
      '',
      'PAR-T-PORTARIA',
      'PAR-T-ESTAC2-ACESSO',
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-ESTAC2-PATIO',
      'Estac. 2 QR <-> Pátio',
      '',
      'PAR-T-ESTAC2-ACESSO',
      'PAR-T-ESTACIONAMENTO-2',
      0,
      true
    ),
    // Ramais de Portas — Térreo
    criarCorredor(
      'PAR-RAMAL-MATRICULA',
      'Acesso Sala de Matrícula',
      '',
      'PAR-T-JUNC-MATRICULA',
      'PAR-T-MATRICULA',
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-HUB',
      'Acesso Hub de Carreiras',
      '',
      'PAR-T-JUNC-HUB',
      'PAR-T-HUB-CARREIRAS',
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-BANHEIRO-FAMILIA',
      'Acesso Banheiro Família',
      '',
      'PAR-T-JUNC-BANHEIRO-FAMILIA',
      'PAR-T-BANHEIRO-FAMILIA',
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-BANHEIROS1',
      'Acesso Banheiros Entrada',
      '',
      'PAR-T-JUNC-BANHEIROS-ENTRADA',
      'PAR-T-BANHEIROS-ENTRADA',
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-LAB-GESTAO',
      'Acesso LPG',
      '',
      'PAR-T-JUNC-LAB-GESTAO',
      'PAR-T-LAB-GESTAO',
      0,
      true
    ),
    criarCorredor('PAR-RAMAL-LTD', 'Acesso LTD', '', 'PAR-T-JUNC-LTD', 'PAR-T-LTD', 0, true),
    criarCorredor(
      'PAR-RAMAL-ASSISTENCIA',
      'Acesso NPJ',
      '',
      'PAR-T-JUNC-ASSISTENCIA',
      'PAR-T-ASSISTENCIA',
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-ELEVADOR-SECRETARIA',
      'Acesso Elevador Acessível PCD (Secretaria / LTD)',
      '',
      'PAR-T-JUNC-ELEVADOR-SEC',
      'PAR-T-ELEVADOR-SECRETARIA',
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-NAE',
      'Acesso NAE — Núcleo de Apoio Estudantil',
      '',
      'PAR-T-JUNC-NAE',
      'PAR-T-NAE',
      0,
      true
    ),
    criarCorredor('PAR-RAMAL-SEP', 'Acesso SEP', '', 'PAR-T-JUNC-NAE', 'PAR-T-SEP', 0, true),
    criarCorredor(
      'PAR-RAMAL-ESCADA-SECRETARIA',
      'Acesso Escada (Entrada Térreo <-> 1º Andar Secretaria)',
      '',
      'PAR-T-JUNC-ESCADA-SEC',
      'PAR-T-ESCADA-SECRETARIA',
      0,
      false
    ),
    criarCorredor(
      'PAR-RAMAL-CANTINA',
      'Acesso Cantina',
      '',
      'PAR-T-JUNC-CANTINA',
      'PAR-T-CANTINA',
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-MESAS',
      'Acesso Área de Mesas',
      '',
      'PAR-T-JUNC-MESAS',
      'PAR-T-MESAS',
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-BANHEIRO2',
      'Acesso Banheiros Pátio',
      '',
      'PAR-T-JUNC-BANHEIRO-PATIO',
      'PAR-T-BANHEIRO-PATIO',
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-ACESSO-ESQ',
      'Acesso Escada Central (Térreo)',
      '',
      'PAR-T-TORRE-CENTRAL',
      'PAR-T-ESCADA-F',
      0,
      false
    ),
    criarCorredor(
      'PAR-RAMAL-AUDITORIO',
      'Acesso Auditório Principal',
      '',
      'PAR-T-JUNC-AUDITORIO',
      'PAR-T-AUDITORIO',
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-COORDENACAO',
      'Acesso Coordenação',
      '',
      'PAR-T-JUNC-COORDENACAO',
      'PAR-T-COORDENACAO',
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-REFEITORIO',
      'Acesso Refeitório dos Professores',
      '',
      'PAR-T-JUNC-REFEITORIO',
      'PAR-T-REFEITORIO',
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-C02',
      'Acesso Sala C02',
      '',
      'PAR-T-JUNC-BLOCO-D-DIR',
      'PAR-T-C02',
      0,
      true
    ),
    criarCorredor('PAR-RAMAL-D01', 'Acesso Sala D01', '', 'PAR-T-JUNC-D12', 'PAR-T-D01', 0, true),
    criarCorredor('PAR-RAMAL-D02', 'Acesso Sala D02', '', 'PAR-T-JUNC-D12', 'PAR-T-D02', 0, true),
    criarCorredor('PAR-RAMAL-D03', 'Acesso Sala D03', '', 'PAR-T-JUNC-D34', 'PAR-T-D03', 0, true),
    criarCorredor('PAR-RAMAL-D04', 'Acesso Sala D04', '', 'PAR-T-JUNC-D34', 'PAR-T-D04', 0, true),
    criarCorredor('PAR-RAMAL-C01', 'Acesso Sala C01', '', 'PAR-T-JUNC-C01', 'PAR-T-C01', 0, true),
    criarCorredor(
      'PAR-RAMAL-BIBLIOTECA',
      'Acesso Biblioteca',
      '',
      'PAR-T-JUNC-BIBLIOTECA',
      'PAR-T-BIBLIOTECA',
      0,
      true
    ),
    criarCorredor('PAR-RAMAL-NTI', 'Acesso NTI', '', 'PAR-T-JUNC-NTI', 'PAR-T-NTI', 0, true),
    criarCorredor(
      'PAR-RAMAL-ACESSO-DIR',
      'Acesso Rampa NTI / Bloco F',
      '',
      'PAR-T-JUNC-RAMPA-F',
      'PAR-T-RAMPA-F',
      0,
      true
    ),
    criarCorredor('PAR-RAMAL-E04', 'Acesso Sala E04', '', 'PAR-T-JUNC-E49', 'PAR-T-E04', 0, true),
    criarCorredor('PAR-RAMAL-E09', 'Acesso Sala E09', '', 'PAR-T-JUNC-E49', 'PAR-T-E09', 0, true),
    criarCorredor(
      'PAR-RAMAL-LAB-SAUDE',
      'Acesso Lab. Saúde',
      '',
      'PAR-T-JUNC-ESAUDE8',
      'PAR-T-LAB-SAUDE',
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-E08',
      'Acesso Sala E08',
      '',
      'PAR-T-JUNC-ESAUDE8',
      'PAR-T-E08',
      0,
      true
    ),
    criarCorredor('PAR-RAMAL-E03', 'Acesso Sala E03', '', 'PAR-T-JUNC-E37', 'PAR-T-E03', 0, true),
    criarCorredor('PAR-RAMAL-E07', 'Acesso Sala E07', '', 'PAR-T-JUNC-E37', 'PAR-T-E07', 0, true),
    criarCorredor(
      'PAR-RAMAL-E02-I',
      'Acesso Sala 1E02',
      '',
      'PAR-T-JUNC-E2V',
      'PAR-T-E02-I',
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-VESTIARIO',
      'Acesso Vestiário',
      '',
      'PAR-T-JUNC-E2V',
      'PAR-T-VESTIARIO',
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-E02-II',
      'Acesso Sala 2E02',
      '',
      'PAR-T-JUNC-E26',
      'PAR-T-E02-II',
      0,
      true
    ),
    criarCorredor('PAR-RAMAL-E06', 'Acesso Sala E06', '', 'PAR-T-JUNC-E26', 'PAR-T-E06', 0, true),
    criarCorredor('PAR-RAMAL-E01', 'Acesso Sala E01', '', 'PAR-T-JUNC-E15', 'PAR-T-E01', 0, true),
    criarCorredor('PAR-RAMAL-E05', 'Acesso Sala E05', '', 'PAR-T-JUNC-E15', 'PAR-T-E05', 0, true),
    criarCorredor(
      'PAR-RAMAL-BANHEIROS-F',
      'Acesso Banheiros Bloco F',
      '',
      'PAR-T-JUNC-E-LESTE',
      'PAR-T-BANHEIROS-F',
      0,
      true
    ),
    criarCorredor('PAR-RAMAL-F01', 'Acesso Sala F01', '', 'PAR-T-JUNC-F01', 'PAR-T-F01', 0, true),
    criarCorredor('PAR-RAMAL-F02', 'Acesso Sala F02', '', 'PAR-T-JUNC-F02', 'PAR-T-F02', 0, true),
    criarCorredor('PAR-RAMAL-F03', 'Acesso Sala F03', '', 'PAR-T-JUNC-F03', 'PAR-T-F03', 0, true),
  ],
};

const camada05 = {
  type: 'FeatureCollection',
  name: '05_corredores_1_andar',
  features: [
    // Transições Verticais 0 <-> 1
    criarCorredor(
      'PAR-VERT-0-1-ELEV-SEC',
      'Elevador Secretaria (Térreo <-> 1º Andar)',
      'Elevador Secretaria',
      'PAR-T-ELEVADOR-SECRETARIA',
      'PAR-1-ELEVADOR-SEC',
      1,
      true,
      { transicao_andar: true }
    ),
    criarCorredor(
      'PAR-VERT-0-1-ESC-SEC',
      'Escada NAE / Secretaria (Térreo <-> 1º Andar)',
      'Escada NAE',
      'PAR-T-ESCADA-SECRETARIA',
      'PAR-1-ESCADA-SEC',
      1,
      false,
      { transicao_andar: true }
    ),
    criarCorredor(
      'PAR-VERT-0-1-RAMPA-PCD-1',
      'Rampa da Cantina (Térreo <-> 1º Andar Bloco H)',
      'Rampa PCD 1',
      'PAR-T-RAMPA-PCD-1',
      'PAR-1-RAMPA-PCD-1',
      1,
      true,
      { transicao_andar: true }
    ),
    criarCorredor(
      'PAR-VERT-0-1-ESC-CENTRAL',
      'Escada Central (Térreo <-> 1º Andar)',
      'Escada Central',
      'PAR-T-ESCADA-F',
      'PAR-1-ESCADA-CENTRAL',
      1,
      false,
      { transicao_andar: true }
    ),
    criarCorredor(
      'PAR-VERT-0-1-RAMPA-F',
      'Rampa NTI / Bloco F (Térreo <-> 1º Andar)',
      'Rampa NTI',
      'PAR-T-RAMPA-F',
      'PAR-1-RAMPA-F',
      1,
      true,
      { transicao_andar: true }
    ),

    // Subgrafo Isolado — Ala Secretaria (1º Andar)
    ...conectarCadeia('PAR-1-CORR-SEC', 'Corredor 1º (Secretaria)', 'A', 1, [
      'PAR-1-SEC-ACESSO-RESTRITO',
      'PAR-1-JUNC-SEC-CPA',
      'PAR-1-JUNC-SEC-DESCANSO',
      'PAR-1-JUNC-SEC-MERCADO',
      'PAR-1-JUNC-SEC-ELEV',
      'PAR-1-JUNC-SEC-WC-MASC',
      'PAR-1-JUNC-SEC-ESCADA',
      'PAR-1-JUNC-SEC-WC-FEM',
      'PAR-1-SPTI',
      'PAR-1-JUNC-SEC-PE',
      'PAR-1-COORD-EAD',
    ]),
    criarCorredor(
      'PAR-1-RAMAL-SEC-CPA',
      'Acesso Comissão Própria de Avaliação (1º Andar)',
      '',
      'PAR-1-JUNC-SEC-CPA',
      'PAR-1-CPA',
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-SEC-DESCANSO',
      'Acesso Área de Descanso (1º Andar)',
      '',
      'PAR-1-JUNC-SEC-DESCANSO',
      'PAR-1-AREA-DESCANSO',
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-SEC-MERCADO',
      'Acesso Mini Mercado (1º Andar)',
      '',
      'PAR-1-JUNC-SEC-MERCADO',
      'PAR-1-MERCADO',
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-SEC-ELEV',
      'Acesso Elevador Secretaria (1º Andar)',
      '',
      'PAR-1-JUNC-SEC-ELEV',
      'PAR-1-ELEVADOR-SEC',
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-SEC-WC-MASC',
      'Acesso WC Masculino Secretaria (1º Andar)',
      '',
      'PAR-1-JUNC-SEC-WC-MASC',
      'PAR-1-WC-MASC-SEC',
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-SEC-ESCADA',
      'Acesso Escada NAE (1º Andar)',
      '',
      'PAR-1-JUNC-SEC-ESCADA',
      'PAR-1-ESCADA-SEC',
      1,
      false
    ),
    criarCorredor(
      'PAR-1-RAMAL-SEC-WC-FEM',
      'Acesso WC Feminino Secretaria (1º Andar)',
      '',
      'PAR-1-JUNC-SEC-WC-FEM',
      'PAR-1-WC-FEM-SEC',
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-SEC-PE',
      'Acesso P.E. — Pesquisa e Extensão (1º Andar)',
      '',
      'PAR-1-JUNC-SEC-PE',
      'PAR-1-PE',
      1,
      true
    ),

    // Bloco H + Passarela Torre (1º Andar)
    ...conectarCadeia('PAR-1-CORR-H', 'Corredor 1º Andar (Bloco H)', 'H', 1, [
      'PAR-1-JUNC-1H101',
      'PAR-1-JUNC-2H101',
      'PAR-1-JUNC-H102',
      'PAR-1-JUNC-H103',
      'PAR-1-JUNC-WC-FEM-H',
      'PAR-1-JUNC-WC-PCD-FEM-H',
      'PAR-1-JUNC-ELEV-H',
      'PAR-1-JUNC-BEB-WC-PCD-MASC-H',
      'PAR-1-JUNC-WC-MASC-H',
    ]),
    criarCorredor(
      'PAR-1-RAMAL-RAMPA-PCD-1',
      'Chegada Rampa PCD 1 -> Bloco H (1º)',
      '',
      'PAR-1-RAMPA-PCD-1',
      'PAR-1-JUNC-1H101',
      1,
      true
    ),
    ...conectarCadeia('PAR-1-CONEXAO-H-TORRE', 'Passarela Bloco H <-> E (1º)', 'H', 1, [
      'PAR-1-JUNC-1H101',
      'PAR-1-JUNC-TORRE-WC',
      'PAR-1-TORRE-CENTRAL',
    ]),
    criarCorredor(
      'PAR-1-RAMAL-ESCADA-CENTRAL',
      'Acesso Escada Central (1º)',
      '',
      'PAR-1-JUNC-TORRE-WC',
      'PAR-1-ESCADA-CENTRAL',
      1,
      false
    ),
    criarCorredor(
      'PAR-1-RAMAL-WC-MASC-TORRE',
      'Acesso WC Masc Torre (1º)',
      '',
      'PAR-1-JUNC-TORRE-WC',
      'PAR-1-WC-MASC-TORRE',
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-WC-FEM-TORRE',
      'Acesso WC Fem Torre (1º)',
      '',
      'PAR-1-JUNC-TORRE-WC',
      'PAR-1-WC-FEM-TORRE',
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-1H101',
      'Acesso 1H101',
      '',
      'PAR-1-JUNC-1H101',
      'PAR-1-1H101',
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-2H101',
      'Acesso 2H101',
      '',
      'PAR-1-JUNC-2H101',
      'PAR-1-2H101',
      1,
      true
    ),
    criarCorredor('PAR-1-RAMAL-H102', 'Acesso H102', '', 'PAR-1-JUNC-H102', 'PAR-1-H102', 1, true),
    criarCorredor('PAR-1-RAMAL-H103', 'Acesso H103', '', 'PAR-1-JUNC-H103', 'PAR-1-H103', 1, true),
    criarCorredor(
      'PAR-1-RAMAL-BEBEDOURO-H',
      'Acesso Bebedouro H (1º)',
      '',
      'PAR-1-JUNC-BEB-WC-PCD-MASC-H',
      'PAR-1-BEBEDOURO-H',
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-WC-FEM-H',
      'Acesso WC Fem H (1º)',
      '',
      'PAR-1-JUNC-WC-FEM-H',
      'PAR-1-WC-FEM-H',
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-WC-PCD-FEM-H',
      'Acesso WC PCD Fem H (1º)',
      '',
      'PAR-1-JUNC-WC-PCD-FEM-H',
      'PAR-1-WC-PCD-FEM-H',
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-ELEV-H',
      'Acesso Elevador H (1º)',
      '',
      'PAR-1-JUNC-ELEV-H',
      'PAR-1-ELEVADOR-H',
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-WC-PCD-MASC-H',
      'Acesso WC PCD Masc H (1º)',
      '',
      'PAR-1-JUNC-BEB-WC-PCD-MASC-H',
      'PAR-1-WC-PCD-MASC-H',
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-WC-MASC-H',
      'Acesso WC Masc H (1º)',
      '',
      'PAR-1-JUNC-WC-MASC-H',
      'PAR-1-WC-MASC-H',
      1,
      true
    ),

    // Bloco E (1º Andar)
    ...conectarCadeia('PAR-1-CORR-E', 'Corredor 1º Andar (Bloco E)', 'E', 1, [
      'PAR-1-TORRE-CENTRAL',
      'PAR-1-JUNC-E104',
      'PAR-1-JUNC-E102',
      'PAR-1-JUNC-E103',
      'PAR-1-JUNC-E101',
      'PAR-1-JUNC-E-LESTE',
    ]),
    criarCorredor(
      'PAR-1-RAMAL-E104',
      'Acesso Sala E104',
      '',
      'PAR-1-JUNC-E104',
      'PAR-1-E104',
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-E102',
      'Acesso Sala E102',
      '',
      'PAR-1-JUNC-E102',
      'PAR-1-E102',
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-E103',
      'Acesso Sala E103',
      '',
      'PAR-1-JUNC-E103',
      'PAR-1-E103',
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-E101',
      'Acesso Sala E101',
      '',
      'PAR-1-JUNC-E101',
      'PAR-1-E101',
      1,
      true
    ),

    // Bloco F (1º Andar)
    ...conectarCadeia('PAR-1-CORR-F', 'Corredor 1º Andar (Bloco F)', 'F', 1, [
      'PAR-1-JUNC-RAMPA-F',
      'PAR-1-JUNC-E-LESTE',
      'PAR-1-JUNC-F101',
      'PAR-1-JUNC-F102',
      'PAR-1-JUNC-F103',
      'PAR-1-JUNC-F104',
      'PAR-1-JUNC-F105',
      'PAR-1-F106',
    ]),
    criarCorredor(
      'PAR-1-RAMAL-PCD',
      'Conexão Rampa NTI / Bloco F (1º)',
      '',
      'PAR-1-RAMPA-F',
      'PAR-1-JUNC-RAMPA-F',
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-F101',
      'Acesso Sala F101',
      '',
      'PAR-1-JUNC-F101',
      'PAR-1-F101',
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-F102',
      'Acesso Sala F102',
      '',
      'PAR-1-JUNC-F102',
      'PAR-1-F102',
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-F103',
      'Acesso Sala F103',
      '',
      'PAR-1-JUNC-F103',
      'PAR-1-F103',
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-F104',
      'Acesso Sala F104',
      '',
      'PAR-1-JUNC-F104',
      'PAR-1-F104',
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-F105',
      'Acesso Sala F105',
      '',
      'PAR-1-JUNC-F105',
      'PAR-1-F105',
      1,
      true
    ),
  ],
};

const camada07 = {
  type: 'FeatureCollection',
  name: '07_corredores_2_andar',
  features: [
    // Transições Verticais 1 <-> 2
    criarCorredor(
      'PAR-VERT-1-2-ELEV-H',
      'Elevador Bloco H (1º <-> 2º Andar)',
      'Elevador Bloco H',
      'PAR-1-ELEVADOR-H',
      'PAR-2-ELEVADOR-H',
      2,
      true,
      { transicao_andar: true }
    ),
    criarCorredor(
      'PAR-VERT-1-2-ESC-CENTRAL',
      'Escada Central (1º <-> 2º Andar)',
      'Escada Central',
      'PAR-1-ESCADA-CENTRAL',
      'PAR-2-ESCADA-CENTRAL',
      2,
      false,
      { transicao_andar: true }
    ),
    criarCorredor(
      'PAR-VERT-1-2-RAMPA-F',
      'Rampa NTI / Bloco F (1º <-> 2º Andar)',
      'Rampa NTI',
      'PAR-1-RAMPA-F',
      'PAR-2-RAMPA-F',
      2,
      true,
      { transicao_andar: true }
    ),

    // Bloco H + Passarela Torre (2º Andar)
    ...conectarCadeia('PAR-2-CORR-H', 'Corredor 2º Andar (Bloco H)', 'H', 2, [
      'PAR-2-JUNC-H201',
      'PAR-2-JUNC-H202',
      'PAR-2-JUNC-H203',
      'PAR-2-JUNC-H204',
      'PAR-2-JUNC-WC-FEM-H',
      'PAR-2-JUNC-H205',
      'PAR-2-JUNC-WC-PCD-FEM-H',
      'PAR-2-JUNC-ELEV-H',
      'PAR-2-JUNC-BEB-WC-PCD-MASC-H',
      'PAR-2-JUNC-WC-MASC-H',
    ]),
    ...conectarCadeia('PAR-2-CONEXAO-H-TORRE', 'Passarela Bloco H <-> E (2º)', 'H', 2, [
      'PAR-2-JUNC-H201',
      'PAR-2-JUNC-TORRE-WC',
      'PAR-2-TORRE-CENTRAL',
    ]),
    criarCorredor(
      'PAR-2-RAMAL-ESCADA-CENTRAL',
      'Acesso Escada Central (2º)',
      '',
      'PAR-2-JUNC-TORRE-WC',
      'PAR-2-ESCADA-CENTRAL',
      2,
      false
    ),
    criarCorredor(
      'PAR-2-RAMAL-WC-MASC-TORRE',
      'Acesso WC Masc Torre (2º)',
      '',
      'PAR-2-JUNC-TORRE-WC',
      'PAR-2-WC-MASC-TORRE',
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-WC-FEM-TORRE',
      'Acesso WC Fem Torre (2º)',
      '',
      'PAR-2-JUNC-TORRE-WC',
      'PAR-2-WC-FEM-TORRE',
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-H201',
      'Acesso Sala H201',
      '',
      'PAR-2-JUNC-H201',
      'PAR-2-H201',
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-H202',
      'Acesso Sala H202',
      '',
      'PAR-2-JUNC-H202',
      'PAR-2-H202',
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-H203',
      'Acesso Sala H203',
      '',
      'PAR-2-JUNC-H203',
      'PAR-2-H203',
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-H204',
      'Acesso Sala H204',
      '',
      'PAR-2-JUNC-H204',
      'PAR-2-H204',
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-H205',
      'Acesso Sala H205',
      '',
      'PAR-2-JUNC-H205',
      'PAR-2-H205',
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-BEBEDOURO-H',
      'Acesso Bebedouro H (2º)',
      '',
      'PAR-2-JUNC-BEB-WC-PCD-MASC-H',
      'PAR-2-BEBEDOURO-H',
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-WC-FEM-H',
      'Acesso WC Fem H (2º)',
      '',
      'PAR-2-JUNC-WC-FEM-H',
      'PAR-2-WC-FEM-H',
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-WC-PCD-FEM-H',
      'Acesso WC PCD Fem H (2º)',
      '',
      'PAR-2-JUNC-WC-PCD-FEM-H',
      'PAR-2-WC-PCD-FEM-H',
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-ELEV-H',
      'Acesso Elevador H (2º)',
      '',
      'PAR-2-JUNC-ELEV-H',
      'PAR-2-ELEVADOR-H',
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-WC-PCD-MASC-H',
      'Acesso WC PCD Masc H (2º)',
      '',
      'PAR-2-JUNC-BEB-WC-PCD-MASC-H',
      'PAR-2-WC-PCD-MASC-H',
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-WC-MASC-H',
      'Acesso WC Masc H (2º)',
      '',
      'PAR-2-JUNC-WC-MASC-H',
      'PAR-2-WC-MASC-H',
      2,
      true
    ),

    // Bloco E (2º Andar)
    ...conectarCadeia('PAR-2-CORR-E', 'Corredor 2º Andar (Bloco E)', 'E', 2, [
      'PAR-2-TORRE-CENTRAL',
      'PAR-2-JUNC-E207-I',
      'PAR-2-JUNC-E204-207II',
      'PAR-2-JUNC-E203',
      'PAR-2-JUNC-E206',
      'PAR-2-JUNC-E202',
      'PAR-2-JUNC-E205',
      'PAR-2-JUNC-E201',
      'PAR-2-JUNC-E-LESTE',
    ]),
    criarCorredor(
      'PAR-2-RAMAL-E207-I',
      'Acesso Sala 1E207',
      '',
      'PAR-2-JUNC-E207-I',
      'PAR-2-E207-I',
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-E204',
      'Acesso Sala E204',
      '',
      'PAR-2-JUNC-E204-207II',
      'PAR-2-E204',
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-E207-II',
      'Acesso Sala 2E207',
      '',
      'PAR-2-JUNC-E204-207II',
      'PAR-2-E207-II',
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-E203',
      'Acesso Sala E203',
      '',
      'PAR-2-JUNC-E203',
      'PAR-2-E203',
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-E206',
      'Acesso Sala E206',
      '',
      'PAR-2-JUNC-E206',
      'PAR-2-E206',
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-E202',
      'Acesso Sala E202',
      '',
      'PAR-2-JUNC-E202',
      'PAR-2-E202',
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-E205',
      'Acesso Sala E205',
      '',
      'PAR-2-JUNC-E205',
      'PAR-2-E205',
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-E201',
      'Acesso Sala E201',
      '',
      'PAR-2-JUNC-E201',
      'PAR-2-E201',
      2,
      true
    ),

    // Bloco F (2º Andar)
    ...conectarCadeia('PAR-2-CORR-F', 'Corredor 2º Andar (Bloco F)', 'F', 2, [
      'PAR-2-JUNC-RAMPA-F',
      'PAR-2-JUNC-E-LESTE',
      'PAR-2-JUNC-F201',
      'PAR-2-JUNC-F202',
      'PAR-2-JUNC-F203',
      'PAR-2-JUNC-F204',
      'PAR-2-JUNC-F205',
      'PAR-2-F206',
    ]),
    criarCorredor(
      'PAR-2-RAMAL-PCD',
      'Conexão Rampa NTI / Bloco F (2º)',
      '',
      'PAR-2-RAMPA-F',
      'PAR-2-JUNC-RAMPA-F',
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-F201',
      'Acesso Sala F201',
      '',
      'PAR-2-JUNC-F201',
      'PAR-2-F201',
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-F202',
      'Acesso Sala F202',
      '',
      'PAR-2-JUNC-F202',
      'PAR-2-F202',
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-F203',
      'Acesso Sala F203',
      '',
      'PAR-2-JUNC-F203',
      'PAR-2-F203',
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-F204',
      'Acesso Sala F204',
      '',
      'PAR-2-JUNC-F204',
      'PAR-2-F204',
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-F205',
      'Acesso Sala F205',
      '',
      'PAR-2-JUNC-F205',
      'PAR-2-F205',
      2,
      true
    ),
  ],
};

// ============================================================================
// 5. CAMADAS DE NÓS E RÓTULOS DE BLOCOS (03, 04, 06, 08, 09)
// ============================================================================
const camada03 = {
  type: 'FeatureCollection',
  name: '03_entradas_acessos',
  features: nosEntradasEJuncao.map(criarNo),
};

const camada04 = {
  type: 'FeatureCollection',
  name: '04_rotulos_salas',
  features: salasTerreo.map(criarNo),
};

const camada06 = {
  type: 'FeatureCollection',
  name: '06_salas_1_andar',
  features: salasPrimeiroAndar.map(criarNo),
};

const camada08 = {
  type: 'FeatureCollection',
  name: '08_salas_2_andar',
  features: salasSegundoAndar.map(criarNo),
};

const camada09 = {
  type: 'FeatureCollection',
  name: '09_rotulos_blocos',
  features: [
    criarRotuloBloco(
      'PAR-ESTRUTURA-PORTARIA-RECEPCAO-ROTULO',
      'PAR-ESTRUTURA-PORTARIA-RECEPCAO',
      'Ala Frontal — Entrada, Matrícula, Hub de Carreiras & Coordenação',
      'Bloco A (Entrada)',
      'A',
      1,
      [-38.574859, -3.76646]
    ),
    criarRotuloBloco(
      'PAR-ESTRUTURA-ALA-ESQUERDA-ROTULO',
      'PAR-ESTRUTURA-ALA-ESQUERDA',
      'Ala Principal Esquerda — LTD, Secretaria do Aluno (Térreo e 1º Andar) & Cantina',
      'Bloco A (Secretaria)',
      'A',
      2,
      [-38.574595, -3.766653]
    ),
    criarRotuloBloco(
      'PAR-ESTRUTURA-AREA-MESAS-ROTULO',
      'PAR-ESTRUTURA-AREA-MESAS',
      'Área de Mesas (Anexo Cantina)',
      'Área de Mesas',
      'A',
      1,
      [-38.574689, -3.766868]
    ),
    criarRotuloBloco(
      'PAR-ESTRUTURA-BLOCO-H-ROTULO',
      'PAR-ESTRUTURA-BLOCO-H',
      'Bloco H — 1º e 2º Andar (Pilotis no Térreo)',
      'Bloco H',
      'H',
      3,
      [-38.574786, -3.767159]
    ),
    criarRotuloBloco(
      'PAR-ESTRUTURA-TORRE-CENTRAL-ROTULO',
      'PAR-ESTRUTURA-TORRE-CENTRAL',
      'Torre Central — Banheiros & Escada (3 Pavimentos)',
      'Torre Central',
      'H',
      3,
      [-38.574816, -3.766983]
    ),
    criarRotuloBloco(
      'PAR-ESTRUTURA-BLOCO-D-ROTULO',
      'PAR-ESTRUTURA-BLOCO-D',
      'Bloco D — Salas de Aula (Térreo)',
      'Bloco D',
      'D',
      1,
      [-38.574858, -3.766647]
    ),
    criarRotuloBloco(
      'PAR-ESTRUTURA-PRACA-CENTRAL-ROTULO',
      'PAR-ESTRUTURA-PRACA-CENTRAL',
      'Praça Principal — Área de Convivência & Mesas',
      'Praça Principal',
      'CENTRAL',
      1,
      [-38.574887, -3.766766]
    ),
    criarRotuloBloco(
      'PAR-ESTRUTURA-ALA-DIREITA-C-ROTULO',
      'PAR-ESTRUTURA-ALA-DIREITA-C',
      'Bloco C — Salas de Aula, Refeitório dos Professores & Biblioteca (Térreo)',
      'Bloco C',
      'C',
      1,
      [-38.57507, -3.766642]
    ),
    criarRotuloBloco(
      'PAR-ESTRUTURA-BLOCO-E-ROTULO',
      'PAR-ESTRUTURA-BLOCO-E',
      'Bloco E — Térreo, 1º e 2º Andar (3 Pavimentos)',
      'Bloco E',
      'E',
      3,
      [-38.574978, -3.76689]
    ),
    criarRotuloBloco(
      'PAR-ESTRUTURA-BLOCO-F-ROTULO',
      'PAR-ESTRUTURA-BLOCO-F',
      'Bloco F — Salas de Aula & Laboratórios — Térreo, 1º e 2º Andar (3 Pavimentos)',
      'Bloco F',
      'F',
      3,
      [-38.575194, -3.766942]
    ),
    criarRotuloBloco(
      'PAR-ESTRUTURA-AUDITORIO-ROTULO',
      'PAR-ESTRUTURA-AUDITORIO',
      'Bloco do Auditório Principal (Fundo / Rua Doutor Suliano)',
      'Auditório',
      'E',
      1,
      [-38.575075, -3.767142]
    ),
    criarRotuloBloco(
      'PAR-ESTRUTURA-ESTACIONAMENTO-1-ROTULO',
      'PAR-ESTRUTURA-ESTACIONAMENTO-1',
      'Estacionamento 1 — Principal / Acesso Lateral (P1)',
      'Estacionamento 1',
      null,
      1,
      [-38.574688, -3.767374]
    ),
    criarRotuloBloco(
      'PAR-ESTRUTURA-ESTACIONAMENTO-2-ROTULO',
      'PAR-ESTRUTURA-ESTACIONAMENTO-2',
      'Estacionamento 2 — Frontal (P2)',
      'Estacionamento 2',
      null,
      1,
      [-38.574769, -3.766339]
    ),
  ],
};

const arquivosSaida = [
  ['00_base_campus.geojson', camada00],
  ['01_estruturas_blocos.geojson', camada01],
  ['02_corredores_centerlines.geojson', camada02],
  ['03_entradas_acessos.geojson', camada03],
  ['04_rotulos_salas.geojson', camada04],
  ['05_corredores_1_andar.geojson', camada05],
  ['06_salas_1_andar.geojson', camada06],
  ['07_corredores_2_andar.geojson', camada07],
  ['08_salas_2_andar.geojson', camada08],
  ['09_rotulos_blocos.geojson', camada09],
];

for (const [nomeArquivo, conteudo] of arquivosSaida) {
  fs.writeFileSync(path.join(DIR_CAMADAS, nomeArquivo), JSON.stringify(conteudo, null, 2));
}

if (GEOLIBRE_PROJ && fs.existsSync(GEOLIBRE_PROJ)) {
  const proj = JSON.parse(fs.readFileSync(GEOLIBRE_PROJ, 'utf8'));
  const contagemPorNome = Object.fromEntries(
    arquivosSaida.map(([arq, fc]) => [arq.replace('.geojson', ''), fc.features.length])
  );
  for (const layer of proj.layers || []) {
    if (layer.name in contagemPorNome && layer.metadata) {
      layer.metadata.featureCount = contagemPorNome[layer.name];
    }
  }
  fs.writeFileSync(GEOLIBRE_PROJ, JSON.stringify(proj, null, 2));
}

console.info('Camadas v3 (00 a 09) geradas com sucesso!');

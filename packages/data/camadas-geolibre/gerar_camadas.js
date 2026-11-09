import fs from 'fs';
import path from 'path';
import { getDistance } from '../../core/snapping.js';

const DIR_CAMADAS = import.meta.dir;
// Caminho opcional para sincronizar o arquivo de projeto do GeoLibre (.geolibre) se especificado via ambiente
const GEOLIBRE_PROJ = process.env.GEOLIBRE_PROJ_PATH || null;

// Base ortogonal EXATA extraída das paredes dos blocos da Estácio Parangaba:
const ORIGEM_ESQ = [-38.574525, -3.766495];
const VETOR_VERT = [-0.00036, -0.000702];
const VETOR_HORIZ = [-0.00043, 0.0002215];

// Ponto na grade ortogonal (t = vertical de baixo p/ cima, s = horizontal da esq p/ dir)
const grid = (t, s = 0) => [
  Number((ORIGEM_ESQ[0] + VETOR_VERT[0] * t + VETOR_HORIZ[0] * s).toFixed(6)),
  Number((ORIGEM_ESQ[1] + VETOR_VERT[1] * t + VETOR_HORIZ[1] * s).toFixed(6)),
];

const S_ESQ = -0.0139;
const S_DIR = 0.82;
const S_RAMPA2 = 0.1009;

// ============================================================================
// PAVIMENTO 0 (TÉRREO)
// ============================================================================

// Pontos da Espinha Esquerda — Térreo (alinhado ao centro da Rampa PCD 1: s = -0.0139)
const pEntrada = grid(0.0, S_ESQ);
const pL_Matricula = grid(0.06, S_ESQ);
const pL_Hub = grid(0.07, S_ESQ);
const pL_Banheiros1 = grid(0.13, S_ESQ);
const pL_LabGestao = grid(0.14, S_ESQ);
const pL_TransSul = grid(0.2, S_ESQ);
const pL_LTD = grid(0.2, S_ESQ);
const pL_Elevador = grid(0.265, S_ESQ);
const pL_Secretaria = grid(0.29, S_ESQ);
const pL_Cantina = grid(0.42, S_ESQ);
const pL_Praca = grid(0.52, S_ESQ);
const pL_Rampa1 = [-38.57474, -3.766929];
const pL_RamalH = grid(0.66, S_ESQ);
const pL_Banheiro2 = grid(0.685, S_RAMPA2);
const pL_Acesso1 = grid(0.71, S_RAMPA2);
const pL_BlocoE = grid(0.71, S_ESQ);

// Pontos do Caminho da Rampa PCD 2 e Torre Central (s = 0.1009)
const pRampa2_Base = grid(0.42, S_RAMPA2);
const pPraca_Rampa2 = grid(0.52, S_RAMPA2);
const pRampa2_Meio = [-38.574766, -3.766858];
const pRampa2_Topo = grid(0.71, S_RAMPA2);
const pEstac_Conexao = grid(0.805, S_RAMPA2);
const pAuditorio_Esq = grid(0.945, S_RAMPA2);

// Pontos da Espinha Direita — Térreo (s = 0.82)
const pR_Coord = grid(0.2, S_DIR);
const pR_Refeitorio = grid(0.34, S_DIR);
const pR_BlocoD = grid(0.37, S_DIR);
const pR_BlocoC = grid(0.46, S_DIR);
const pR_Praca = grid(0.52, S_DIR);
const pR_Biblioteca = grid(0.54, S_DIR);
const pR_Acesso1 = grid(0.63, S_DIR);
const pR_BlocoE = grid(0.71, S_DIR);
const pR_BanheirosF = grid(0.71, S_DIR);
const pR_Auditorio = grid(0.945, S_DIR);
const pR_Topo = grid(1.03, S_DIR);

// Salas e Acessos do Térreo (pavimento = 0):
// Par 1 (Entrada): Sala de Matrícula (esq) e Hub de Carreiras (dir)
const sMatricula = grid(0.06, -0.15);
const sHubCarreiras = grid(0.07, 0.08);
// Par 2 (Logo ao lado): Banheiros (esq) e Lab. Práticas de Gestão (dir)
const sBanheiros1 = grid(0.13, -0.15);
const sLabGestao = grid(0.14, 0.08);

const sLTD = grid(0.2, -0.15);
const sElevadorSecretaria = grid(0.265, -0.15);
const sSecretaria = grid(0.29, -0.15);
const sSAP = grid(0.29, 0.08);
const sCantina = grid(0.42, -0.15);

// Corredor Transversal Sul (t = 0.20): LTD -> Escritório de Assistência Jurídica -> Coordenação
const pMeioAssist = grid(0.2, 0.46);
const sAssistencia = grid(0.15, 0.46);
const sCoordenacao = grid(0.15, 0.82);

const S_BLOCO_H = -0.14;
const pH_Base = grid(0.66, S_BLOCO_H);
const pH_Acesso = grid(0.76, S_BLOCO_H);
const pH_Topo = grid(1.04, S_BLOCO_H);
const sAcessoH = grid(0.76, -0.2);
const sBlocoH = grid(1.04, -0.2);

const sBanheiro2 = grid(0.685, 0.05);
const sAcessoEsq = grid(0.71, 0.05);

const sBlocoD = grid(0.37, 0.5);

const sRefeitorio = grid(0.34, 0.92);
const sBlocoC = grid(0.46, 0.92);
const sBiblioteca = grid(0.54, 0.92);

const sMesas = grid(0.52, -0.1);
const sPraca = grid(0.52, 0.46);

const sBlocoE = grid(0.71, 0.5);
const sAcessoDir = grid(0.63, 0.91);

const sBanheirosF = grid(0.71, 0.91);

const pTopoAuditorio = grid(0.945, 0.15);
const sAuditorio = grid(1.03, 0.15);

const sEstacionamento = grid(0.805, -0.52);
const pPassagemH = grid(0.805, -0.065);

// ============================================================================
// PAVIMENTO 1 (1º ANDAR — ALA ESQUERDA, BLOCOS E, F e H)
// ============================================================================

const p1_H_Sul = grid(0.68, S_BLOCO_H);
const p1_H_Acesso = grid(0.76, S_BLOCO_H);
const p1_H_Meio = grid(0.88, S_BLOCO_H);
const p1_H_Norte = grid(1.0, S_BLOCO_H);
const p1_H_Topo = grid(1.12, S_BLOCO_H);

const s1_H101 = grid(0.68, -0.21);
const s1_H102 = grid(0.88, -0.21);
const s1_H103 = grid(1.0, -0.21);
const s1_H104 = grid(1.12, -0.21);

const p1_Torre_Banheiro = grid(0.685, S_RAMPA2);
const s1_BanheiroTorre = grid(0.685, 0.05);
const p1_Torre_Escada = grid(0.71, S_RAMPA2);

const p1_E_Esq = grid(0.71, S_RAMPA2);
const p1_E_Col1 = grid(0.71, 0.23);
const p1_E_Col2 = grid(0.71, 0.44);
const p1_E_Col3 = grid(0.71, 0.64);
const p1_E_Dir = grid(0.71, S_DIR);

const s1_E101 = grid(0.64, 0.23);
const s1_E102 = grid(0.64, 0.44);
const s1_E103 = grid(0.64, 0.64);
const s1_E104 = grid(0.8, 0.23);
const s1_E105 = grid(0.8, 0.44);
const s1_E106 = grid(0.8, 0.64);

const p1_C_Rampa = grid(0.63, S_DIR);

const p1_F101 = grid(0.79, S_DIR);
const p1_F102 = grid(0.88, S_DIR);
const p1_BanheirosF = grid(0.93, S_DIR);
const p1_F103 = grid(0.98, S_DIR);
const p1_LabInfo = grid(1.06, S_DIR);

const s1_F101 = grid(0.79, 0.91);
const s1_F102 = grid(0.88, 0.91);
const s1_BanheirosF = grid(0.93, 0.74);
const s1_F103 = grid(0.98, 0.91);
const s1_LabInfo = grid(1.06, 0.9);
const s1_Secretaria = grid(0.23, -0.15);

// ============================================================================
// PAVIMENTO 2 (2º ANDAR — BLOCOS E, F e H)
// Baseado na planta oficial INC_ESTACIO_PARANGABA_PL04-Model.pdf
// ============================================================================

// 1. Bloco H & Torre Central (2º Andar)
const p2_H_Sul = grid(0.68, S_BLOCO_H);
const p2_H_Acesso = grid(0.76, S_BLOCO_H);
const p2_H_Meio = grid(0.88, S_BLOCO_H);
const p2_H_Norte = grid(1.0, S_BLOCO_H);
const p2_H_Topo = grid(1.12, S_BLOCO_H);

const s2_H201 = grid(0.68, -0.21);
const s2_H202 = grid(0.88, -0.21);
const s2_H203 = grid(1.0, -0.21);
const s2_H204 = grid(1.12, -0.21);

const p2_Torre_Banheiro = grid(0.685, S_RAMPA2);
const s2_BanheiroTorre = grid(0.685, 0.05);
const p2_Torre_Escada = grid(0.71, S_RAMPA2);

// 2. Bloco E (2º Andar — Corredor Central)
const p2_E_Esq = grid(0.71, S_RAMPA2);
const p2_E_Col1 = grid(0.71, 0.23);
const p2_E_Col2 = grid(0.71, 0.44);
const p2_E_Col3 = grid(0.71, 0.64);
const p2_E_Dir = grid(0.71, S_DIR);

const s2_E201 = grid(0.64, 0.23);
const s2_E202 = grid(0.64, 0.44);
const s2_E203 = grid(0.64, 0.64);
const s2_E204 = grid(0.8, 0.23);
const s2_E205 = grid(0.8, 0.44);
const s2_E206 = grid(0.8, 0.64);

// 3. Conexão Rampa/Elevador PCD & Bloco F (2º Andar — Eixo Direito Norte)
const p2_C_Rampa = grid(0.63, S_DIR);
const p2_F201 = grid(0.79, S_DIR);
const p2_F202 = grid(0.88, S_DIR);
const p2_BanheirosF = grid(0.93, S_DIR);
const p2_F203 = grid(0.98, S_DIR);
const p2_LabInfo = grid(1.06, S_DIR);

const s2_F201 = grid(0.79, 0.91);
const s2_F202 = grid(0.88, 0.91);
const s2_BanheirosF = grid(0.93, 0.74);
const s2_F203 = grid(0.98, 0.91);
const s2_LabInfo = grid(1.06, 0.9);

// ============================================================================
// 1. CAMADA 01: ESTRUTURAS E BLOCOS (15 Polígonos Físicos)
// ============================================================================
const camada01 = {
  type: 'FeatureCollection',
  name: '01_estruturas_blocos',
  features: [
    {
      type: 'Feature',
      id: 'PAR-ESTRUTURA-PORTARIA-RECEPCAO',
      geometry: {
        type: 'Polygon',
        coordinates: [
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
          ],
        ],
      },
      properties: {
        id: 'PAR-ESTRUTURA-PORTARIA-RECEPCAO',
        nome: 'Ala Frontal — Entrada, Matrícula, Hub de Carreiras & Coordenação',
        rotulo: 'Ala Frontal / Entrada',
        camada: 'estruturas',
        tipo: 'bloco_edificacao',
        bloco: 'A',
        pavimento: 0,
        andares: 1,
        acessivel_pcd: true,
      },
    },
    {
      type: 'Feature',
      id: 'PAR-ESTRUTURA-ALA-ESQUERDA',
      geometry: {
        type: 'Polygon',
        coordinates: [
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
          ],
        ],
      },
      properties: {
        id: 'PAR-ESTRUTURA-ALA-ESQUERDA',
        nome: 'Ala Principal Esquerda — LTD, Secretaria do Aluno (Térreo e 1º Andar) & Cantina',
        rotulo: 'Ala LTD & Secretaria',
        camada: 'estruturas',
        tipo: 'bloco_edificacao',
        bloco: 'A',
        pavimento: 0,
        andares: 2,
        acessivel_pcd: true,
      },
    },
    {
      type: 'Feature',
      id: 'PAR-ESTRUTURA-AREA-MESAS',
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [-38.5746716, -3.7669385],
            [-38.5747682, -3.7668887],
            [-38.5747212, -3.7667966],
            [-38.5746227, -3.7668473],
            [-38.5746684, -3.7669405],
            [-38.5746716, -3.7669385],
          ],
        ],
      },
      properties: {
        id: 'PAR-ESTRUTURA-AREA-MESAS',
        nome: 'Área de Mesas (Anexo Cantina)',
        rotulo: 'Área de Mesas',
        camada: 'estruturas',
        tipo: 'patio_coberto',
        bloco: 'A',
        pavimento: 0,
        andares: 1,
        acessivel_pcd: true,
      },
    },
    {
      type: 'Feature',
      id: 'PAR-ESTRUTURA-BLOCO-H',
      geometry: {
        type: 'Polygon',
        coordinates: [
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
          ],
        ],
      },
      properties: {
        id: 'PAR-ESTRUTURA-BLOCO-H',
        nome: 'Bloco H — Térreo, 1º e 2º Andar (3 Pavimentos)',
        rotulo: 'Bloco H (3 Andares)',
        camada: 'estruturas',
        tipo: 'bloco_edificacao',
        bloco: 'H',
        pavimento: 0,
        andares: 3,
        acessivel_pcd: true,
      },
    },
    {
      type: 'Feature',
      id: 'PAR-ESTRUTURA-TORRE-CENTRAL',
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [-38.57476, -3.766945],
            [-38.574813, -3.767048],
            [-38.5748667, -3.7670198],
            [-38.5748143, -3.7669172],
            [-38.57476, -3.766945],
          ],
        ],
      },
      properties: {
        id: 'PAR-ESTRUTURA-TORRE-CENTRAL',
        nome: 'Torre Central — Banheiros & Escada (3 Pavimentos)',
        rotulo: 'Torre Central',
        camada: 'estruturas',
        tipo: 'bloco_edificacao',
        bloco: 'H',
        pavimento: 0,
        andares: 3,
        acessivel_pcd: true,
      },
    },
    {
      type: 'Feature',
      id: 'PAR-ESTRUTURA-BLOCO-D',
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [-38.5749335, -3.7665553],
            [-38.5747565, -3.7666465],
            [-38.5748046, -3.7667407],
            [-38.5749816, -3.7666495],
            [-38.5749754, -3.7666374],
            [-38.5749335, -3.7665553],
          ],
        ],
      },
      properties: {
        id: 'PAR-ESTRUTURA-BLOCO-D',
        nome: 'Bloco D — Salas de Aula (Térreo)',
        rotulo: 'Bloco D',
        camada: 'estruturas',
        tipo: 'bloco_edificacao',
        bloco: 'D',
        pavimento: 0,
        andares: 1,
        acessivel_pcd: true,
      },
    },
    {
      type: 'Feature',
      id: 'PAR-ESTRUTURA-PRACA-CENTRAL',
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [-38.5748, -3.766881],
            [-38.57475, -3.766785],
            [-38.57477, -3.766761],
            [-38.57498, -3.766651],
            [-38.575005, -3.7667],
            [-38.575037, -3.766763],
            [-38.5748, -3.766881],
          ],
        ],
      },
      properties: {
        id: 'PAR-ESTRUTURA-PRACA-CENTRAL',
        nome: 'Praça Principal — Área de Convivência & Mesas',
        rotulo: 'Praça Principal',
        camada: 'estruturas',
        tipo: 'patio_coberto',
        bloco: 'CENTRAL',
        pavimento: 0,
        andares: 1,
        acessivel_pcd: true,
      },
    },
    {
      type: 'Feature',
      id: 'PAR-ESTRUTURA-ALA-DIREITA-C',
      geometry: {
        type: 'Polygon',
        coordinates: [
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
          ],
        ],
      },
      properties: {
        id: 'PAR-ESTRUTURA-ALA-DIREITA-C',
        nome: 'Bloco C — Salas de Aula, Refeitório dos Professores & Biblioteca (Térreo)',
        rotulo: 'Bloco C (Térreo)',
        camada: 'estruturas',
        tipo: 'bloco_edificacao',
        bloco: 'C',
        pavimento: 0,
        andares: 1,
        acessivel_pcd: true,
      },
    },
    {
      type: 'Feature',
      id: 'PAR-ESTRUTURA-BLOCO-E',
      geometry: {
        type: 'Polygon',
        coordinates: [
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
          ],
        ],
      },
      properties: {
        id: 'PAR-ESTRUTURA-BLOCO-E',
        nome: 'Bloco E — Térreo, 1º e 2º Andar (3 Pavimentos)',
        rotulo: 'Bloco E (3 Andares)',
        camada: 'estruturas',
        tipo: 'bloco_edificacao',
        bloco: 'E',
        pavimento: 0,
        andares: 3,
        acessivel_pcd: true,
      },
    },
    {
      type: 'Feature',
      id: 'PAR-ESTRUTURA-BLOCO-F',
      geometry: {
        type: 'Polygon',
        coordinates: [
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
          ],
        ],
      },
      properties: {
        id: 'PAR-ESTRUTURA-BLOCO-F',
        nome: 'Bloco F — Salas de Aula & Laboratórios — Térreo, 1º e 2º Andar (3 Pavimentos)',
        rotulo: 'Bloco F (3 Andares)',
        camada: 'estruturas',
        tipo: 'bloco_edificacao',
        bloco: 'F',
        pavimento: 0,
        andares: 3,
        acessivel_pcd: true,
      },
    },
    {
      type: 'Feature',
      id: 'PAR-ESTRUTURA-AUDITORIO',
      geometry: {
        type: 'Polygon',
        coordinates: [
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
          ],
        ],
      },
      properties: {
        id: 'PAR-ESTRUTURA-AUDITORIO',
        nome: 'Bloco do Auditório Principal (Fundo / Rua Doutor Suliano)',
        rotulo: 'Bloco Auditório',
        camada: 'estruturas',
        tipo: 'bloco_edificacao',
        bloco: 'E',
        pavimento: 0,
        andares: 1,
        acessivel_pcd: true,
      },
    },
    {
      type: 'Feature',
      id: 'PAR-ESTRUTURA-ESTACIONAMENTO-1',
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [-38.574371, -3.76645],
            [-38.574208, -3.766534],
            [-38.574384, -3.766878],
            [-38.5746091, -3.7676044],
            [-38.574993, -3.7674049],
            [-38.574937, -3.767332],
            [-38.574844, -3.767384],
            [-38.574643, -3.767006],
            [-38.574742, -3.766955],
            [-38.57472, -3.766913],
            [-38.5746716, -3.7669385],
            [-38.5746281, -3.7668524],
            [-38.5745897, -3.766872],
            [-38.5744205, -3.7665415],
            [-38.574371, -3.76645],
          ],
        ],
      },
      properties: {
        id: 'PAR-ESTRUTURA-ESTACIONAMENTO-1',
        nome: 'Estacionamento 1 — Principal / Acesso Lateral (P1)',
        rotulo: 'Estacionamento 1 (P1)',
        camada: 'estruturas',
        tipo: 'estacionamento',
        bloco: 'EXTERNO',
        pavimento: 0,
        andares: 1,
        acessivel_pcd: true,
      },
    },
    {
      type: 'Feature',
      id: 'PAR-ESTRUTURA-ESTACIONAMENTO-2',
      geometry: {
        type: 'Polygon',
        coordinates: [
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
          ],
        ],
      },
      properties: {
        id: 'PAR-ESTRUTURA-ESTACIONAMENTO-2',
        nome: 'Estacionamento 2 — Frontal (P2)',
        rotulo: 'Estacionamento 2 (P2)',
        camada: 'estruturas',
        tipo: 'estacionamento',
        bloco: 'EXTERNO',
        pavimento: 0,
        andares: 1,
        acessivel_pcd: true,
      },
    },
    {
      type: 'Feature',
      id: 'PAR-ESTRUTURA-RAMPA-1',
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [-38.574742, -3.766955],
            [-38.57472, -3.766913],
            [-38.574739, -3.766903],
            [-38.57476, -3.766945],
            [-38.574742, -3.766955],
          ],
        ],
      },
      properties: {
        id: 'PAR-ESTRUTURA-RAMPA-1',
        nome: 'Rampa Acessível PCD 1 — Corredor Principal / Pátio Bloco H',
        rotulo: 'Rampa PCD (Corredor)',
        camada: 'estruturas',
        tipo: 'rampa',
        bloco: 'H',
        pavimento: 0,
        andares: 1,
        acessivel_pcd: true,
      },
    },
    {
      type: 'Feature',
      id: 'PAR-ESTRUTURA-RAMPA-2',
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [-38.574792, -3.766929],
            [-38.574721, -3.766797],
            [-38.57474, -3.766787],
            [-38.574811, -3.766919],
            [-38.574792, -3.766929],
          ],
        ],
      },
      properties: {
        id: 'PAR-ESTRUTURA-RAMPA-2',
        nome: 'Rampa Acessível PCD 2 — Praça Central / Pátio Elevado',
        rotulo: 'Rampa PCD (Praça)',
        camada: 'estruturas',
        tipo: 'rampa',
        bloco: 'CENTRAL',
        pavimento: 0,
        andares: 1,
        acessivel_pcd: true,
      },
    },
  ],
};

function criarCorredor(
  id,
  nome,
  rotulo,
  source,
  target,
  coords,
  pavimento = 0,
  pcd = true,
  extras = {}
) {
  let pesoTotal = 0;
  for (let i = 0; i < coords.length - 1; i++) {
    pesoTotal += getDistance(coords[i], coords[i + 1]);
  }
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
      weight: Number(pesoTotal.toFixed(1)),
      pavimento,
      acessivel_pcd: pcd,
      ...extras,
    },
  };
}

// ============================================================================
// 2. CAMADA 02: CORREDORES DO TÉRREO (pavimento = 0)
// ============================================================================
const camada02 = {
  type: 'FeatureCollection',
  name: '02_corredores_centerlines',
  features: [
    criarCorredor(
      'PAR-CORR-EIXO-ESQUERDO',
      'Corredor Principal Esquerdo (Entrada -> LTD -> Secretaria -> Cantina -> Topo)',
      'Corredor Principal',
      'PAR-T-PORTARIA',
      'PAR-T-AUDITORIO',
      [
        pEntrada,
        pL_Matricula,
        pL_Hub,
        pL_Banheiros1,
        pL_LabGestao,
        pL_TransSul,
        pL_Elevador,
        pL_Secretaria,
        pL_Cantina,
        pL_Praca,
        pL_Rampa1,
        pL_RamalH,
        pL_BlocoE,
      ],
      0,
      true
    ),
    criarCorredor(
      'PAR-CORR-EIXO-DIREITO',
      'Corredor Principal Direito (Coordenação -> Refeitório -> Biblioteca -> Bloco F)',
      'Corredor Direito',
      'PAR-T-COORDENACAO',
      'PAR-T-PILAR-F',
      [
        pR_Coord,
        pR_Refeitorio,
        pR_BlocoD,
        pR_BlocoC,
        pR_Praca,
        pR_Biblioteca,
        pR_Acesso1,
        pR_BlocoE,
        pR_Auditorio,
        pR_Topo,
      ],
      0,
      true
    ),
    criarCorredor(
      'PAR-CORR-TRANSVERSAL-SUL',
      'Corredor Transversal Sul (Entrada/LTD -> Escritório de Assistência Jurídica -> Coordenação)',
      'Transversal Coordenação',
      'PAR-T-LTD',
      'PAR-T-COORDENACAO',
      [pL_TransSul, pMeioAssist, pR_Coord],
      0,
      true
    ),
    criarCorredor(
      'PAR-CORR-TRANSVERSAL-PRACA',
      'Travessia da Praça Principal (Corredor Esquerdo -> Praça -> Corredor Direito)',
      'Travessia Praça',
      'PAR-T-MESAS',
      'PAR-T-BIBLIOTECA',
      [pL_Praca, pPraca_Rampa2, sPraca, pR_Praca],
      0,
      true
    ),
    criarCorredor(
      'PAR-CORR-TRANSVERSAL-BLOCO-E',
      'Corredor do Bloco E — Térreo',
      'Corredor Bloco E',
      'PAR-T-BLOCO-E',
      'PAR-T-PILAR-F',
      [pL_BlocoE, pRampa2_Topo, sBlocoE, pR_BlocoE],
      0,
      true
    ),
    criarCorredor(
      'PAR-CORR-TOPO-AUDITORIO-BLOCO-F',
      'Corredor Frontal do Auditório (Torre Central <-> Auditório <-> Bloco F)',
      'Acesso Auditório',
      'PAR-T-AUDITORIO',
      'PAR-T-PILAR-F',
      [pRampa2_Topo, pEstac_Conexao, pAuditorio_Esq, pTopoAuditorio, pR_Auditorio],
      0,
      true
    ),
    criarCorredor(
      'PAR-CORR-RAMAL-BLOCO-H',
      'Corredor Interno do Bloco H — Térreo',
      'Corredor Bloco H',
      'PAR-T-CANTINA',
      'PAR-T-BLOCO-H',
      [pL_RamalH, pH_Base, pH_Acesso, pH_Topo],
      0,
      true
    ),
    criarCorredor(
      'PAR-CORR-RAMAL-ESTACIONAMENTO',
      'Passarela de Acesso ao Estacionamento (Passagem Inferior sob o Bloco H)',
      'Passagem sob Bloco H',
      'PAR-T-ENTRADA-ESTACIONAMENTO',
      'PAR-T-PASSAGEM-BLOCO-H',
      [sEstacionamento, pPassagemH, pEstac_Conexao],
      0,
      true,
      {
        tipo_passagem: 'sob_edificacao',
        observacao:
          'Passa por baixo do Bloco H (pilotis), sem conexão direta com o corredor interno do Bloco H',
      }
    ),
    criarCorredor(
      'PAR-RAMAL-MATRICULA',
      'Acesso Sala de Matrícula',
      '',
      'PAR-T-PORTARIA',
      'PAR-T-MATRICULA',
      [pL_Matricula, sMatricula],
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-HUB',
      'Acesso Hub de Carreiras',
      '',
      'PAR-T-PORTARIA',
      'PAR-T-HUB-CARREIRAS',
      [pL_Hub, sHubCarreiras],
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-BANHEIROS1',
      'Acesso Banheiros Entrada',
      '',
      'PAR-T-PORTARIA',
      'PAR-T-BANHEIROS-ENTRADA',
      [pL_Banheiros1, sBanheiros1],
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-LAB-GESTAO',
      'Acesso Lab. Práticas de Gestão',
      '',
      'PAR-T-PORTARIA',
      'PAR-T-LAB-GESTAO',
      [pL_LabGestao, sLabGestao],
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-LTD',
      'Acesso Laboratório LTD',
      '',
      'PAR-T-PORTARIA',
      'PAR-T-LTD',
      [pL_LTD, sLTD],
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-ASSISTENCIA',
      'Acesso Escritório de Assistência Jurídica',
      '',
      'PAR-T-LTD',
      'PAR-T-ASSISTENCIA',
      [pMeioAssist, sAssistencia],
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-ELEVADOR-SECRETARIA',
      'Acesso Elevador Acessível PCD (Secretaria / LTD)',
      '',
      'PAR-T-LTD',
      'PAR-T-ELEVADOR-SECRETARIA',
      [pL_Elevador, sElevadorSecretaria],
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-SECRETARIA',
      'Acesso Secretaria do Aluno',
      '',
      'PAR-T-LTD',
      'PAR-T-SECRETARIA',
      [pL_Secretaria, sSecretaria],
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-SAP',
      'Acesso SAP — Serviço de Apoio Psicopedagógico',
      '',
      'PAR-T-LTD',
      'PAR-T-SAP',
      [pL_Secretaria, sSAP],
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-CANTINA',
      'Acesso Cantina',
      '',
      'PAR-T-SECRETARIA',
      'PAR-T-CANTINA',
      [pL_Cantina, sCantina],
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-ACESSO-H',
      'Acesso 1º Andar (Bloco H)',
      '',
      'PAR-T-BLOCO-H',
      'PAR-T-ACESSO-H',
      [pH_Acesso, sAcessoH],
      0,
      false
    ),
    criarCorredor(
      'PAR-RAMAL-BLOCO-H-SALA',
      'Acesso Salas Bloco H (Térreo)',
      '',
      'PAR-T-CANTINA',
      'PAR-T-BLOCO-H',
      [grid(1.04, S_BLOCO_H), sBlocoH],
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-MESAS',
      'Acesso Área de Mesas (Cantina)',
      '',
      'PAR-T-CANTINA',
      'PAR-T-MESAS',
      [pL_Praca, sMesas],
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-BANHEIRO2',
      'Acesso Banheiro Pátio',
      '',
      'PAR-T-MESAS',
      'PAR-T-BANHEIRO-PATIO',
      [pL_Banheiro2, sBanheiro2],
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-ACESSO-ESQ',
      'Acesso 1º Andar (Escada Central)',
      '',
      'PAR-T-MESAS',
      'PAR-T-ESCADA-F',
      [pL_Acesso1, sAcessoEsq],
      0,
      false
    ),
    criarCorredor(
      'PAR-RAMAL-AUDITORIO',
      'Entrada do Auditório',
      '',
      'PAR-T-BLOCO-E',
      'PAR-T-AUDITORIO',
      [pTopoAuditorio, sAuditorio],
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-COORDENACAO',
      'Entrada Coordenação',
      '',
      'PAR-T-ASSISTENCIA',
      'PAR-T-COORDENACAO',
      [pR_Coord, sCoordenacao],
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-REFEITORIO',
      'Acesso Refeitório dos Professores',
      '',
      'PAR-T-COORDENACAO',
      'PAR-T-REFEITORIO',
      [pR_Refeitorio, sRefeitorio],
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-BLOCO-D',
      'Acesso Bloco D',
      '',
      'PAR-T-COORDENACAO',
      'PAR-T-BLOCO-D',
      [pR_BlocoD, sBlocoD],
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-BLOCO-C',
      'Acesso Bloco C (Térreo)',
      '',
      'PAR-T-BLOCO-D',
      'PAR-T-BLOCO-C',
      [pR_BlocoC, sBlocoC],
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-BIBLIOTECA',
      'Entrada Biblioteca',
      '',
      'PAR-T-BLOCO-C',
      'PAR-T-BIBLIOTECA',
      [pR_Biblioteca, sBiblioteca],
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-ACESSO-DIR',
      'Acesso 1º Andar (Rampa / Elevador Acessível PCD)',
      '',
      'PAR-T-BIBLIOTECA',
      'PAR-T-RAMPA-F',
      [pR_Acesso1, sAcessoDir],
      0,
      true
    ),
    criarCorredor(
      'PAR-RAMAL-BANHEIROS-F',
      'Acesso Banheiros Bloco F (Térreo)',
      '',
      'PAR-T-PILAR-F',
      'PAR-T-BANHEIROS-F',
      [pR_BanheirosF, sBanheirosF],
      0,
      true
    ),
    criarCorredor(
      'PAR-CORR-RAMPA-PCD-2',
      'Caminho Rampa Acessível PCD 2 (Cantina / Praça <-> Bloco E)',
      'Rampa PCD 2',
      'PAR-T-CANTINA',
      'PAR-T-BLOCO-E',
      [pL_Cantina, pRampa2_Base, pPraca_Rampa2, pRampa2_Meio, pL_Banheiro2, pRampa2_Topo],
      0,
      true
    ),
  ],
};

// ============================================================================
// 3. CAMADA 03: ENTRADAS, QR CODES E ACESSOS VERTICAIS (Térreo <-> 1º <-> 2º)
// ============================================================================
const camada03 = {
  type: 'FeatureCollection',
  name: '03_entradas_acessos',
  features: [
    {
      type: 'Feature',
      id: 'PAR-T-PORTARIA',
      geometry: { type: 'Point', coordinates: pEntrada },
      properties: {
        id: 'PAR-T-PORTARIA',
        nome: 'ENTRADA PRINCIPAL — Av. Senador Fernandes Távora (QR Code)',
        rotulo: 'ENTRADA (QR Code)',
        slug_qrcode: 'portaria_principal',
        camada: 'entradas',
        tipo: 'qrcode',
        bloco: 'A',
        pavimento: 0,
        acessivel_pcd: true,
      },
    },
    {
      type: 'Feature',
      id: 'PAR-T-ESTAC1-ENTRADA',
      geometry: { type: 'Point', coordinates: [-38.574357, -3.766489] },
      properties: {
        id: 'PAR-T-ESTAC1-ENTRADA',
        nome: 'Entrada de Veículos — Estacionamento 1',
        rotulo: 'Entrada Estac. 1',
        slug_qrcode: 'estacionamento1_entrada',
        camada: 'entradas',
        tipo: 'qrcode',
        bloco: 'EXTERNO',
        pavimento: 0,
        acessivel_pcd: true,
      },
    },
    {
      type: 'Feature',
      id: 'PAR-T-ESTAC1-SAIDA',
      geometry: { type: 'Point', coordinates: [-38.574248, -3.766546] },
      properties: {
        id: 'PAR-T-ESTAC1-SAIDA',
        nome: 'Saída de Veículos — Estacionamento 1',
        rotulo: 'Saída Estac. 1',
        slug_qrcode: 'estacionamento1_saida',
        camada: 'entradas',
        tipo: 'qrcode',
        bloco: 'EXTERNO',
        pavimento: 0,
        acessivel_pcd: true,
      },
    },
    {
      type: 'Feature',
      id: 'PAR-T-ESTAC2-ACESSO',
      geometry: { type: 'Point', coordinates: [-38.574744, -3.766352] },
      properties: {
        id: 'PAR-T-ESTAC2-ACESSO',
        nome: 'Acesso Estacionamento 2 Frontal (QR Code)',
        rotulo: 'Estacionamento 2 (QR)',
        slug_qrcode: 'estacionamento2_frontal',
        camada: 'entradas',
        tipo: 'qrcode',
        bloco: 'EXTERNO',
        pavimento: 0,
        acessivel_pcd: true,
      },
    },
    {
      type: 'Feature',
      id: 'PAR-T-ENTRADA-ESTACIONAMENTO',
      geometry: { type: 'Point', coordinates: sEstacionamento },
      properties: {
        id: 'PAR-T-ENTRADA-ESTACIONAMENTO',
        nome: 'ESTACIONAMENTO — Acesso Lateral de Veículos e Pedestres (QR Code)',
        rotulo: 'ESTACIONAMENTO (QR)',
        slug_qrcode: 'entrada_estacionamento',
        camada: 'entradas',
        tipo: 'qrcode',
        bloco: 'EXTERNO',
        pavimento: 0,
        acessivel_pcd: true,
      },
    },
    {
      type: 'Feature',
      id: 'PAR-T-PRACA-CENTRAL',
      geometry: { type: 'Point', coordinates: sPraca },
      properties: {
        id: 'PAR-T-PRACA-CENTRAL',
        nome: 'PRAÇA PRINCIPAL — Pátio de Convivência (QR Code)',
        rotulo: 'PRAÇA (QR)',
        slug_qrcode: 'praca_central',
        camada: 'entradas',
        tipo: 'intersecao',
        bloco: 'CENTRAL',
        pavimento: 0,
        acessivel_pcd: true,
      },
    },
    {
      type: 'Feature',
      id: 'PAR-T-PILAR-F',
      geometry: { type: 'Point', coordinates: pR_Topo },
      properties: {
        id: 'PAR-T-PILAR-F',
        nome: 'Pilar de Acesso ao Bloco F (QR Code)',
        rotulo: 'Pilar Bloco F (QR)',
        slug_qrcode: 'pilar_bloco_f',
        camada: 'entradas',
        tipo: 'intersecao',
        bloco: 'F',
        pavimento: 0,
        acessivel_pcd: true,
      },
    },
    {
      type: 'Feature',
      id: 'PAR-T-ACESSO-H',
      geometry: { type: 'Point', coordinates: sAcessoH },
      properties: {
        id: 'PAR-T-ACESSO-H',
        nome: 'Acesso Andares Superiores — Escada do Bloco H (Térreo <-> 1º <-> 2º Andar)',
        rotulo: 'Acesso 1º/2º Andar (H)',
        camada: 'entradas',
        tipo: 'escada',
        bloco: 'H',
        pavimento: 0,
        acessivel_pcd: false,
      },
    },
    {
      type: 'Feature',
      id: 'PAR-T-ESCADA-F',
      geometry: { type: 'Point', coordinates: sAcessoEsq },
      properties: {
        id: 'PAR-T-ESCADA-F',
        nome: 'Acesso Andares Superiores — Escada Central Torre/Bloco E (Térreo <-> 1º <-> 2º Andar)',
        rotulo: 'Escada 1º/2º Andar',
        camada: 'entradas',
        tipo: 'escada',
        bloco: 'E',
        pavimento: 0,
        acessivel_pcd: false,
      },
    },
    {
      type: 'Feature',
      id: 'PAR-T-RAMPA-F',
      geometry: { type: 'Point', coordinates: sAcessoDir },
      properties: {
        id: 'PAR-T-RAMPA-F',
        nome: 'Acesso Andares Superiores — Rampa / Elevador Acessível PCD (Térreo <-> 1º <-> 2º Andar)',
        rotulo: 'Acesso 1º/2º Andar (PCD)',
        camada: 'entradas',
        tipo: 'rampa_elevador',
        bloco: 'E',
        pavimento: 0,
        acessivel_pcd: true,
      },
    },
    {
      type: 'Feature',
      id: 'PAR-T-RAMPA-PCD-1',
      geometry: { type: 'Point', coordinates: [-38.57474, -3.766929] },
      properties: {
        id: 'PAR-T-RAMPA-PCD-1',
        nome: 'Rampa Acessível PCD 1 — Corredor Principal / Pátio Bloco H',
        rotulo: 'Rampa PCD 1',
        slug_qrcode: 'rampa_pcd_1',
        camada: 'entradas',
        tipo: 'rampa',
        bloco: 'H',
        pavimento: 0,
        acessivel_pcd: true,
      },
    },
    {
      type: 'Feature',
      id: 'PAR-T-RAMPA-PCD-2',
      geometry: { type: 'Point', coordinates: [-38.574766, -3.766858] },
      properties: {
        id: 'PAR-T-RAMPA-PCD-2',
        nome: 'Rampa Acessível PCD 2 — Praça Central / Pátio Elevado',
        rotulo: 'Rampa PCD 2',
        slug_qrcode: 'rampa_pcd_2',
        camada: 'entradas',
        tipo: 'rampa',
        bloco: 'CENTRAL',
        pavimento: 0,
        acessivel_pcd: true,
      },
    },
    {
      type: 'Feature',
      id: 'PAR-T-ELEVADOR-SECRETARIA',
      geometry: { type: 'Point', coordinates: sElevadorSecretaria },
      properties: {
        id: 'PAR-T-ELEVADOR-SECRETARIA',
        nome: 'Elevador Acessível PCD (Secretaria do Aluno / LTD)',
        rotulo: 'Elevador PCD',
        slug_qrcode: 'elevador_secretaria',
        camada: 'entradas',
        tipo: 'rampa_elevador',
        bloco: 'A',
        pavimento: 0,
        acessivel_pcd: true,
      },
    },
    {
      type: 'Feature',
      id: 'PAR-T-PASSAGEM-BLOCO-H',
      geometry: { type: 'Point', coordinates: pPassagemH },
      properties: {
        id: 'PAR-T-PASSAGEM-BLOCO-H',
        nome: 'Passagem Inferior sob o Bloco H (Pilotis — Acesso ao Estacionamento)',
        rotulo: 'Passagem sob Bloco H',
        slug_qrcode: 'passagem_bloco_h',
        camada: 'entradas',
        tipo: 'passagem_inferior',
        bloco: 'H',
        pavimento: 0,
        acessivel_pcd: true,
      },
    },
  ],
};

// ============================================================================
// 4. CAMADA 04: RÓTULOS E SALAS DO TÉRREO (pavimento = 0)
// ============================================================================
const criarSala = (id, nome, rotulo, coords, tipo, bloco, pavimento = 0, pcd = true) => ({
  type: 'Feature',
  id,
  geometry: { type: 'Point', coordinates: coords },
  properties: {
    id,
    nome,
    rotulo,
    camada: 'rotulos_salas',
    tipo,
    bloco,
    pavimento,
    acessivel_pcd: pcd,
  },
});

const camada04 = {
  type: 'FeatureCollection',
  name: '04_rotulos_salas',
  features: [
    criarSala(
      'PAR-T-MATRICULA',
      'Sala de Matrícula',
      'Sala de Matrícula',
      sMatricula,
      'atendimento',
      'A',
      0,
      true
    ),
    criarSala(
      'PAR-T-HUB-CARREIRAS',
      'Hub de Carreiras',
      'Hub de Carreiras',
      sHubCarreiras,
      'atendimento',
      'A',
      0,
      true
    ),
    criarSala(
      'PAR-T-BANHEIROS-ENTRADA',
      'Banheiros (Corredor de Entrada)',
      'Banheiros',
      sBanheiros1,
      'banheiro_pcd',
      'A',
      0,
      true
    ),
    criarSala(
      'PAR-T-LAB-GESTAO',
      'Laboratório de Práticas de Gestão',
      'Lab. Práticas de Gestão',
      sLabGestao,
      'laboratorio',
      'A',
      0,
      true
    ),
    criarSala(
      'PAR-T-LTD',
      'LTD — Laboratório de Transformação Digital',
      'LTD',
      sLTD,
      'laboratorio',
      'A',
      0,
      true
    ),
    criarSala(
      'PAR-T-ASSISTENCIA',
      'Escritório de Assistência Jurídica',
      'Escritório de Assistência Jurídica',
      sAssistencia,
      'atendimento',
      'A',
      0,
      true
    ),
    criarSala(
      'PAR-T-COORDENACAO',
      'Coordenação de Cursos',
      'Coordenação',
      sCoordenacao,
      'coordenacao',
      'C',
      0,
      true
    ),
    criarSala(
      'PAR-T-SECRETARIA',
      'Entrada Secretaria do Aluno (Térreo)',
      'Entrada Secretaria do Aluno',
      sSecretaria,
      'atendimento',
      'A',
      0,
      true
    ),
    criarSala(
      'PAR-T-SAP',
      'SAP — Serviço de Apoio Psicopedagógico',
      'SAP',
      sSAP,
      'atendimento',
      'A',
      0,
      true
    ),
    criarSala('PAR-T-CANTINA', 'Cantina', 'Cantina', sCantina, 'alimentacao', 'A', 0, true),
    criarSala(
      'PAR-T-REFEITORIO',
      'Refeitório dos Professores',
      'Refeitório dos Professores',
      sRefeitorio,
      'alimentacao',
      'C',
      0,
      true
    ),
    criarSala(
      'PAR-T-BLOCO-D',
      'Bloco D — Salas de Aula (Térreo)',
      'Bloco D',
      sBlocoD,
      'sala',
      'D',
      0,
      true
    ),
    criarSala(
      'PAR-T-BLOCO-C',
      'Bloco C — Salas de Aula (Térreo)',
      'Bloco C (Térreo)',
      sBlocoC,
      'sala',
      'C',
      0,
      true
    ),
    criarSala(
      'PAR-T-MESAS',
      'Mesas de Convivência (Praça Principal)',
      'Mesas',
      sMesas,
      'convivencia',
      'CENTRAL',
      0,
      true
    ),
    criarSala(
      'PAR-T-BIBLIOTECA',
      'Biblioteca Central',
      'Biblioteca',
      sBiblioteca,
      'biblioteca',
      'E',
      0,
      true
    ),
    criarSala(
      'PAR-T-BANHEIRO-PATIO',
      'Banheiro (Pátio Central)',
      'Banheiro (Pátio)',
      sBanheiro2,
      'banheiro_pcd',
      'H',
      0,
      true
    ),
    criarSala(
      'PAR-T-BLOCO-H',
      'Bloco H — Salas (Térreo)',
      'Bloco H (Térreo)',
      sBlocoH,
      'sala',
      'H',
      0,
      true
    ),
    criarSala(
      'PAR-T-BLOCO-E',
      'Bloco E — Salas de Aula (Térreo)',
      'Bloco E (Térreo)',
      sBlocoE,
      'sala',
      'E',
      0,
      true
    ),
    criarSala(
      'PAR-T-BANHEIROS-F',
      'Banheiros (Corredor Bloco F - Térreo)',
      'Banheiros (Bloco F)',
      sBanheirosF,
      'banheiro_pcd',
      'F',
      0,
      true
    ),
    criarSala(
      'PAR-T-AUDITORIO',
      'Auditório Principal',
      'Auditório',
      sAuditorio,
      'auditorio',
      'E',
      0,
      true
    ),
    criarSala(
      'PAR-T-ESTACIONAMENTO-1',
      'Estacionamento 1 — Principal / Acesso Lateral',
      'Estacionamento 1',
      [-38.574357, -3.766489],
      'estacionamento',
      'EXTERNO',
      0,
      true
    ),
    criarSala(
      'PAR-T-ESTACIONAMENTO-2',
      'Estacionamento 2 — Frontal',
      'Estacionamento 2',
      [-38.574744, -3.766352],
      'estacionamento',
      'EXTERNO',
      0,
      true
    ),
  ],
};

// ============================================================================
// 5. CAMADA 05: CORREDORES DO 1º ANDAR — ALA ESQUERDA, E, F e H (pavimento = 1)
// ============================================================================
const camada05 = {
  type: 'FeatureCollection',
  name: '05_corredores_1_andar',
  features: [
    criarCorredor(
      'PAR-1-CORR-BLOCO-H',
      'Corredor Principal 1º Andar — Bloco H',
      'Corredor 1º Andar (Bloco H)',
      'PAR-T-ACESSO-H',
      'PAR-1-H104',
      [p1_H_Sul, p1_H_Acesso, p1_H_Meio, p1_H_Norte, p1_H_Topo],
      1,
      true
    ),
    criarCorredor(
      'PAR-1-CONEXAO-H-TORRE',
      'Passarela 1º Andar — Bloco H <-> Torre Central / Bloco E',
      'Passarela Bloco H <-> E',
      'PAR-T-ACESSO-H',
      'PAR-T-ESCADA-F',
      [sAcessoH, p1_H_Acesso, p1_Torre_Escada, p1_E_Esq, p1_Torre_Banheiro],
      1,
      true
    ),
    criarCorredor(
      'PAR-1-CORR-BLOCO-E',
      'Corredor Central 1º Andar — Bloco E (Escada Central <-> Acesso PCD)',
      'Corredor 1º Andar (Bloco E)',
      'PAR-T-ESCADA-F',
      'PAR-T-RAMPA-F',
      [p1_E_Esq, p1_E_Col1, p1_E_Col2, p1_E_Col3, p1_E_Dir],
      1,
      true
    ),
    criarCorredor(
      'PAR-1-CORR-BLOCO-F',
      'Corredor Principal Direito 1º Andar — Bloco F',
      'Corredor 1º Andar (Bloco F)',
      'PAR-T-RAMPA-F',
      'PAR-1-LAB-INFO',
      [p1_C_Rampa, p1_E_Dir, p1_F101, p1_F102, p1_BanheirosF, p1_F103, p1_LabInfo],
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-H101',
      'Acesso Sala H101 (1º Andar)',
      '',
      'PAR-T-ACESSO-H',
      'PAR-1-H101',
      [p1_H_Sul, s1_H101],
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-H102',
      'Acesso Lab. H102 (1º Andar)',
      '',
      'PAR-T-ACESSO-H',
      'PAR-1-H102',
      [p1_H_Meio, s1_H102],
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-H103',
      'Acesso Sala H103 (1º Andar)',
      '',
      'PAR-T-ACESSO-H',
      'PAR-1-H103',
      [p1_H_Norte, s1_H103],
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-H104',
      'Acesso Sala H104 (1º Andar)',
      '',
      'PAR-T-ACESSO-H',
      'PAR-1-H104',
      [p1_H_Topo, s1_H104],
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-WC-TORRE',
      'Acesso Banheiro 1º Andar (Torre)',
      '',
      'PAR-T-ESCADA-F',
      'PAR-1-BANHEIRO-H',
      [p1_Torre_Banheiro, s1_BanheiroTorre],
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-E101',
      'Acesso Sala E101 (1º Andar)',
      '',
      'PAR-T-ESCADA-F',
      'PAR-1-E101',
      [p1_E_Col1, s1_E101],
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-E102',
      'Acesso Sala E102 (1º Andar)',
      '',
      'PAR-T-ESCADA-F',
      'PAR-1-E102',
      [p1_E_Col2, s1_E102],
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-E103',
      'Acesso Sala E103 (1º Andar)',
      '',
      'PAR-T-RAMPA-F',
      'PAR-1-E103',
      [p1_E_Col3, s1_E103],
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-E104',
      'Acesso Lab. Saúde E104 (1º Andar)',
      '',
      'PAR-T-ESCADA-F',
      'PAR-1-E104',
      [p1_E_Col1, s1_E104],
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-E105',
      'Acesso Sala E105 (1º Andar)',
      '',
      'PAR-T-ESCADA-F',
      'PAR-1-E105',
      [p1_E_Col2, s1_E105],
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-E106',
      'Acesso Sala E106 (1º Andar)',
      '',
      'PAR-T-RAMPA-F',
      'PAR-1-E106',
      [p1_E_Col3, s1_E106],
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-PCD',
      'Conexão Rampa/Elevador PCD (1º Andar)',
      '',
      'PAR-T-RAMPA-F',
      'PAR-1-F101',
      [sAcessoDir, p1_C_Rampa],
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-F101',
      'Acesso Sala F101 (1º Andar)',
      '',
      'PAR-T-RAMPA-F',
      'PAR-1-F101',
      [p1_F101, s1_F101],
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-F102',
      'Acesso Sala F102 (1º Andar)',
      '',
      'PAR-T-RAMPA-F',
      'PAR-1-F102',
      [p1_F102, s1_F102],
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-WC-F',
      'Acesso Banheiros 1º Andar (Bloco F)',
      '',
      'PAR-T-RAMPA-F',
      'PAR-1-BANHEIROS-F',
      [p1_BanheirosF, s1_BanheirosF],
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-F103',
      'Acesso Sala F103 (1º Andar)',
      '',
      'PAR-T-RAMPA-F',
      'PAR-1-F103',
      [p1_F103, s1_F103],
      1,
      true
    ),
    criarCorredor(
      'PAR-1-RAMAL-LAB-INFO',
      'Acesso Lab. Informática 01 (1º Andar)',
      '',
      'PAR-T-RAMPA-F',
      'PAR-1-LAB-INFO',
      [p1_LabInfo, s1_LabInfo],
      1,
      true
    ),
    criarCorredor(
      'PAR-1-CORR-SECRETARIA',
      'Corredor 1º Andar — Secretaria do Aluno (Entrada / Elevador PCD <-> Secretaria)',
      'Corredor 1º (Secretaria)',
      'PAR-T-ELEVADOR-SECRETARIA',
      'PAR-1-SECRETARIA',
      [sSecretaria, sElevadorSecretaria, s1_Secretaria],
      1,
      true
    ),
  ],
};

// ============================================================================
// 6. CAMADA 06: SALAS E LABORATÓRIOS DO 1º ANDAR (pavimento = 1)
// ============================================================================
const camada06 = {
  type: 'FeatureCollection',
  name: '06_salas_1_andar',
  features: [
    criarSala(
      'PAR-1-SECRETARIA',
      'Secretaria do Aluno (1º Andar)',
      'Secretaria do Aluno (1º)',
      s1_Secretaria,
      'atendimento',
      'A',
      1,
      true
    ),
    criarSala(
      'PAR-1-H101',
      'Sala H101 (Bloco H - 1º Andar)',
      'Sala H101 (1º)',
      s1_H101,
      'sala',
      'H',
      1,
      true
    ),
    criarSala(
      'PAR-1-H102',
      'Laboratório de Redes H102 (Bloco H - 1º Andar)',
      'Lab. Redes H102 (1º)',
      s1_H102,
      'laboratorio',
      'H',
      1,
      true
    ),
    criarSala(
      'PAR-1-H103',
      'Sala H103 (Bloco H - 1º Andar)',
      'Sala H103 (1º)',
      s1_H103,
      'sala',
      'H',
      1,
      true
    ),
    criarSala(
      'PAR-1-H104',
      'Sala H104 (Bloco H - 1º Andar)',
      'Sala H104 (1º)',
      s1_H104,
      'sala',
      'H',
      1,
      true
    ),
    criarSala(
      'PAR-1-BANHEIRO-H',
      'Banheiros 1º Andar (Torre / Bloco H)',
      'Banheiro 1º (Torre)',
      s1_BanheiroTorre,
      'banheiro_pcd',
      'H',
      1,
      true
    ),
    criarSala(
      'PAR-1-E101',
      'Sala E101 (Bloco E - 1º Andar)',
      'Sala E101 (1º)',
      s1_E101,
      'sala',
      'E',
      1,
      true
    ),
    criarSala(
      'PAR-1-E102',
      'Sala E102 (Bloco E - 1º Andar)',
      'Sala E102 (1º)',
      s1_E102,
      'sala',
      'E',
      1,
      true
    ),
    criarSala(
      'PAR-1-E103',
      'Sala E103 (Bloco E - 1º Andar)',
      'Sala E103 (1º)',
      s1_E103,
      'sala',
      'E',
      1,
      true
    ),
    criarSala(
      'PAR-1-E104',
      'Laboratório de Saúde / Enfermagem E104 (Bloco E - 1º Andar)',
      'Lab. Saúde E104 (1º)',
      s1_E104,
      'laboratorio',
      'E',
      1,
      true
    ),
    criarSala(
      'PAR-1-E105',
      'Sala E105 (Bloco E - 1º Andar)',
      'Sala E105 (1º)',
      s1_E105,
      'sala',
      'E',
      1,
      true
    ),
    criarSala(
      'PAR-1-E106',
      'Sala E106 (Bloco E - 1º Andar)',
      'Sala E106 (1º)',
      s1_E106,
      'sala',
      'E',
      1,
      true
    ),
    criarSala(
      'PAR-1-F101',
      'Sala F101 (Bloco F - 1º Andar)',
      'Sala F101 (1º)',
      s1_F101,
      'sala',
      'F',
      1,
      true
    ),
    criarSala(
      'PAR-1-F102',
      'Sala F102 (Bloco F - 1º Andar)',
      'Sala F102 (1º)',
      s1_F102,
      'sala',
      'F',
      1,
      true
    ),
    criarSala(
      'PAR-1-BANHEIROS-F',
      'Banheiros 1º Andar (Bloco F)',
      'Banheiros F (1º)',
      s1_BanheirosF,
      'banheiro_pcd',
      'F',
      1,
      true
    ),
    criarSala(
      'PAR-1-F103',
      'Sala F103 (Bloco F - 1º Andar)',
      'Sala F103 (1º)',
      s1_F103,
      'sala',
      'F',
      1,
      true
    ),
    criarSala(
      'PAR-1-LAB-INFO',
      'Laboratório de Informática 01 - F104 (Bloco F - 1º Andar)',
      'Lab. Info 01 (1º Andar)',
      s1_LabInfo,
      'laboratorio',
      'F',
      1,
      true
    ),
  ],
};

// ============================================================================
// 7. CAMADA 07: CORREDORES DO 2º ANDAR — BLOCOS E, F e H (pavimento = 2)
// ============================================================================
const camada07 = {
  type: 'FeatureCollection',
  name: '07_corredores_2_andar',
  features: [
    criarCorredor(
      'PAR-2-CORR-BLOCO-H',
      'Corredor Principal 2º Andar — Bloco H',
      'Corredor 2º Andar (Bloco H)',
      'PAR-T-ACESSO-H',
      'PAR-2-H204',
      [p2_H_Sul, p2_H_Acesso, p2_H_Meio, p2_H_Norte, p2_H_Topo],
      2,
      true
    ),
    criarCorredor(
      'PAR-2-CONEXAO-H-TORRE',
      'Passarela 2º Andar — Bloco H <-> Torre Central / Bloco E',
      'Passarela Bloco H <-> E (2º)',
      'PAR-T-ACESSO-H',
      'PAR-T-ESCADA-F',
      [sAcessoH, p2_H_Acesso, p2_Torre_Escada, p2_E_Esq, p2_Torre_Banheiro],
      2,
      true
    ),
    criarCorredor(
      'PAR-2-CORR-BLOCO-E',
      'Corredor Central 2º Andar — Bloco E (Escada Central <-> Acesso PCD)',
      'Corredor 2º Andar (Bloco E)',
      'PAR-T-ESCADA-F',
      'PAR-T-RAMPA-F',
      [p2_E_Esq, p2_E_Col1, p2_E_Col2, p2_E_Col3, p2_E_Dir],
      2,
      true
    ),
    criarCorredor(
      'PAR-2-CORR-BLOCO-F',
      'Corredor Principal Direito 2º Andar — Bloco F',
      'Corredor 2º Andar (Bloco F)',
      'PAR-T-RAMPA-F',
      'PAR-2-LAB-INFO',
      [p2_C_Rampa, p2_E_Dir, p2_F201, p2_F202, p2_BanheirosF, p2_F203, p2_LabInfo],
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-H201',
      'Acesso Sala H201 (2º Andar)',
      '',
      'PAR-T-ACESSO-H',
      'PAR-2-H201',
      [p2_H_Sul, s2_H201],
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-H202',
      'Acesso Lab. H202 (2º Andar)',
      '',
      'PAR-T-ACESSO-H',
      'PAR-2-H202',
      [p2_H_Meio, s2_H202],
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-H203',
      'Acesso Sala H203 (2º Andar)',
      '',
      'PAR-T-ACESSO-H',
      'PAR-2-H203',
      [p2_H_Norte, s2_H203],
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-H204',
      'Acesso Sala H204 (2º Andar)',
      '',
      'PAR-T-ACESSO-H',
      'PAR-2-H204',
      [p2_H_Topo, s2_H204],
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-WC-TORRE',
      'Acesso Banheiro 2º Andar (Torre)',
      '',
      'PAR-T-ESCADA-F',
      'PAR-2-BANHEIRO-H',
      [p2_Torre_Banheiro, s2_BanheiroTorre],
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-E201',
      'Acesso Sala E201 (2º Andar)',
      '',
      'PAR-T-ESCADA-F',
      'PAR-2-E201',
      [p2_E_Col1, s2_E201],
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-E202',
      'Acesso Sala E202 (2º Andar)',
      '',
      'PAR-T-ESCADA-F',
      'PAR-2-E202',
      [p2_E_Col2, s2_E202],
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-E203',
      'Acesso Sala E203 (2º Andar)',
      '',
      'PAR-T-RAMPA-F',
      'PAR-2-E203',
      [p2_E_Col3, s2_E203],
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-E204',
      'Acesso Lab. E204 (2º Andar)',
      '',
      'PAR-T-ESCADA-F',
      'PAR-2-E204',
      [p2_E_Col1, s2_E204],
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-E205',
      'Acesso Sala E205 (2º Andar)',
      '',
      'PAR-T-ESCADA-F',
      'PAR-2-E205',
      [p2_E_Col2, s2_E205],
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-E206',
      'Acesso Sala E206 (2º Andar)',
      '',
      'PAR-T-RAMPA-F',
      'PAR-2-E206',
      [p2_E_Col3, s2_E206],
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-PCD',
      'Conexão Rampa/Elevador PCD (2º Andar)',
      '',
      'PAR-T-RAMPA-F',
      'PAR-2-F201',
      [sAcessoDir, p2_C_Rampa],
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-F201',
      'Acesso Sala F201 (2º Andar)',
      '',
      'PAR-T-RAMPA-F',
      'PAR-2-F201',
      [p2_F201, s2_F201],
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-F202',
      'Acesso Sala F202 (2º Andar)',
      '',
      'PAR-T-RAMPA-F',
      'PAR-2-F202',
      [p2_F202, s2_F202],
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-WC-F',
      'Acesso Banheiros 2º Andar (Bloco F)',
      '',
      'PAR-T-RAMPA-F',
      'PAR-2-BANHEIROS-F',
      [p2_BanheirosF, s2_BanheirosF],
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-F203',
      'Acesso Sala F203 (2º Andar)',
      '',
      'PAR-T-RAMPA-F',
      'PAR-2-F203',
      [p2_F203, s2_F203],
      2,
      true
    ),
    criarCorredor(
      'PAR-2-RAMAL-LAB-INFO',
      'Acesso Lab. Informática 02 - F204 (2º Andar)',
      '',
      'PAR-T-RAMPA-F',
      'PAR-2-LAB-INFO',
      [p2_LabInfo, s2_LabInfo],
      2,
      true
    ),
  ],
};

// ============================================================================
// 8. CAMADA 08: SALAS E LABORATÓRIOS DO 2º ANDAR (pavimento = 2)
// ============================================================================
const camada08 = {
  type: 'FeatureCollection',
  name: '08_salas_2_andar',
  features: [
    criarSala(
      'PAR-2-H201',
      'Sala H201 (Bloco H - 2º Andar)',
      'Sala H201 (2º)',
      s2_H201,
      'sala',
      'H',
      2,
      true
    ),
    criarSala(
      'PAR-2-H202',
      'Laboratório de Hardware H202 (Bloco H - 2º Andar)',
      'Lab. Hardware H202 (2º)',
      s2_H202,
      'laboratorio',
      'H',
      2,
      true
    ),
    criarSala(
      'PAR-2-H203',
      'Sala H203 (Bloco H - 2º Andar)',
      'Sala H203 (2º)',
      s2_H203,
      'sala',
      'H',
      2,
      true
    ),
    criarSala(
      'PAR-2-H204',
      'Sala H204 (Bloco H - 2º Andar)',
      'Sala H204 (2º)',
      s2_H204,
      'sala',
      'H',
      2,
      true
    ),
    criarSala(
      'PAR-2-BANHEIRO-H',
      'Banheiros 2º Andar (Torre / Bloco H)',
      'Banheiro 2º (Torre)',
      s2_BanheiroTorre,
      'banheiro_pcd',
      'H',
      2,
      true
    ),
    criarSala(
      'PAR-2-E201',
      'Sala E201 (Bloco E - 2º Andar)',
      'Sala E201 (2º)',
      s2_E201,
      'sala',
      'E',
      2,
      true
    ),
    criarSala(
      'PAR-2-E202',
      'Sala E202 (Bloco E - 2º Andar)',
      'Sala E202 (2º)',
      s2_E202,
      'sala',
      'E',
      2,
      true
    ),
    criarSala(
      'PAR-2-E203',
      'Sala E203 (Bloco E - 2º Andar)',
      'Sala E203 (2º)',
      s2_E203,
      'sala',
      'E',
      2,
      true
    ),
    criarSala(
      'PAR-2-E204',
      'Laboratório de Anatomia E204 (Bloco E - 2º Andar)',
      'Lab. Anatomia E204 (2º)',
      s2_E204,
      'laboratorio',
      'E',
      2,
      true
    ),
    criarSala(
      'PAR-2-E205',
      'Sala E205 (Bloco E - 2º Andar)',
      'Sala E205 (2º)',
      s2_E205,
      'sala',
      'E',
      2,
      true
    ),
    criarSala(
      'PAR-2-E206',
      'Sala E206 (Bloco E - 2º Andar)',
      'Sala E206 (2º)',
      s2_E206,
      'sala',
      'E',
      2,
      true
    ),
    criarSala(
      'PAR-2-F201',
      'Sala F201 (Bloco F - 2º Andar)',
      'Sala F201 (2º)',
      s2_F201,
      'sala',
      'F',
      2,
      true
    ),
    criarSala(
      'PAR-2-F202',
      'Sala F202 (Bloco F - 2º Andar)',
      'Sala F202 (2º)',
      s2_F202,
      'sala',
      'F',
      2,
      true
    ),
    criarSala(
      'PAR-2-BANHEIROS-F',
      'Banheiros 2º Andar (Bloco F)',
      'Banheiros F (2º)',
      s2_BanheirosF,
      'banheiro_pcd',
      'F',
      2,
      true
    ),
    criarSala(
      'PAR-2-F203',
      'Sala F203 (Bloco F - 2º Andar)',
      'Sala F203 (2º)',
      s2_F203,
      'sala',
      'F',
      2,
      true
    ),
    criarSala(
      'PAR-2-LAB-INFO',
      'Laboratório de Informática 02 - F204 (Bloco F - 2º Andar)',
      'Lab. Info 02 (2º Andar)',
      s2_LabInfo,
      'laboratorio',
      'F',
      2,
      true
    ),
  ],
};

// Verificação geométrica Ray-Casting (Point-in-Polygon) para TODOS os pontos (Térreo + 1º + 2º Andar):
function pontoEmPoligono([x, y], ring) {
  let dentro = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) {
      dentro = !dentro;
    }
  }
  return dentro;
}

const todosPontos = [
  ...camada03.features,
  ...camada04.features,
  ...camada06.features,
  ...camada08.features,
];
for (const pt of todosPontos) {
  const BlocoQueContem = camada01.features.find((b) =>
    pontoEmPoligono(pt.geometry.coordinates, b.geometry.coordinates[0])
  );
  if (!BlocoQueContem) {
    throw new Error(
      `ERRO GEOMÉTRICO: Ponto ${pt.id} (${pt.properties.rotulo}) caiu FORA dos blocos verdes!`
    );
  }
  if (pt.properties.pavimento >= (BlocoQueContem.properties.andares || 1)) {
    throw new Error(
      `ERRO DE PAVIMENTO: Ponto ${pt.id} (${pt.properties.rotulo}) está no ${pt.properties.pavimento}º andar, mas o bloco ${BlocoQueContem.id} só tem ${BlocoQueContem.properties.andares || 1} andar(es)!`
    );
  }
}
console.info(
  `Todos os ${todosPontos.length} pontos (Térreo, 1º e 2º Andar) validados 100% dentro dos polígonos verdes!`
);

fs.writeFileSync(`${DIR_CAMADAS}/01_estruturas_blocos.geojson`, JSON.stringify(camada01, null, 2));
fs.writeFileSync(
  `${DIR_CAMADAS}/02_corredores_centerlines.geojson`,
  JSON.stringify(camada02, null, 2)
);
fs.writeFileSync(`${DIR_CAMADAS}/03_entradas_acessos.geojson`, JSON.stringify(camada03, null, 2));
fs.writeFileSync(`${DIR_CAMADAS}/04_rotulos_salas.geojson`, JSON.stringify(camada04, null, 2));
fs.writeFileSync(`${DIR_CAMADAS}/05_corredores_1_andar.geojson`, JSON.stringify(camada05, null, 2));
fs.writeFileSync(`${DIR_CAMADAS}/06_salas_1_andar.geojson`, JSON.stringify(camada06, null, 2));
fs.writeFileSync(`${DIR_CAMADAS}/07_corredores_2_andar.geojson`, JSON.stringify(camada07, null, 2));
fs.writeFileSync(`${DIR_CAMADAS}/08_salas_2_andar.geojson`, JSON.stringify(camada08, null, 2));

if (GEOLIBRE_PROJ && fs.existsSync(GEOLIBRE_PROJ)) {
  const proj = JSON.parse(fs.readFileSync(GEOLIBRE_PROJ, 'utf8'));
  const baseLineLayer = proj.layers.find((l) => l.name === '02_corredores_centerlines');
  const basePointLayer = proj.layers.find((l) => l.name === '04_rotulos_salas');

  proj.layers = proj.layers.filter(
    (l) =>
      l.name !== '05_corredores_1_andar' &&
      l.name !== '06_salas_1_andar' &&
      l.name !== '07_corredores_2_andar' &&
      l.name !== '08_salas_2_andar'
  );

  for (const layer of proj.layers) {
    if (layer.name === '01_estruturas_blocos') {
      layer.metadata.featureCount = camada01.features.length;
    } else if (layer.name === '02_corredores_centerlines') {
      layer.metadata.featureCount = camada02.features.length;
    } else if (layer.name === '03_entradas_acessos') {
      layer.metadata.featureCount = camada03.features.length;
    } else if (layer.name === '04_rotulos_salas') {
      layer.metadata.featureCount = camada04.features.length;
    }
  }

  if (baseLineLayer && basePointLayer) {
    // 1º Andar (Roxo)
    const idCorr1 = '7a91c4e2-1111-4b8a-9c05-1andarcorredor';
    const layer05 = JSON.parse(JSON.stringify(baseLineLayer));
    layer05.id = idCorr1;
    layer05.name = '05_corredores_1_andar';
    layer05.visible = false;
    layer05.style.fillColor = '#9333ea';
    layer05.style.strokeColor = '#9333ea';
    layer05.style.strokeWidth = 3.5;
    layer05.metadata.featureCount = camada05.features.length;
    layer05.metadata.vectorState.style.fillColor = '#9333ea';
    layer05.metadata.vectorState.style.lineColor = '#9333ea';
    layer05.metadata.vectorState.style.circleColor = '#9333ea';
    layer05.sourcePath = path.join(DIR_CAMADAS, '05_corredores_1_andar.geojson');

    const idSalas1 = '8b92d5f3-2222-4c9b-ad06-1andarsalas000';
    const layer06 = JSON.parse(JSON.stringify(basePointLayer));
    layer06.id = idSalas1;
    layer06.name = '06_salas_1_andar';
    layer06.visible = false;
    layer06.style.fillColor = '#a855f7';
    layer06.style.strokeColor = '#3b0764';
    layer06.style.labels.color = '#4c1d95';
    layer06.metadata.featureCount = camada06.features.length;
    layer06.metadata.vectorState.style.fillColor = '#a855f7';
    layer06.metadata.vectorState.style.lineColor = '#3b0764';
    layer06.metadata.vectorState.style.circleColor = '#a855f7';
    layer06.sourcePath = path.join(DIR_CAMADAS, '06_salas_1_andar.geojson');

    // 2º Andar (Coral / Rose Red)
    const idCorr2 = '9c03e6f4-3333-4da1-be07-2andarcorredor';
    const layer07 = JSON.parse(JSON.stringify(baseLineLayer));
    layer07.id = idCorr2;
    layer07.name = '07_corredores_2_andar';
    layer07.visible = false;
    layer07.style.fillColor = '#e11d48';
    layer07.style.strokeColor = '#e11d48';
    layer07.style.strokeWidth = 3.5;
    layer07.metadata.featureCount = camada07.features.length;
    layer07.metadata.vectorState.style.fillColor = '#e11d48';
    layer07.metadata.vectorState.style.lineColor = '#e11d48';
    layer07.metadata.vectorState.style.circleColor = '#e11d48';
    layer07.sourcePath = path.join(DIR_CAMADAS, '07_corredores_2_andar.geojson');

    const idSalas2 = 'ad14f7a5-4444-4eb2-cf08-2andarsalas000';
    const layer08 = JSON.parse(JSON.stringify(basePointLayer));
    layer08.id = idSalas2;
    layer08.name = '08_salas_2_andar';
    layer08.visible = false;
    layer08.style.fillColor = '#f43f5e';
    layer08.style.strokeColor = '#881337';
    layer08.style.labels.color = '#9f1239';
    layer08.metadata.featureCount = camada08.features.length;
    layer08.metadata.vectorState.style.fillColor = '#f43f5e';
    layer08.metadata.vectorState.style.lineColor = '#881337';
    layer08.metadata.vectorState.style.circleColor = '#f43f5e';
    layer08.sourcePath = path.join(DIR_CAMADAS, '08_salas_2_andar.geojson');

    proj.layers.unshift(layer05);
    proj.layers.unshift(layer06);
    proj.layers.unshift(layer07);
    proj.layers.unshift(layer08);
    proj.styles[idCorr1] = JSON.parse(JSON.stringify(layer05.style));
    proj.styles[idSalas1] = JSON.parse(JSON.stringify(layer06.style));
    proj.styles[idCorr2] = JSON.parse(JSON.stringify(layer07.style));
    proj.styles[idSalas2] = JSON.parse(JSON.stringify(layer08.style));
  }

  fs.writeFileSync(GEOLIBRE_PROJ, JSON.stringify(proj, null, 2));
}
console.info('Camadas 01 a 08 geradas e integradas com sucesso!');

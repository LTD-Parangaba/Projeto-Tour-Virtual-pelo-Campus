export const NOMES_ANDARES = {
  0: 'Térreo',
  1: '1º Andar',
  2: '2º Andar',
  3: '3º Andar',
};

export const ROTULOS_ANDARES_CURTOS = {
  0: 'TR',
  1: '1A',
  2: '2A',
  3: '3A',
};

export const CORES_POR_TIPO = {
  laboratorio: '#0e7490',
  sala: '#172b4d',
  banheiro: '#0e7490',
  banheiro_pcd: '#2563eb',
  elevador: '#2563eb',
  rampa_elevador: '#2563eb',
  rampa: '#2563eb',
  escada: '#d97706',
  acesso: '#0c1830',
  passagem_inferior: '#0e7490',
  qrcode: '#ea580c',
  atendimento: '#0284c7',
  coordenacao: '#0c1830',
  alimentacao: '#d97706',
  auditorio: '#155e75',
  estacionamento: '#475569',
  servico: '#0e7490',
  convivencia: '#2bc7c3',
  biblioteca: '#0c1830',
};

export function normalizarTexto(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

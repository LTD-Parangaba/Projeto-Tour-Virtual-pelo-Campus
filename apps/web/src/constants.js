export const NOMES_ANDARES = {
  0: 'Térreo',
  1: '1º Andar',
  2: '2º Andar',
  3: '3º Andar',
};

export const CORES_POR_TIPO = {
  laboratorio: '#059669',
  sala: '#10B981',
  banheiro: '#0D9488',
  banheiro_pcd: '#0D9488',
  elevador: '#0F766E',
  rampa_elevador: '#0F766E',
  rampa: '#0D9488',
  escada: '#D97706',
  acesso: '#059669',
  passagem_inferior: '#059669',
  qrcode: '#EA580C',
  atendimento: '#0284C7',
  coordenacao: '#047857',
  alimentacao: '#D97706',
  auditorio: '#0F766E',
  estacionamento: '#475569',
  servico: '#047857',
  convivencia: '#16A34A',
  biblioteca: '#065F46',
};

export function normalizarTexto(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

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
  elevador: '#0F766E',
  escada: '#D97706',
  acesso: '#059669',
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

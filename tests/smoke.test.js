import { describe, expect, it } from 'bun:test';

describe('Sanity & Environment Quality Gate', () => {
  it('deve validar que o runtime Bun está operando corretamente', () => {
    expect(typeof Bun).toBe('object');
  });

  it('deve validar estrutura básica de teste para a Sprint 1', () => {
    expect(1 + 1).toBe(2);
  });
});

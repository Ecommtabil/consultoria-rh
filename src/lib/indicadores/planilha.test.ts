import { describe, expect, it } from 'vitest';
import { CABECALHO, lerLinhas, lerMes, lerNumero } from './planilha';

describe('planilha de indicadores', () => {
  it('reconhece o mês em vários formatos', () => {
    for (const v of ['2026-10', '10/2026', '01/10/2026', 'out/2026', 'Outubro de 2026', 'out/26', 46296]) expect(lerMes(v)).toBe('2026-10');
    expect(lerMes('13/2026')).toBeNull(); expect(lerMes('abc')).toBeNull(); expect(lerMes('')).toBeNull();
  });
  it('lê números no formato brasileiro e recusa texto ou negativo', () => {
    expect(lerNumero('R$ 1.234,50')).toBe(1234.5); expect(lerNumero(12)).toBe(12); expect(lerNumero('')).toBe(0);
    expect(lerNumero('doze')).toBeNull(); expect(lerNumero(-1)).toBeNull();
  });
  it('lê uma linha por mês no formato do modelo', () => {
    const r = lerLinhas([CABECALHO, ['10/2026', 51, 53, 4, 2, 0, 11100, 330, 500, '170.000,00', 610000, 130, 4, 96, 1], ['09/2026', 50, 51, 2, 0, 1, 11100, 380, 600, 165000, 590000, 60, 2, 70, 0], []]);
    expect(r.erros).toHaveLength(0); expect(r.meses.map(m => m.mes)).toEqual(['2026-09', '2026-10']);
    expect(r.meses[1]!.dados).toMatchObject({ quadroInicio: 51, quadroFim: 53, admissoes: 4, desligVoluntarios: 2, folha: 170000, acidentes: 1 });
  });
  it('só traz as colunas que existem na planilha', () => {
    const r = lerLinhas([['Mês', 'Admissões'], ['10/2026', 3]]);
    expect(r.colunas).toEqual(['admissoes']); expect(r.meses[0]!.dados).toEqual({ admissoes: 3 });
  });
  it('aponta a linha com erro e não a importa', () => {
    const r = lerLinhas([['Mês', 'Admissões'], ['xx', 3], ['11/2026', 'muitas'], ['12/2026', 1]]);
    expect(r.meses.map(m => m.mes)).toEqual(['2026-12']); expect(r.erros).toHaveLength(2); expect(r.erros[0]).toContain('Linha 2'); expect(r.erros[1]).toContain('Linha 3');
  });
  it('mês repetido: vale a última linha e avisa', () => {
    const r = lerLinhas([['Mês', 'Admissões'], ['10/2026', 1], ['10/2026', 5]]);
    expect(r.meses).toHaveLength(1); expect(r.meses[0]!.dados.admissoes).toBe(5); expect(r.erros[0]).toContain('mais de uma vez');
  });
  it('sem a coluna Mês não importa nada', () => { expect(lerLinhas([['Admissões'], [3]]).meses).toHaveLength(0); });
});

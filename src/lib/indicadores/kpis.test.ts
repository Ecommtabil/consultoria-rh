import { describe, expect, it } from 'vitest';
import { KPIS, avisos, leitura, resultados, situacao, somaMes, turnoverAcumulado, vazio, type Lancamento } from './kpis';

const k = (id: string) => KPIS.find(x => x.id === id)!;
const mes: Lancamento = { ...vazio(), quadroInicio: 48, quadroFim: 52, admissoes: 6, desligVoluntarios: 1, desligInvoluntarios: 1, horasPrevistas: 8800, horasAusencia: 264, horasExtras: 440, folha: 150000, faturamento: 500000, horasTreinamento: 100, vagasFechadas: 6, diasContratacao: 150, acidentes: 0 };

describe('indicadores de RH', () => {
  it('turnover = (admissões + desligamentos) ÷ 2 ÷ quadro médio', () => { expect(k('turnover').calc(mes)).toBeCloseTo(8); });
  it('taxa de desligamento e saídas a pedido sobre o quadro médio', () => { expect(k('desligamento').calc(mes)).toBeCloseTo(4); expect(k('voluntario').calc(mes)).toBeCloseTo(2); });
  it('absenteísmo e horas extras sobre as horas previstas', () => { expect(k('absenteismo').calc(mes)).toBeCloseTo(3); expect(k('horasExtras').calc(mes)).toBeCloseTo(5); });
  it('custo médio, folha sobre faturamento, treinamento e tempo de contratação', () => {
    expect(k('custoMedio').calc(mes)).toBeCloseTo(3000); expect(k('folhaFaturamento').calc(mes)).toBeCloseTo(30);
    expect(k('treinamento').calc(mes)).toBeCloseTo(2); expect(k('tempoContratacao').calc(mes)).toBeCloseTo(25);
  });
  it('sem base de cálculo o indicador fica vazio', () => { expect(k('turnover').calc(vazio())).toBeNull(); expect(k('tempoContratacao').calc({ ...mes, vagasFechadas: 0 })).toBeNull(); });
  it('situação: dentro da meta, atenção até 20% fora, fora da meta além disso', () => {
    expect(situacao(k('turnover'), 3, 3)).toBe('ok'); expect(situacao(k('turnover'), 3.5, 3)).toBe('warn'); expect(situacao(k('turnover'), 8, 3)).toBe('bad');
    expect(situacao(k('treinamento'), 2, 2)).toBe('ok'); expect(situacao(k('treinamento'), 1.7, 2)).toBe('warn'); expect(situacao(k('treinamento'), 1, 2)).toBe('bad');
    expect(situacao(k('acidentes'), 1, 0)).toBe('bad'); expect(situacao(k('custoMedio'), 3000, null)).toBeNull();
  });
  it('meta do cliente substitui a meta padrão', () => { expect(resultados(mes, undefined, { turnover: 10 }).find(r => r.kpi.id === 'turnover')!.situacao).toBe('ok'); });
  it('turnover acumulado soma os meses', () => { expect(turnoverAcumulado([mes, mes, mes])).toBeCloseTo(24); });
  it('leitura lista primeiro o que está fora da meta', () => { const l = leitura(resultados(mes, undefined, {})); expect(l[0]!.tom).toBe('bad'); expect(l[0]!.texto).toContain('Turnover'); });
  it('avisa quando o quadro não fecha', () => { expect(avisos(mes)).toHaveLength(0); expect(avisos({ ...mes, quadroFim: 60 })[0]).toContain('52'); });
  it('soma de meses vira o ano', () => { expect(somaMes('2026-12', 1)).toBe('2027-01'); expect(somaMes('2026-01', -1)).toBe('2025-12'); });
});

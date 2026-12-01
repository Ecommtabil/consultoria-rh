import { cartoes, finalizar, novoPdf, paragrafo, secao, tabela } from '@/lib/pdf';
import { KPIS, ROTULO, formatar, leitura, mesLabel, textoMeta, type Lancamento, type Resultado } from './kpis';

export function relatorioIndicadores(empresa: { nome: string; cnpj?: string | null }, mes: string, rs: Resultado[], serie: { mes: string; dados: Lancamento }[]) {
  const p = novoPdf('Indicadores de RH — Análise de performance', empresa, [`Mês de referência: ${mesLabel(mes)}`]);
  const v = (id: string) => { const r = rs.find(x => x.kpi.id === id); return r ? formatar(r.kpi.unidade, r.valor) : '—'; };
  cartoes(p, [['Quadro de pessoal', v('quadro')], ['Turnover', v('turnover')], ['Absenteísmo', v('absenteismo')], ['Horas extras', v('horasExtras')]]);
  secao(p, 'Indicadores do mês');
  tabela(p, { head: [['Indicador', 'Resultado', 'Meta', 'Mês anterior', 'Situação']], body: rs.map(r => [r.kpi.nome, formatar(r.kpi.unidade, r.valor), textoMeta(r.kpi, r.meta), formatar(r.kpi.unidade, r.anterior), r.situacao ? ROTULO[r.situacao] : '—']) });
  secao(p, 'Pontos de atenção');
  const l = leitura(rs); if (!l.length) paragrafo(p, 'Sem pontos de atenção neste mês.'); l.forEach(x => paragrafo(p, `• ${x.texto}`));
  if (serie.length > 1) {
    secao(p, 'Evolução mensal');
    tabela(p, { head: [['Indicador', ...serie.map(s => mesLabel(s.mes))]], body: KPIS.map(k => [k.nome, ...serie.map(s => formatar(k.unidade, k.calc(s.dados)))]), styles: { fontSize: serie.length > 8 ? 6 : 7.5, cellPadding: 1.2 } });
  }
  secao(p, 'Como cada indicador é calculado');
  tabela(p, { head: [['Indicador', 'Fórmula']], body: KPIS.map(k => [k.nome, k.formula]) });
  finalizar(p, `Indicadores_RH_${empresa.nome.replace(/\W+/g, '_')}_${mes}.pdf`);
}

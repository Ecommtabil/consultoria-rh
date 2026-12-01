import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { Shell, PageHeading, NoClient } from '@/components/governanca/shell';
import { SideRail } from '@/components/governanca/SideRail';
import { useApp } from '@/components/governanca/provider';
import { Painel, Lancamentos, Metas, type AbaIndicadores } from '@/components/indicadores/Indicadores';
const ABAS: [AbaIndicadores, string][] = [['painel', 'Painel de performance'], ['lancamentos', 'Números do mês'], ['metas', 'Metas']];
export const Route = createFileRoute('/_authenticated/indicadores')({ head: () => ({ meta: [{ title: 'Indicadores de RH | Kit Governança Interna' }, { name: 'description', content: 'Análise de performance com os principais indicadores de RH do cliente: turnover, absenteísmo, horas extras, custos e treinamento.' }, { property: 'og:title', content: 'Indicadores de RH | Kit Governança Interna' }, { property: 'og:description', content: 'Painel de performance de RH com metas, evolução mensal e relatório em PDF.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }), component: Page });
function Page() {
  const { selected } = useApp(); const [aba, setAba] = useState<AbaIndicadores>('painel');
  return <Shell><div className="page-content"><PageHeading eyebrow="INDICADORES DE RH" title="Análise de performance" description={selected?.nome} />
    {!selected ? <NoClient /> : <div className="rail-layout">
      <SideRail caption="Indicadores de RH">{ABAS.map(([id, l], i) => <button key={id} type="button" className={`side-rail-item ${aba === id ? 'active' : ''}`} onClick={() => setAba(id)}><span className="rail-num">{i + 1}</span><span>{l}</span></button>)}</SideRail>
      <div className="rail-body"><div key={selected.id}>{aba === 'painel' ? <Painel client={selected} onIr={setAba} /> : aba === 'lancamentos' ? <Lancamentos client={selected} /> : <Metas client={selected} />}</div></div></div>}
  </div></Shell>;
}

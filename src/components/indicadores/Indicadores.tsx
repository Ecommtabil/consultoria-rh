import { useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertTriangle, ArrowDownRight, ArrowUpRight, CheckCircle2, FileDown, Pencil, Plus, RotateCcw, Save, Trash2, Upload } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import type { Cliente } from '@/lib/governanca';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CAMPOS, GRUPOS, KPIS, ROTULO, avisos, formatar, leitura, mesLabel, metaDe, normalizar, resultados, somaMes, textoMeta, turnoverAcumulado, vazio, type CampoId, type Lancamento, type Metas as MetasT, type Resultado } from '@/lib/indicadores/kpis';
import { relatorioIndicadores } from '@/lib/indicadores/relatorio';
import { baixarModeloIndicadores, exportarIndicadores, lerPlanilhaIndicadores, type Leitura } from '@/lib/indicadores/planilha';

type Linha = { mes: string; dados: Lancamento };
export type AbaIndicadores = 'painel' | 'lancamentos' | 'metas';

function useLancs(clienteId: string) {
  return useQuery({ queryKey: ['indicadores', clienteId], queryFn: async () => { const { data, error } = await supabase.from('indicadores_mensais').select('mes,dados').eq('cliente_id', clienteId).order('mes'); if (error) throw error; return (data ?? []).map(d => ({ mes: d.mes, dados: normalizar(d.dados) })) as Linha[]; } });
}
function useMetas(clienteId: string) {
  return useQuery({ queryKey: ['indicadores-metas', clienteId], queryFn: async () => { const { data, error } = await supabase.from('indicadores_metas').select('metas').eq('cliente_id', clienteId).maybeSingle(); if (error) throw error; return ((data?.metas ?? {}) as MetasT); } });
}
const mesAtual = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };

/* ---------- Painel ---------- */
export function Painel({ client, onIr }: { client: Cliente; onIr: (a: AbaIndicadores) => void }) {
  const { data: lancs = [], isLoading } = useLancs(client.id); const { data: metas = {} } = useMetas(client.id);
  const [mesSel, setMesSel] = useState('');
  if (isLoading) return <p className="text-sm text-muted-foreground">Carregando…</p>;
  if (!lancs.length) return <div className="ez-empty"><p>Ainda não há números lançados para este cliente.<br />Lance o primeiro mês para ver os indicadores.</p><Button onClick={() => onIr('lancamentos')}><Plus />Lançar primeiro mês</Button></div>;
  const achou = lancs.findIndex(l => l.mes === mesSel); const i = achou >= 0 ? achou : lancs.length - 1;
  const atual = lancs[i]!; const anterior = lancs[i - 1];
  const rs = resultados(atual.dados, anterior?.dados, metas);
  const serie = lancs.slice(Math.max(0, i - 11), i + 1);
  const acum = turnoverAcumulado(serie.map(s => s.dados));
  const pontos = leitura(rs);
  const comMeta = rs.filter(r => r.situacao), dentro = comMeta.filter(r => r.situacao === 'ok').length;
  return <div className="ez-stack">
    <div className="ez-card">
      <div className="ez-card-head">
        <div><h2>Análise de performance · {mesLabel(atual.mes)}</h2><p>{dentro} de {comMeta.length} indicadores dentro da meta{acum !== null && serie.length > 1 ? ` · turnover acumulado em ${serie.length} meses: ${formatar('%', acum)}` : ''}</p></div>
        <div className="flex flex-wrap items-center gap-2">
          <select aria-label="Mês de referência" className="h-9 rounded-md border border-input bg-card px-3 text-sm" value={atual.mes} onChange={e => setMesSel(e.target.value)}>{[...lancs].reverse().map(l => <option key={l.mes} value={l.mes}>{mesLabel(l.mes)}</option>)}</select>
          <Button variant="outline" onClick={() => relatorioIndicadores(client, atual.mes, rs, serie)}><FileDown />Relatório em PDF</Button>
        </div>
      </div>
      <div className="ez-kpis">{rs.map(r => <CartaoKpi key={r.kpi.id} r={r} />)}</div>
    </div>
    <div className="ez-card">
      <div className="ez-card-head"><div><h2>Pontos de atenção</h2><p>O que está fora da meta neste mês, do mais grave para o mais leve.</p></div></div>
      {pontos.length ? pontos.map((p, n) => <div key={n} className={`ez-alert ${p.tom}`}>{p.tom === 'ok' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}<p>{p.texto}</p></div>) : <p className="text-sm text-muted-foreground">Sem dados suficientes para comparar com as metas.</p>}
    </div>
    {serie.length > 1 && <div className="ez-card">
      <div className="ez-card-head"><div><h2>Evolução mensal</h2><p>Últimos {serie.length} meses. A linha tracejada é a meta.</p></div></div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{KPIS.filter(k => ['turnover', 'absenteismo', 'horasExtras', 'treinamento', 'tempoContratacao', 'quadro'].includes(k.id)).map(k => {
        const meta = metaDe(k, metas); const dados = serie.map(s => ({ mes: mesLabel(s.mes).slice(0, 3), v: k.calc(s.dados) }));
        return <div key={k.id} className="rounded-xl border border-border p-3"><p className="mb-2 text-xs font-semibold">{k.nome}</p><div style={{ height: 150 }}><ResponsiveContainer><LineChart data={dados} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="mes" tick={{ fontSize: 10.5, fill: 'var(--muted-foreground)' }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fontSize: 10.5, fill: 'var(--muted-foreground)' }} tickLine={false} axisLine={false} domain={[0, 'auto']} />
          <Tooltip cursor={{ stroke: 'var(--border)' }} content={({ active, payload, label }) => active && payload?.length ? <div className="ez-tip"><strong>{String(label)}</strong><div>{formatar(k.unidade, (payload[0]?.value as number | null) ?? null)}</div></div> : null} />
          {meta !== null && <ReferenceLine y={meta} stroke="var(--warning)" strokeDasharray="4 4" />}
          <Line type="monotone" dataKey="v" stroke="var(--primary)" strokeWidth={2} dot={{ r: 3 }} connectNulls isAnimationActive={false} />
        </LineChart></ResponsiveContainer></div></div>;
      })}</div>
      <div className="ez-table-wrap"><table className="ez-table tabular"><thead><tr><th>Indicador</th>{serie.map(s => <th key={s.mes}>{mesLabel(s.mes)}</th>)}</tr></thead>
        <tbody>{KPIS.map(k => <tr key={k.id}><td>{k.nome}</td>{serie.map(s => <td key={s.mes}>{formatar(k.unidade, k.calc(s.dados))}</td>)}</tr>)}</tbody></table></div>
    </div>}
  </div>;
}

function CartaoKpi({ r }: { r: Resultado }) {
  const d = r.valor !== null && r.anterior !== null ? r.valor - r.anterior : null;
  const bom = d === null || d === 0 || r.kpi.sentido === 'neutro' ? null : (r.kpi.sentido === 'menor') === (d < 0);
  return <div className={`ez-kpi ${r.situacao ?? ''}`} title={r.kpi.formula}><div className="min-w-0 flex-1">
    <p>{r.kpi.nome}</p><strong className="tabular">{formatar(r.kpi.unidade, r.valor)}</strong>
    <small className="block">{r.meta !== null ? `Meta: ${textoMeta(r.kpi, r.meta)}` : r.kpi.formula}</small>
    <div className="mt-1 flex flex-wrap items-center gap-1">
      {r.situacao && <span className={`ez-badge ${r.situacao}`} style={{ marginLeft: 0 }}>{ROTULO[r.situacao]}</span>}
      {d !== null && d !== 0 && <small className={`inline-flex items-center gap-0.5 ${bom === null ? '' : bom ? 'text-[var(--success)]' : 'text-destructive'}`}>{d > 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{formatar(r.kpi.unidade, Math.abs(d))} vs mês anterior</small>}
    </div>
  </div></div>;
}

/* ---------- Lançamentos mensais ---------- */
export function Lancamentos({ client }: { client: Cliente }) {
  const qc = useQueryClient(); const { data: lancs = [], isLoading } = useLancs(client.id);
  const { data: equipe = 0 } = useQuery({ queryKey: ['indicadores-equipe', client.id], queryFn: async () => { const { count } = await supabase.from('colaboradores').select('id', { count: 'exact', head: true }).eq('cliente_id', client.id); return count ?? 0; } });
  const [edit, setEdit] = useState<Linha | null>(null); const [salvando, setSalvando] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null); const [previa, setPrevia] = useState<(Leitura & { nome: string }) | null>(null); const [importando, setImportando] = useState(false);
  const escolher = async (f?: File) => {
    if (!f) return;
    try { setPrevia({ nome: f.name, ...(await lerPlanilhaIndicadores(f)) }); } catch (e) { toast.error(e instanceof Error ? e.message : 'Não foi possível ler a planilha'); }
    if (fileRef.current) fileRef.current.value = '';
  };
  const importar = async () => {
    if (!previa?.meses.length) return; setImportando(true);
    const linhas = previa.meses.map(m => ({ cliente_id: client.id, mes: m.mes, dados: { ...(lancs.find(l => l.mes === m.mes)?.dados ?? vazio()), ...m.dados } as never }));
    const { error } = await supabase.from('indicadores_mensais').upsert(linhas, { onConflict: 'cliente_id,mes' });
    setImportando(false); if (error) { toast.error('Não foi possível importar a planilha'); return; }
    toast.success(`${linhas.length} ${linhas.length === 1 ? 'mês importado' : 'meses importados'}`); setPrevia(null); setEdit(null); await qc.invalidateQueries({ queryKey: ['indicadores', client.id] });
  };
  const ultimo = lancs[lancs.length - 1];
  const sugerir = (mes: string): Linha => {
    const existe = lancs.find(l => l.mes === mes); if (existe) return { mes, dados: { ...existe.dados } };
    const ant = lancs.find(l => l.mes === somaMes(mes, -1)); const base = ant ? ant.dados.quadroFim : lancs.length ? 0 : equipe;
    return { mes, dados: { ...vazio(), quadroInicio: base, quadroFim: base, horasPrevistas: ant?.dados.horasPrevistas ?? base * 220 } };
  };
  const atual = edit ?? sugerir(ultimo ? somaMes(ultimo.mes, 1) : mesAtual());
  const salvo = lancs.some(l => l.mes === atual.mes); const alertas = avisos(atual.dados);
  const set = (id: CampoId, v: string) => setEdit({ mes: atual.mes, dados: { ...atual.dados, [id]: Math.max(0, Number(v) || 0) } });
  const salvar = async () => {
    setSalvando(true);
    const { error } = await supabase.from('indicadores_mensais').upsert({ cliente_id: client.id, mes: atual.mes, dados: atual.dados as never }, { onConflict: 'cliente_id,mes' });
    setSalvando(false); if (error) { toast.error('Não foi possível salvar o mês'); return; }
    toast.success(`${mesLabel(atual.mes)} salvo`); await qc.invalidateQueries({ queryKey: ['indicadores', client.id] }); setEdit(null);
  };
  const excluir = async (mes: string) => {
    if (!confirm(`Excluir os números de ${mesLabel(mes)}?`)) return;
    const { error } = await supabase.from('indicadores_mensais').delete().eq('cliente_id', client.id).eq('mes', mes);
    if (error) { toast.error('Não foi possível excluir'); return; }
    if (edit?.mes === mes) setEdit(null); qc.invalidateQueries({ queryKey: ['indicadores', client.id] });
  };
  return <div className="ez-stack">
    <div className="ez-card">
      <div className="ez-card-head">
        <div><h2>Números do mês</h2><p>Digite os números de cada mês ou importe vários meses de uma planilha, logo abaixo. Os indicadores são calculados sozinhos.</p></div>
        <label className="ez-field">Mês de referência<Input type="month" value={atual.mes} onChange={e => e.target.value && setEdit(sugerir(e.target.value))} /></label>
      </div>
      {salvo && <div className="ez-alert ok"><Pencil size={16} /><p>{mesLabel(atual.mes)} já está lançado. Você está editando os números salvos.</p></div>}
      {GRUPOS.map(g => <div key={g}><h3 className="mb-2 text-sm font-semibold">{g}</h3><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{CAMPOS.filter(c => c.grupo === g).map(c => <label key={c.id} className="ez-field">{c.label}<Input type="number" min={0} step="any" inputMode="decimal" placeholder="0" value={atual.dados[c.id] || ''} onChange={e => set(c.id, e.target.value)} />{c.dica && <small>{c.dica}</small>}</label>)}</div></div>)}
      {alertas.map((a, n) => <div key={n} className="ez-alert warn"><AlertTriangle size={16} /><p>{a}</p></div>)}
      <div className="flex flex-wrap gap-2"><Button onClick={salvar} disabled={salvando}><Save />{salvo ? 'Salvar alterações' : `Salvar ${mesLabel(atual.mes)}`}</Button>{edit && <Button variant="ghost" onClick={() => setEdit(null)}><RotateCcw />Descartar</Button>}</div>
    </div>
    <div className="ez-card">
      <div className="ez-card-head"><div><h2>Meses lançados</h2><p>{lancs.length ? `${lancs.length} ${lancs.length === 1 ? 'mês' : 'meses'} com números salvos.` : 'Nenhum mês lançado ainda.'}</p></div>
        <div className="flex flex-wrap gap-2"><input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" className="hidden" aria-label="Arquivo da planilha de indicadores" onChange={e => escolher(e.target.files?.[0])} />
          <Button variant="ghost" onClick={baixarModeloIndicadores}><FileDown />Baixar modelo</Button>
          <Button variant="outline" onClick={() => fileRef.current?.click()}><Upload />Importar planilha</Button>
          {lancs.length > 0 && <Button variant="outline" onClick={() => exportarIndicadores(client.nome, lancs)}><FileDown />Exportar meses</Button>}</div></div>
      {previa && <div className="rounded-xl border border-border p-4 ez-stack" style={{ gap: 12 }}>
        <div><h3 className="text-sm font-semibold">Conferir antes de importar · {previa.nome}</h3><p className="text-xs text-muted-foreground">{previa.meses.length ? `${previa.meses.filter(m => !lancs.some(l => l.mes === m.mes)).length} ${previa.meses.filter(m => !lancs.some(l => l.mes === m.mes)).length === 1 ? 'mês novo' : 'meses novos'} e ${previa.meses.filter(m => lancs.some(l => l.mes === m.mes)).length} que substituem números já lançados.` : 'Nenhum mês válido encontrado na planilha.'}</p></div>
        {previa.erros.map((e, n) => <div key={n} className="ez-alert warn"><AlertTriangle size={16} /><p>{e}</p></div>)}
        {previa.meses.length > 0 && <div className="ez-table-wrap"><table className="ez-table tabular"><thead><tr><th>Mês</th><th>O que acontece</th>{CAMPOS.filter(c => previa.colunas.includes(c.id)).map(c => <th key={c.id}>{c.label}</th>)}</tr></thead>
          <tbody>{previa.meses.map(m => <tr key={m.mes}><td>{mesLabel(m.mes)}</td><td>{lancs.some(l => l.mes === m.mes) ? <span className="ez-badge warn" style={{ marginLeft: 0 }}>Substitui</span> : <span className="ez-badge ok" style={{ marginLeft: 0 }}>Novo</span>}</td>{CAMPOS.filter(c => previa.colunas.includes(c.id)).map(c => <td key={c.id}>{(m.dados[c.id] ?? 0).toLocaleString('pt-BR')}</td>)}</tr>)}</tbody></table></div>}
        <div className="flex flex-wrap gap-2">{previa.meses.length > 0 && <Button onClick={importar} disabled={importando}><Upload />Importar {previa.meses.length} {previa.meses.length === 1 ? 'mês' : 'meses'}</Button>}<Button variant="ghost" onClick={() => setPrevia(null)}>Cancelar</Button></div>
      </div>}
      {isLoading ? <p className="text-sm text-muted-foreground">Carregando…</p> : lancs.length > 0 && <div className="ez-table-wrap"><table className="ez-table tabular"><thead><tr><th>Mês</th><th>Quadro</th><th>Admissões</th><th>Desligamentos</th><th>Turnover</th><th>Absenteísmo</th><th>Horas extras</th><th></th></tr></thead>
        <tbody>{[...lancs].reverse().map(l => <tr key={l.mes}><td>{mesLabel(l.mes)}</td><td>{l.dados.quadroFim}</td><td>{l.dados.admissoes}</td><td>{l.dados.desligVoluntarios + l.dados.desligInvoluntarios}</td>{['turnover', 'absenteismo', 'horasExtras'].map(id => <td key={id}>{formatar('%', KPIS.find(k => k.id === id)!.calc(l.dados))}</td>)}
          <td className="ez-row-actions"><Button variant="ghost" size="icon" aria-label={`Editar ${mesLabel(l.mes)}`} onClick={() => { setEdit({ mes: l.mes, dados: { ...l.dados } }); window.scrollTo({ top: 0, behavior: 'smooth' }); }}><Pencil /></Button><Button variant="ghost" size="icon" aria-label={`Excluir ${mesLabel(l.mes)}`} onClick={() => excluir(l.mes)}><Trash2 /></Button></td></tr>)}</tbody></table></div>}
    </div>
  </div>;
}

/* ---------- Metas ---------- */
export function Metas({ client }: { client: Cliente }) {
  const qc = useQueryClient(); const { data: salvas = {} } = useMetas(client.id);
  const [edit, setEdit] = useState<Record<string, string> | null>(null);
  const comMeta = KPIS.filter(k => k.sentido !== 'neutro');
  const valor = (id: string) => edit?.[id] ?? String(metaDe(KPIS.find(k => k.id === id)!, salvas) ?? '');
  const salvar = async () => {
    const metas: MetasT = {}; for (const k of comMeta) { const n = Number(valor(k.id).replace(',', '.')); if (Number.isFinite(n) && n >= 0) metas[k.id] = n; }
    const { error } = await supabase.from('indicadores_metas').upsert({ cliente_id: client.id, metas: metas as never, atualizado_em: new Date().toISOString() });
    if (error) { toast.error('Não foi possível salvar as metas'); return; }
    toast.success('Metas salvas'); await qc.invalidateQueries({ queryKey: ['indicadores-metas', client.id] }); setEdit(null);
  };
  return <div className="ez-card">
    <div className="ez-card-head"><div><h2>Metas dos indicadores</h2><p>Dentro da meta fica verde; até 20% fora fica em atenção; além disso, fora da meta.</p></div>
      <div className="flex gap-2"><Button variant="ghost" onClick={() => setEdit(Object.fromEntries(comMeta.map(k => [k.id, String(k.meta ?? '')])))}><RotateCcw />Usar padrão</Button><Button onClick={salvar}><Save />Salvar metas</Button></div></div>
    <div className="ez-table-wrap"><table className="ez-table"><thead><tr><th>Indicador</th><th>Como é calculado</th><th>Melhor quando</th><th>Meta</th><th>Padrão</th></tr></thead>
      <tbody>{comMeta.map(k => <tr key={k.id}><td>{k.nome}</td><td className="text-muted-foreground">{k.formula}</td><td>{k.sentido === 'menor' ? 'Menor' : 'Maior'}</td>
        <td><div className="flex items-center gap-2"><Input aria-label={`Meta de ${k.nome}`} className="ez-num" type="number" min={0} step="any" value={valor(k.id)} onChange={e => setEdit({ ...(edit ?? {}), [k.id]: e.target.value })} /><span className="text-xs text-muted-foreground">{k.unidade === 'n' ? '' : k.unidade}</span></div></td>
        <td className="tabular text-muted-foreground">{formatar(k.unidade, k.meta)}</td></tr>)}</tbody></table></div>
    <p className="text-xs text-muted-foreground">Custo médio, faturamento por colaborador e quadro de pessoal são apenas acompanhados, sem meta.</p>
  </div>;
}

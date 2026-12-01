/** Indicadores de RH: campos lançados por mês e fórmulas dos KPIs (lógica pura, sem tela). */
export const CAMPOS = [
  { id: 'quadroInicio', grupo: 'Quadro de pessoal', label: 'Colaboradores no início do mês', dica: '' },
  { id: 'quadroFim', grupo: 'Quadro de pessoal', label: 'Colaboradores no fim do mês', dica: '' },
  { id: 'admissoes', grupo: 'Quadro de pessoal', label: 'Admissões', dica: '' },
  { id: 'desligVoluntarios', grupo: 'Quadro de pessoal', label: 'Desligamentos a pedido', dica: 'Pedidos de demissão' },
  { id: 'desligInvoluntarios', grupo: 'Quadro de pessoal', label: 'Desligamentos pela empresa', dica: 'Dispensas e términos de contrato' },
  { id: 'horasPrevistas', grupo: 'Jornada', label: 'Horas previstas no mês', dica: 'Colaboradores × horas contratadas (220h para 44h semanais)' },
  { id: 'horasAusencia', grupo: 'Jornada', label: 'Horas de ausência', dica: 'Faltas, atrasos e atestados' },
  { id: 'horasExtras', grupo: 'Jornada', label: 'Horas extras', dica: '' },
  { id: 'folha', grupo: 'Custos', label: 'Folha de pagamento (R$)', dica: 'Salários + encargos do mês' },
  { id: 'faturamento', grupo: 'Custos', label: 'Faturamento (R$)', dica: 'Opcional' },
  { id: 'horasTreinamento', grupo: 'Desenvolvimento e contratação', label: 'Horas de treinamento', dica: 'Soma de todos os colaboradores' },
  { id: 'vagasFechadas', grupo: 'Desenvolvimento e contratação', label: 'Vagas fechadas', dica: '' },
  { id: 'diasContratacao', grupo: 'Desenvolvimento e contratação', label: 'Dias para fechar as vagas', dica: 'Soma dos dias de todas as vagas fechadas' },
  { id: 'acidentes', grupo: 'Segurança', label: 'Acidentes de trabalho', dica: '' },
] as const;
export type CampoId = (typeof CAMPOS)[number]['id'];
export type Lancamento = Record<CampoId, number>;
export const GRUPOS = [...new Set(CAMPOS.map(c => c.grupo))];

export const vazio = (): Lancamento => Object.fromEntries(CAMPOS.map(c => [c.id, 0])) as Lancamento;
export function normalizar(d: unknown): Lancamento {
  const o = (d && typeof d === 'object' ? d : {}) as Record<string, unknown>; const l = vazio();
  for (const c of CAMPOS) { const n = Number(o[c.id]); l[c.id] = Number.isFinite(n) && n > 0 ? n : 0; }
  return l;
}

const div = (a: number, b: number) => (b > 0 ? a / b : null);
const pct = (a: number, b: number) => { const r = div(a, b); return r === null ? null : r * 100; };
export const quadroMedio = (l: Lancamento) => (l.quadroInicio + l.quadroFim) / 2;
export const desligamentos = (l: Lancamento) => l.desligVoluntarios + l.desligInvoluntarios;

export type Sentido = 'menor' | 'maior' | 'neutro';
export type Unidade = '%' | 'R$' | 'h' | 'dias' | 'n';
export type Kpi = { id: string; nome: string; unidade: Unidade; sentido: Sentido; meta: number | null; formula: string; calc: (l: Lancamento) => number | null };

export const KPIS: Kpi[] = [
  { id: 'turnover', nome: 'Turnover (rotatividade)', unidade: '%', sentido: 'menor', meta: 3, formula: '(admissões + desligamentos) ÷ 2 ÷ quadro médio', calc: l => pct((l.admissoes + desligamentos(l)) / 2, quadroMedio(l)) },
  { id: 'desligamento', nome: 'Taxa de desligamento', unidade: '%', sentido: 'menor', meta: 2.5, formula: 'desligamentos ÷ quadro médio', calc: l => pct(desligamentos(l), quadroMedio(l)) },
  { id: 'voluntario', nome: 'Saídas a pedido', unidade: '%', sentido: 'menor', meta: 1.5, formula: 'desligamentos a pedido ÷ quadro médio', calc: l => pct(l.desligVoluntarios, quadroMedio(l)) },
  { id: 'absenteismo', nome: 'Absenteísmo', unidade: '%', sentido: 'menor', meta: 3, formula: 'horas de ausência ÷ horas previstas', calc: l => pct(l.horasAusencia, l.horasPrevistas) },
  { id: 'horasExtras', nome: 'Horas extras', unidade: '%', sentido: 'menor', meta: 5, formula: 'horas extras ÷ horas previstas', calc: l => pct(l.horasExtras, l.horasPrevistas) },
  { id: 'treinamento', nome: 'Treinamento por colaborador', unidade: 'h', sentido: 'maior', meta: 2, formula: 'horas de treinamento ÷ quadro médio', calc: l => div(l.horasTreinamento, quadroMedio(l)) },
  { id: 'tempoContratacao', nome: 'Tempo médio de contratação', unidade: 'dias', sentido: 'menor', meta: 30, formula: 'dias para fechar as vagas ÷ vagas fechadas', calc: l => div(l.diasContratacao, l.vagasFechadas) },
  { id: 'acidentes', nome: 'Acidentes de trabalho', unidade: 'n', sentido: 'menor', meta: 0, formula: 'ocorrências no mês', calc: l => l.acidentes },
  { id: 'folhaFaturamento', nome: 'Folha sobre faturamento', unidade: '%', sentido: 'menor', meta: 30, formula: 'folha ÷ faturamento', calc: l => pct(l.folha, l.faturamento) },
  { id: 'custoMedio', nome: 'Custo médio por colaborador', unidade: 'R$', sentido: 'neutro', meta: null, formula: 'folha ÷ quadro médio', calc: l => div(l.folha, quadroMedio(l)) },
  { id: 'faturamentoColab', nome: 'Faturamento por colaborador', unidade: 'R$', sentido: 'neutro', meta: null, formula: 'faturamento ÷ quadro médio', calc: l => (l.faturamento > 0 ? div(l.faturamento, quadroMedio(l)) : null) },
  { id: 'quadro', nome: 'Quadro de pessoal', unidade: 'n', sentido: 'neutro', meta: null, formula: 'colaboradores no fim do mês', calc: l => l.quadroFim },
];

export type Metas = Record<string, number>;
export const metaDe = (k: Kpi, metas: Metas): number | null => { const m = metas[k.id]; return k.sentido === 'neutro' ? null : typeof m === 'number' && Number.isFinite(m) ? m : k.meta; };

export type Situacao = 'ok' | 'warn' | 'bad';
/** Dentro da meta = ok; até 20% fora = atenção; além disso = fora da meta. */
export function situacao(k: Kpi, valor: number | null, meta: number | null): Situacao | null {
  if (valor === null || meta === null || k.sentido === 'neutro') return null;
  if (k.sentido === 'menor') return valor <= meta ? 'ok' : valor <= meta * 1.2 ? 'warn' : 'bad';
  return valor >= meta ? 'ok' : valor >= meta * 0.8 ? 'warn' : 'bad';
}
export const ROTULO: Record<Situacao, string> = { ok: 'Dentro da meta', warn: 'Atenção', bad: 'Fora da meta' };

const num = (v: number, d: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
export function formatar(u: Unidade, v: number | null): string {
  if (v === null) return '—';
  if (u === '%') return `${num(v, 1)}%`;
  if (u === 'R$') return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  if (u === 'h') return `${num(v, 1)} h`;
  if (u === 'dias') return `${num(v, 0)} dias`;
  return num(v, 0);
}
export const textoMeta = (k: Kpi, meta: number | null) => (meta === null ? '—' : `${k.sentido === 'menor' ? 'até' : 'mínimo'} ${formatar(k.unidade, meta)}`);

/** Turnover acumulado: soma do turnover de cada mês informado (ex.: últimos 12 meses). */
export function turnoverAcumulado(ls: Lancamento[]): number | null {
  const vs = ls.map(l => KPIS[0]!.calc(l)).filter((v): v is number => v !== null);
  return vs.length ? vs.reduce((s, v) => s + v, 0) : null;
}

export type Resultado = { kpi: Kpi; valor: number | null; meta: number | null; anterior: number | null; situacao: Situacao | null };
export function resultados(atual: Lancamento, anterior: Lancamento | undefined, metas: Metas): Resultado[] {
  return KPIS.map(kpi => { const valor = kpi.calc(atual), meta = metaDe(kpi, metas); return { kpi, valor, meta, anterior: anterior ? kpi.calc(anterior) : null, situacao: situacao(kpi, valor, meta) }; });
}
/** Leitura em linguagem simples do que está fora da meta e do que mudou. */
export function leitura(rs: Resultado[]): { tom: Situacao; texto: string }[] {
  const out: { tom: Situacao; texto: string }[] = [];
  for (const r of rs) {
    if (r.situacao === 'ok' || r.situacao === null) continue;
    const piora = r.anterior !== null && r.valor !== null && (r.kpi.sentido === 'menor' ? r.valor > r.anterior : r.valor < r.anterior);
    out.push({ tom: r.situacao, texto: `${r.kpi.nome}: ${formatar(r.kpi.unidade, r.valor)} (meta ${textoMeta(r.kpi, r.meta)})${piora ? `, piorou em relação ao mês anterior (${formatar(r.kpi.unidade, r.anterior)})` : ''}.` });
  }
  out.sort((a, b) => (a.tom === b.tom ? 0 : a.tom === 'bad' ? -1 : 1));
  if (!out.length && rs.some(r => r.situacao === 'ok')) out.push({ tom: 'ok', texto: 'Todos os indicadores com meta estão dentro do esperado neste mês.' });
  return out;
}
/** Conferência do lançamento: avisos que não impedem salvar. */
export function avisos(l: Lancamento): string[] {
  const a: string[] = []; const esperado = l.quadroInicio + l.admissoes - desligamentos(l);
  if (l.quadroInicio + l.quadroFim > 0 && esperado !== l.quadroFim) a.push(`Início + admissões − desligamentos dá ${esperado}, mas o fim do mês está com ${l.quadroFim}.`);
  if (l.horasAusencia > l.horasPrevistas) a.push('As horas de ausência estão maiores que as horas previstas.');
  if (l.vagasFechadas === 0 && l.diasContratacao > 0) a.push('Há dias de contratação lançados sem nenhuma vaga fechada.');
  return a;
}

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
export const mesLabel = (m: string) => `${MESES[Number(m.slice(5, 7)) - 1] ?? '?'}/${m.slice(0, 4)}`;
export function somaMes(m: string, n: number): string {
  const t = Number(m.slice(0, 4)) * 12 + Number(m.slice(5, 7)) - 1 + n;
  return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, '0')}`;
}

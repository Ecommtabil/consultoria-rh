/** Planilha de indicadores: uma linha por mês, uma coluna por número lançado. Leitura pura (lerLinhas) + arquivo Excel. */
import * as XLSX from 'xlsx';
import { CAMPOS, type CampoId, type Lancamento } from './kpis';

export const COLUNA_MES = 'Mês';
export const CABECALHO = [COLUNA_MES, ...CAMPOS.map(c => c.label)];
export type MesImportado = { mes: string; dados: Partial<Lancamento> };
export type Leitura = { meses: MesImportado[]; erros: string[]; colunas: CampoId[] };

const chave = (v: unknown) => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const NOMES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const iso = (ano: number, mes: number) => (mes >= 1 && mes <= 12 && ano >= 1990 && ano <= 2100 ? `${ano}-${String(mes).padStart(2, '0')}` : null);

/** Aceita 2026-10, 10/2026, 01/10/2026, out/2026, outubro de 2026 e datas do Excel. */
export function lerMes(v: unknown): string | null {
  if (v instanceof Date) return iso(v.getUTCFullYear(), v.getUTCMonth() + 1);
  if (typeof v === 'number') { if (v < 20000 || v > 80000) return null; const d = new Date(Math.round((v - 25569) * 86400000)); return iso(d.getUTCFullYear(), d.getUTCMonth() + 1); }
  const s = String(v ?? '').trim().toLowerCase(); let m: RegExpMatchArray | null;
  if ((m = s.match(/^(\d{4})-(\d{1,2})(?:-\d{1,2})?$/))) return iso(Number(m[1]), Number(m[2]));
  if ((m = s.match(/^(\d{1,2})\/(\d{4})$/))) return iso(Number(m[2]), Number(m[1]));
  if ((m = s.match(/^\d{1,2}\/(\d{1,2})\/(\d{4})$/))) return iso(Number(m[2]), Number(m[1]));
  if ((m = chave(s).match(/^([a-z]{3})[a-z]*?(?:de)?(\d{4}|\d{2})$/))) { const i = NOMES.indexOf(m[1]!); const a = Number(m[2]); return i < 0 ? null : iso(a < 100 ? 2000 + a : a, i + 1); }
  return null;
}
/** Aceita 1234.5, "1.234,50" e "R$ 1.234,50"; vazio vale 0; texto ou negativo é inválido. */
export function lerNumero(v: unknown): number | null {
  if (typeof v === 'number') return Number.isFinite(v) && v >= 0 ? v : null;
  let s = String(v ?? '').replace(/r\$|\s/gi, ''); if (!s) return 0;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  const n = Number(s); return Number.isFinite(n) && n >= 0 ? n : null;
}

export function lerLinhas(linhas: unknown[][]): Leitura {
  const erros: string[] = [];
  const ih = linhas.findIndex(l => l.some(c => chave(c) === 'mes'));
  if (ih < 0) return { meses: [], colunas: [], erros: ['Não encontrei a coluna "Mês". Use o modelo de planilha.'] };
  const cab = linhas[ih]!.map(chave); const iMes = cab.indexOf('mes');
  const cols = CAMPOS.map(c => ({ c, i: cab.findIndex(h => h === chave(c.label) || h === chave(c.id)) })).filter(x => x.i >= 0);
  if (!cols.length) return { meses: [], colunas: [], erros: ['Nenhuma coluna de números foi reconhecida. Use os títulos do modelo de planilha.'] };
  const porMes = new Map<string, Partial<Lancamento>>();
  linhas.slice(ih + 1).forEach((l, n) => {
    const num = ih + n + 2; if (!l.some(c => String(c ?? '').trim() !== '')) return;
    const mes = lerMes(l[iMes]); if (!mes) { erros.push(`Linha ${num}: mês "${String(l[iMes] ?? '')}" não reconhecido (use 10/2026).`); return; }
    const dados: Partial<Lancamento> = {}; let ok = true;
    for (const { c, i } of cols) { const v = lerNumero(l[i]); if (v === null) { erros.push(`Linha ${num}: "${c.label}" com valor inválido (${String(l[i])}).`); ok = false; } else dados[c.id] = v; }
    if (!ok) return;
    if (porMes.has(mes)) erros.push(`Linha ${num}: o mês ${mes.slice(5)}/${mes.slice(0, 4)} aparece mais de uma vez; vale a última linha.`);
    porMes.set(mes, dados);
  });
  return { meses: [...porMes].map(([mes, dados]) => ({ mes, dados })).sort((a, b) => a.mes.localeCompare(b.mes)), erros, colunas: cols.map(x => x.c.id) };
}

const mesBr = (m: string) => `${m.slice(5, 7)}/${m.slice(0, 4)}`;
function gravar(linhas: (string | number)[][], arquivo: string) {
  const book = XLSX.utils.book_new(); const sheet = XLSX.utils.aoa_to_sheet([CABECALHO, ...linhas]);
  sheet['!cols'] = CABECALHO.map(h => ({ wch: Math.max(12, h.length + 2) })); XLSX.utils.book_append_sheet(book, sheet, 'Indicadores');
  XLSX.utils.book_append_sheet(book, XLSX.utils.aoa_to_sheet([['Como preencher'], ['Uma linha por mês. Na coluna Mês use o formato 10/2026.'], ['Deixe em branco o que não tiver; em branco vale zero.'], ['Meses que já existem no sistema são substituídos pelos da planilha.'], [], ['Coluna', 'O que informar'], ...CAMPOS.map(c => [c.label, c.dica || c.grupo])]), 'Instruções');
  XLSX.writeFile(book, arquivo);
}
export const baixarModeloIndicadores = () => gravar([], 'Modelo_Indicadores_RH.xlsx');
export const exportarIndicadores = (nome: string, meses: { mes: string; dados: Lancamento }[]) => gravar(meses.map(m => [mesBr(m.mes), ...CAMPOS.map(c => m.dados[c.id])]), `Indicadores_RH_${nome.replace(/\W+/g, '_')}.xlsx`);
export async function lerPlanilhaIndicadores(file: File): Promise<Leitura> {
  if (!/\.(xlsx|xls|csv)$/i.test(file.name)) throw new Error('Envie um arquivo Excel (.xlsx).');
  const book = XLSX.read(await file.arrayBuffer(), { type: 'array', cellDates: false });
  const nome = book.SheetNames.find(n => chave(n) === 'indicadores') ?? book.SheetNames[0]; const sheet = nome ? book.Sheets[nome] : undefined;
  if (!sheet) throw new Error('A planilha está vazia.');
  return lerLinhas(XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: '' }));
}

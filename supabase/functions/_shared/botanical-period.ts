export const MONTHS = Object.freeze(
  [
    'Gennaio',
    'Febbraio',
    'Marzo',
    'Aprile',
    'Maggio',
    'Giugno',
    'Luglio',
    'Agosto',
    'Settembre',
    'Ottobre',
    'Novembre',
    'Dicembre',
  ] as const,
);

type PeriodState = 'months' | 'missing' | 'not_applicable' | 'text';
export function readBotanicalPeriod(raw: string): { state: PeriodState; months: number[] } {
  const value = raw.trim().toLowerCase();
  if (!value || /^[-–—]$/.test(value)) return { state: 'missing', months: [] };
  if (value === 'non applicabile') return { state: 'not_applicable', months: [] };
  const unknown = { state: 'text' as const, months: [] };
  let parts: unknown = value.split(/[,\n]/).filter((token) => token.trim());
  if (value.startsWith('[')) {
    try {
      parts = JSON.parse(value);
    } catch {
      return unknown;
    }
  }
  if (!Array.isArray(parts)) return unknown;
  if (!parts.length) return { state: 'missing', months: [] };
  const index = (s: string) =>
    MONTHS.findIndex((m) => [m.toLowerCase(), m.slice(0, 3).toLowerCase()].includes(s.trim()));
  const months = new Set<number>();
  for (const part of parts) {
    if (typeof part !== 'string') return unknown;
    const ends = part.split(/[-–—]/);
    const start = index(ends[0]);
    const end = ends.length === 2 ? index(ends[1]) : start;
    if (ends.length > 2 || start < 0 || end < start) return unknown;
    for (let m = start; m <= end; m++) months.add(m);
  }
  return { state: 'months', months: [...months].sort((a, b) => a - b) };
}

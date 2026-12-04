export interface CostRow {
  request_id: string;
  reserved_at: string;
  operator: string;
  model: string;
  operation: string;
  botanical: boolean;
  sent: boolean;
  input_tokens: number | null;
  output_tokens: number | null;
  estimate_eur: number | null;
}
export interface CostTotal {
  calls: number;
  unknown: number;
  known_eur: number;
}
export interface CostReport {
  rows: CostRow[];
  month: CostTotal & { reservations: number };
  day: CostTotal;
  suspended: boolean;
  version: number;
}
export function costNotice({ known_eur, unknown }: CostTotal) {
  const threshold = known_eur >= 50
    ? 'Soglia di 50 € raggiunta o superata. Monitoraggio attivo.'
    : known_eur >= 40
    ? 'Soglia di attenzione di 40 € raggiunta.'
    : '';
  return [threshold, unknown ? 'Stima parziale: alcune chiamate hanno costo sconosciuto.' : ''].filter(
    Boolean,
  ).join(' ');
}
export function costCsv(rows: CostRow[]) {
  const cell = (value: unknown) => {
    const text = String(value ?? '');
    const safe = /^[\s]*[=+@-]/.test(text) ? "'" + text : text;
    return '"' + safe.replace(/"/g, '""') + '"';
  };
  return [
    [
      'Operatore',
      'Data UTC',
      'Modello',
      'Operazione',
      'Chiamate',
      'Token input',
      'Token output',
      'Stima EUR',
      'Costo effettivo EUR',
      'ID richiesta',
    ],
    ...rows.map(
      (r) => [
        r.operator,
        r.reserved_at,
        r.model,
        (r.botanical ? 'Botanica ' : 'Catalogo ') + r.operation,
        Number(r.sent),
        r.input_tokens,
        r.output_tokens,
        r.estimate_eur,
        null,
        r.request_id,
      ],
    ),
  ]
    .map((row) => row.map(cell).join(';')).join('\r\n');
}

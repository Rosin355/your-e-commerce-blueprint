export const marcoHeadings = [
  'Descrizione breve',
  'Descrizione lunga e dettagliata',
  'Irrigazione',
  'Coltivazione',
  'Cura e manutenzione',
  'Malattie e parassiti',
  'Famiglia',
  'Origine e habitat',
  'Misure massime',
  'Temperature',
  'Fioritura',
  'Dettagli del fiore',
  'Frutto (se presente)',
  'Tipologia foglia',
  'Periodo di potatura',
  'Tossicità',
  'Curiosità',
  'Benefici',
  'Attira insetti',
  'Domande frequenti (Q&A)',
] as const;
export type MarcoHeading = typeof marcoHeadings[number];
export const seoFields = {
  seo_title: { key: 'title', label: 'Titolo SEO', max: 60 },
  seo_description: { key: 'description', label: 'Descrizione SEO', max: 160 },
  seo_keywords: { key: 'keyword', label: 'Keyword SEO', max: 255 },
  seo_slug: { key: 'slug', label: 'Slug SEO suggerito', max: 255 },
} as const;
export type SeoField = keyof typeof seoFields;
export type MarcoField = MarcoHeading | SeoField;
export const seoKeys = Object.keys(seoFields) as SeoField[];
export const allMarcoFields: MarcoField[] = [...marcoHeadings, ...seoKeys];
export const isSeoField = (field: MarcoField): field is SeoField => seoKeys.some(key => key === field);
export const validSlug = (value: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
export const speciesName = (doc: { name: string; botanicalName?: string }) =>
  doc.botanicalName ?? doc.name.replace(/\s+[—–-]\s+Collaudo AI C\s*$/iu, '');
export const paraphraseReason = 'Confrontare la riformulazione con le fonti citate.';
export type MarcoEditorialStatus = 'SUPPORTED' | 'REVIEW_REQUIRED' | 'MISSING';
export type IssueKind = 'FORMAT' | 'INSUFFICIENT' | 'PARAPHRASE' | 'FIELD' | 'SAFETY';
export interface MarcoAssessment {
  status: MarcoEditorialStatus;
  issues: { claim: string; reason: string; kind?: IssueKind }[];
}
export type MarcoTexts = Partial<Record<MarcoHeading, string>>;
export const marcoVersion = 'online-garden-marco@1';
export const isMarcoHeading = (value: unknown): value is MarcoHeading =>
  typeof value === 'string' && marcoHeadings.some((heading) => heading === value);

export function marcoSchema(target?: MarcoHeading, includeSeo = false) {
  const keys = target ? [target] : includeSeo ? allMarcoFields : marcoHeadings;
  const section = {
    type: 'object',
    properties: { text: { type: 'string' }, atoms: { type: 'array', items: { type: 'integer' } } },
    required: ['text', 'atoms'],
    additionalProperties: false,
  };
  return {
    type: 'object',
    properties: {
      suggested_value: {
        type: 'object',
        properties: Object.fromEntries(keys.map((key) => [key, section])),
        required: keys,
        additionalProperties: false,
      },
    },
    required: ['suggested_value'],
    additionalProperties: false,
  };
}

export const stateLabels = {
  incomplete: 'Da completare',
  ai: 'Bozza AI',
  review: 'Da revisionare',
  reviewed: 'Revisionata',
  ready: 'Pronta per sincronizzazione',
} as const;
export type MarcoState = keyof typeof stateLabels;
export interface MarcoDocument {
  name: string;
  botanicalName?: string;
  notes: string;
  texts: MarcoTexts;
  generated: Partial<Record<MarcoField, string>>;
  warnings: Partial<Record<MarcoField, string>>;
  evidence?: Partial<Record<MarcoField, string[]>>;
  citations?: Partial<Record<MarcoField, number[]>>;
  sourceWarnings: string[];
  sourceWarningResolutions?: { warning: string; reason: string }[];
  seo: { keyword: string; title: string; description: string; slug?: string };
  promptVersion: string | null;
}
export function emptyMarcoDocument(name = '', notes = ''): MarcoDocument {
  return {
    name,
    notes,
    texts: {},
    generated: {},
    warnings: {},
    sourceWarnings: [],
    seo: { keyword: '', title: '', description: '' },
    promptVersion: null,
  };
}
export function suggestMarcoSeo(name: string, texts: MarcoTexts) {
  const first = texts[marcoHeadings[0]] || texts[marcoHeadings[1]] || '';
  const sentences = first.split(/(?<=[.!?])\s+/);
  let description = '';
  for (const sentence of sentences) {
    const next = [description, sentence].filter(Boolean).join(' ');
    if (next.length > 160) {
      if (description) break;
      continue;
    }
    description = next;
  }
  const phrase = sentences.find((s) => s.includes(name) && s.length <= 60)?.replace(/[.!?]$/, '');
  return {
    keyword: name.trim().toLocaleLowerCase('it'),
    title: phrase || (name.length <= 60 ? name : ''),
    description,
  };
}
function bounded(value: unknown, max: number): value is string {
  return typeof value === 'string' && value.length <= max && !/[<>\u0000]|https?:\/\/|\S+@\S+/iu.test(value);
}
function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}
export function validResolutionReason(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= 500 && !/[<>\u0000]/u.test(value);
}
function validResolutions(value: unknown, warnings: string[]) {
  if (value === undefined) return true;
  if (!Array.isArray(value) || value.length > warnings.length) return false;
  const seen = new Set<string>();
  for (const entry of value) {
    if (!record(entry) || Object.keys(entry).length !== 2 || typeof entry.warning !== 'string' ||
      !warnings.includes(entry.warning) || seen.has(entry.warning) || !validResolutionReason(entry.reason)) return false;
    seen.add(entry.warning);
  }
  return true;
}
export function isMarcoDocument(d: unknown): d is MarcoDocument {
  if (
    !record(d) || !bounded(d.name, 255) || !d.name.trim() || !bounded(d.notes, 12000) ||
    (d.botanicalName !== undefined && (!bounded(d.botanicalName, 255) || !d.botanicalName.trim())) ||
    !record(d.seo) || !bounded(d.seo.title, 60) || !bounded(d.seo.description, 160) ||
    (d.seo.slug !== undefined && (!bounded(d.seo.slug, 255) || (d.seo.slug !== '' && !validSlug(d.seo.slug)))) ||
    !bounded(d.seo.keyword, 255) || !Array.isArray(d.sourceWarnings) || d.sourceWarnings.length > 32 ||
    !d.sourceWarnings.every((w) => bounded(w, 300)) || !validResolutions(d.sourceWarningResolutions, d.sourceWarnings) ||
    (d.promptVersion !== null && d.promptVersion !== marcoVersion)
  ) return false;
  return Object.keys(d).every((k) =>
    [
      'name',
      'botanicalName',
      'notes',
      'texts',
      'generated',
      'warnings',
      'sourceWarnings',
      'sourceWarningResolutions',
      'seo',
      'promptVersion',
      'citations',
      'evidence',
    ].includes(k)
  ) &&
    (d.evidence === undefined ||
      (record(d.evidence) &&
        Object.entries(d.evidence).every(([h, v]) =>
          allMarcoFields.includes(h as MarcoField) && Array.isArray(v) && v.length <= 500 && v.every((t) => bounded(t, 500))
        ))) &&
    (d.citations === undefined ||
      (record(d.citations) &&
        Object.entries(d.citations).every(([h, v]) =>
          allMarcoFields.includes(h as MarcoField) && Array.isArray(v) && v.length <= 500 &&
          v.every((i) => Number.isSafeInteger(i) && i >= 0)
        ))) &&
    Object.keys(d.seo).every((k) => ['keyword', 'title', 'description', 'slug'].includes(k)) &&
    record(d.texts) && Object.keys(d.texts).every(isMarcoHeading) &&
    [d.texts, d.generated, d.warnings].every((map) =>
      record(map) && Object.entries(map).every(([h, t]) => allMarcoFields.includes(h as MarcoField) && bounded(t, 8000))
    ) &&
    JSON.stringify(d).length <= 320000;
}

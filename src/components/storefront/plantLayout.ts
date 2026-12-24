import { hasSpecValue } from '../../lib/plantSpecification';
import type { ProductAttribute } from './pdpMetafields';

export type Spec = ProductAttribute & { swatches?: string[] };
export const fieldName = (s: string) => s.trim().toLowerCase().replace(/\s+/g,' ').replace(/:$/, '');
const order = ['utilizzo', 'difficoltà di coltivazione', 'famiglia', 'misure massime', 'temperature', 'colore fiore', 'colore foglia'];
const careNames = ['irrigazione', 'coltivazione', 'cura e manutenzione', 'malattie e parassiti',
  'periodo di potatura', 'tossicità', 'origine e habitat', 'origini e habitat', 'attira insetti'];
function part(name: string) {
  if (name === 'tipologia foglia' || name === 'tipologia della foglia') return 'leaf';
  if (name === 'dettagli del fiore' || name === 'dettagli fiore') return 'flower';
  if (['frutto (se presente)', 'frutto', 'dettagli del frutto', 'dettagli frutto'].includes(name)) return 'fruit';
  if (name === 'fioritura') return 'bloom';
  if (careNames.includes(name)) return 'care';
}

// Receives only the already sanitized projection. Keep every unknown, mixed
// or rich-text chapter in place. Never parse flattened plain text as markup.
export function plantLayout(html: string, attributes: Spec[], difficulty: string | null) {
  const root = document.createElement('div');
  root.innerHTML = html;
  const details = { leaf: [] as string[], flower: [] as string[], bloom: [] as string[], fruit: [] as string[] };
  const care: ProductAttribute[] = [];
  const specs: Spec[] = [];
  function detail(key: string, value: string) {
    const kind = part(fieldName(key));
    if (!kind || kind === 'care') return false;
    if (kind === 'fruit') {
      // Only remove a repeated display label, never infer fields from prose.
      const raw = value.trim();
      const body = raw.replace(/^dettagli del frutto\s*:\s*/iu, '');
      value = body === raw ? raw : body.replace(/^\p{Ll}/u, letter => letter.toLocaleUpperCase('it'));
      if (!hasSpecValue(value) || details.fruit.some(s => s.replace(/\s+/g,' ') === value.replace(/\s+/g,' '))) return true;
    }
    if (!details[kind].includes(value)) details[kind].push(value);
    return true;
  }
  for (const attr of attributes) {
    if (hasSpecValue(attr.value) && !detail(attr.key, attr.value)) specs.push(attr);
  }
  for (const title of root.querySelectorAll(':scope > h3')) {
    const key = title.textContent?.trim() ?? '';
    const kind = part(fieldName(key));
    if (!kind || !title.firstElementChild?.matches('strong,b') || title.childNodes.length !== 1 ||
        title.firstElementChild.childElementCount) continue;
    const paragraphs: Element[] = [];
    let next = title.nextSibling;
    while (next && !(next instanceof Element && next.matches('h1,h2,h3,h4,h5,h6'))) {
      if (next instanceof Element && next.matches('p') && !next.childElementCount) paragraphs.push(next);
      else if (next instanceof Element || next.textContent?.trim()) { paragraphs.length = 0; break; }
      next = next.nextSibling;
    }
    const value = paragraphs.map(p => p.textContent).join('\n').trim();
    if (!value && !(kind === 'fruit' && paragraphs.length)) continue;
    if (kind === 'care') care.push({key, value});
    else detail(key, value);
    title.remove();
    paragraphs.forEach(p => p.remove());
  }
  const rank = (s: Spec) => {
    const i = order.indexOf(fieldName(s.key));
    return i < 0 ? order.length : i;
  };
  if (hasSpecValue(difficulty) && !specs.some(s => rank(s) === 1 && s.value === difficulty)) {
    specs.unshift({ key: 'Difficoltà di coltivazione', value: difficulty });
  }
  specs.sort((a,b) => rank(a) - rank(b));
  care.sort((a,b) => careNames.indexOf(fieldName(a.key)) - careNames.indexOf(fieldName(b.key)));
  const lead = root.firstElementChild;
  let more = '';
  if (lead?.matches('p') && lead.nextElementSibling && lead.textContent?.trim() &&
      [...root.childNodes].find(n => n instanceof Element || n.textContent?.trim()) === lead) {
    const rest = document.createElement('div');
    while (lead.nextSibling) rest.append(lead.nextSibling);
    more = rest.innerHTML;
  }
  return { intro: root.innerHTML.trim(), more, specs, details, care };
}

// Do not split decimals or stop mid-sentence. Keep the whole text if there is
// no suitable punctuation. Whitespace fixes are limited to display labels.
export function detailParts(value: string) {
  const clean = value.replace(/([.!?])(?=(?:Consistenza|Colore stagionale|Forma e dimensioni|Comportamento|Massima estiva):)/gu, '$1 ');
  const stop = clean.length < 190 ? -1 : clean.slice(60,185).search(/[.!?](?=\s)/u);
  const end = stop + 61;
  if (stop < 0 || clean.length - end < 40) return [clean, ''] as const;
  return [clean.slice(0,end), clean.slice(end)] as const;
}

// Prefer a whole first paragraph. For a single long paragraph keep sentence
// boundaries, and show it in full if we cannot split it safely.
export function fruitParts(value: string) {
  const end = value.search(/\r?\n/u);
  if (value.length < 190) return [value, ''] as const;
  if (end > 0) return [value.slice(0, end), value.slice(end).trimStart()] as const;
  const stop = value.slice(80, 280).search(/[.!?](?=\s)/u);
  const cut = stop + 81;
  if (stop < 0 || value.length - cut < 40) return [value, ''] as const;
  return [value.slice(0, cut), value.slice(cut).trimStart()] as const;
}

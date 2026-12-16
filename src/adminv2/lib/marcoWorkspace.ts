import type { AdminField } from './adminApi';
import type { MarcoDocument, MarcoField } from '../../../supabase/functions/_shared/marco-sheet';
import { isSeoField, seoFields, validSlug } from '../../../supabase/functions/_shared/marco-sheet';
import { parseFaqValue } from './fieldValueCodecs';
import { attributeRows } from '../../../supabase/functions/_shared/marco-pdp-fields';
import type { FieldProposal } from '../components/MarcoFieldReview';

export interface EditorialGroup {
  title: string;
  fields: MarcoField[];
  catalog: string[];
}

export const editorialGroups: EditorialGroup[] = [
  { title: 'Descrizione breve', fields: ['Descrizione breve'], catalog: ['short_description'] },
  { title: 'Descrizione estesa', fields: ['Descrizione lunga e dettagliata'], catalog: ['description'] },
  {
    title: 'Caratteristiche principali',
    fields: ['Benefici', 'Curiosità'],
    catalog: ['key_features', 'special_bullets', 'key_benefits', 'curiosita', 'conosci_meglio_la_tua_pianta'],
  },
  {
    title: 'Specifiche botaniche',
    fields: [
      'Famiglia',
      'Tipologia foglia',
      'Dettagli del fiore',
      'Misure massime',
      'Temperature',
      'Frutto (se presente)',
      'Attira insetti',
      'Tossicità',
    ],
    catalog: [
      'attributi_prodotto',
      'nome_botanico',
      'nome_comune',
      'famiglia',
      'genere',
      'specie',
      'cultivar',
      'portamento',
      'esposizione',
      'rusticita',
    ],
  },
  {
    title: 'Cura e manutenzione',
    fields: ['Coltivazione', 'Irrigazione', 'Cura e manutenzione', 'Malattie e parassiti'],
    catalog: [
      'care_info',
      'come_prendersene_cura',
      'difficolta_di_coltivazione',
      'terreno',
      'irrigazione',
      'concimazione',
    ],
  },
  {
    title: 'Calendario stagionale',
    fields: ['Fioritura', 'Periodo di potatura'],
    catalog: [
      'periodo_di_fioritura',
      'periodo_ottimale_di_potatura',
      'periodo_di_messa_a_dimora',
      'periodo_di_raccolta',
    ],
  },
  { title: 'Origini e habitat', fields: ['Origine e habitat'], catalog: ['origini_e_habitat'] },
  { title: 'Domande frequenti', fields: ['Domande frequenti (Q&A)'], catalog: ['faq'] },
  {
    title: 'SEO',
    fields: ['seo_title', 'seo_description', 'seo_keywords', 'seo_slug'],
    catalog: ['seo_title', 'seo_description'],
  },
];

export function draftValue(doc: MarcoDocument, key: MarcoField) {
  return (isSeoField(key) ? doc.seo[seoFields[key].key] : doc.texts[key]) ?? '';
}
export function editDraft(doc: MarcoDocument, key: MarcoField, text: string): MarcoDocument {
  return isSeoField(key)
    ? { ...doc, seo: { ...doc.seo, [seoFields[key].key]: text } }
    : { ...doc, texts: { ...doc.texts, [key]: text } };
}
export function acceptFields(
  doc: MarcoDocument,
  pairs: [MarcoField, FieldProposal][],
  warnings: string[],
  promptVersion: string,
) {
  const next = pairs.reduce((copy, [key, proposal]) => ({
    ...editDraft(copy, key, proposal.edited),
    generated: { ...copy.generated, [key]: proposal.original },
    warnings: { ...copy.warnings, [key]: proposal.warnings },
    citations: { ...copy.citations, [key]: proposal.atoms },
    evidence: { ...copy.evidence, [key]: proposal.sources },
  }), doc);
  return { ...next, sourceWarnings: [...new Set([...doc.sourceWarnings, ...warnings])], promptVersion };
}
export function canBatch(key: MarcoField, p: FieldProposal) {
  if (
    key === 'Tossicità' || p.assessment.status !== 'SUPPORTED' || p.assessment.issues.length ||
    p.warnings || !p.original.trim() || p.original !== p.edited || !p.sources.length ||
    !p.sources.every((s) => s.trim()) || p.sources.length !== p.atoms.length
  ) return false;
  if (key === 'seo_slug' && !validSlug(p.edited)) return false;
  if (key === 'seo_keywords') {
    const words = p.edited.toLowerCase().split(',').map((s) => s.trim());
    if (words.length > 5 || words.includes('') || new Set(words).size !== words.length) return false;
  }
  return p.edited.length <= (isSeoField(key) ? seoFields[key].max : 8000);
}

function structuredText(key: string, value: unknown): string {
  if (key === 'attributi_prodotto') {
    return attributeRows(value)?.map((r) => r.key + ': ' + r.value).join('\n') ?? '';
  }
  if (key === 'faq') {
    const parsed = parseFaqValue(value);
    return parsed.kind === 'supported' ? parsed.items.map((p) => p.question + ' ' + p.answer).join('\n') : '';
  }
  if (Array.isArray(value)) return value.every((v) => typeof v === 'string') ? value.join('\n') : '';
  return typeof value === 'string' ? value : '';
}

// Restrict source candidates to this product's authorised editorial fields.
// No automatic inclusion in the confirmed facts sent to the model.
export function catalogEvidence(
  fields: AdminField[],
  keys: string[],
  verified: boolean,
  plain: (s: string) => string,
) {
  const permitted = new Set(editorialGroups.flatMap((g) => g.catalog));
  return fields.flatMap((f) => {
    if (
      !permitted.has(f.key) || !keys.includes(f.key) || !f.capabilities.canUpdate || f.locked ||
      f.key.startsWith('seo_') || f.origin === 'ai' && f.reviewStatus !== 'approved'
    ) return [];
    const local = f.capabilities.currentValueExists;
    const value = local ? f.value : verified ? f.shopifyLiveValue : null;
    const text = plain(structuredText(f.key, value)).trim();
    const live = plain(structuredText(f.key, f.shopifyLiveValue)).trim();
    const recommended = ['short_description', 'description'].includes(f.key) && verified &&
      f.origin !== 'ai' && f.reviewStatus === 'approved' && !f.publishBlocked && !f.capabilities.isLocked &&
      f.syncState === 'SYNCED' && text === live;
    const origin = f.origin === 'ai' ? 'Catalogo Admin · AI da verificare' : local ? 'Catalogo Admin' : 'Shopify';
    return text ? [{ key: f.key, label: f.label, text, origin, recommended }] : [];
  });
}

// A commercial title is never an identification. Only suggest unambiguous forms.
export function titleSuggestion(title: string) {
  // Limit unquoted names to known pairs. Unknown combinations require manual entry.
  const aliases: Record<string,string> = {
    'hydrangea paniculata':'ortensia', 'hibiscus syriacus':'ibisco',
    'yucca gloriosa':'yucca', 'chamaedorea elegans':'palma',
  };
  const match = title.trim().match(/^([a-z]+ [a-z]+)(?:\s+(['‘’][\p{L} -]+['’]|Mega Mindy))?(?:\s+[-–—]\s+([a-z]+))?$/iu);
  if (!match) return '';
  const [, binomial, cultivar, common] = match;
  const pair = binomial.toLowerCase();
  if (!aliases[pair] || (common && common.toLowerCase() !== aliases[pair])) return '';
  const variety = cultivar?.replace(/['‘’]/g,'').trim();
  if (cultivar && (!variety || commercialName(variety) ||
    (!/^['‘’]/.test(cultivar) && pair !== 'hydrangea paniculata'))) return '';
  return pair[0].toUpperCase()+pair.slice(1)+(variety ? " '"+variety+"'" : '');
}

export function commercialName(name: string) {
  return /[0-9Ø⌀€%]|(?:^|\s)(?:SKU|OG_|vaso|diametro|altezza|confezione|offerta|sconto|promo\w*|vendita|cm|mm|litri|mix)\b|\s[-–—]\s|[/|+]/iu.test(name);
}

const normalized = (s: string) => s.trim().replace(/^\[[^\]]+ · [^\]]+\]\s*/, '')
  .replace(/\s+/g,' ').toLocaleLowerCase('it');

// The stored source labels let us detect stale imports across sessions without
// a new database field. A manual note is never interpreted as an imported row.
export function recordedSourcesCurrent(notes: string, sources: {origin:string; label:string; text:string}[]) {
  const lines = notes.split('\n');
  const imports = lines.filter(s=>/^\[(Catalogo Admin|Shopify|Archivio) · /.test(s));
  if (!imports.length) return true;
  const rows = new Set(lines.map(normalized));
  return imports.every(line => sources.some(s=>{
    const prefix = '['+s.origin+' · '+s.label+'] ';
    if (!line.startsWith(prefix)) return false;
    const values = s.text.split('\n').map(normalized).filter(Boolean);
    return values.includes(normalized(line)) && values.every(value=>rows.has(value));
  }));
}

export function sourceNotes(notes: string, inputs: { label: string; text: string; origin: string }[]) {
  const seen = new Set(notes.split('\n').map(normalized));
  const rows = [];
  for (const input of inputs) {
    for (const line of input.text.split(/\n+/)) {
      const key = normalized(line);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      const prefix = input.label ? '[' + input.origin + ' · ' + input.label + '] ' : '';
      rows.push(prefix + line.trim());
    }
  }
  return rows.length ? notes + (notes && !notes.endsWith('\n') ? '\n' : '') + rows.join('\n') : notes;
}

// Preserve unmentioned rows and labels in compound destinations.
// Manual rich text stays visible in the before/after comparison.
export function combineDestination(key: string, current: unknown, proposed: unknown): unknown {
  if (key === 'description' && typeof current === 'string' && typeof proposed === 'string' && current.trim()) {
    // Replace only generated chapter blocks. Preserve the existing introduction for partial edits.
    const marker = /<p><strong>([^<]+)<\/strong><\/p>/g;
    const sections = (html: string) => {
      const matches = [...html.matchAll(marker)];
      return {
        intro: html.slice(0, matches[0]?.index ?? html.length),
        blocks: matches.map((m, i) => ({
          label: m[1],
          html: html.slice(m.index, matches[i + 1]?.index ?? html.length),
        })),
      };
    };
    const old = sections(current), next = sections(proposed);
    return (next.intro || old.intro) + old.blocks.filter((b) => !next.blocks.some((n) => n.label === b.label))
      .map((b) => b.html).join('') +
      next.blocks.map((b) => b.html).join('');
  }
  if (key === 'attributi_prodotto') {
    const previous = attributeRows(current), next = attributeRows(proposed);
    if (previous && next) {
      return [
        ...previous.filter((p) => !next.some((n) => n.key.trim().toLowerCase() === p.key.trim().toLowerCase())),
        ...next,
      ];
    }
  }
  if (key === 'faq' && Array.isArray(proposed)) {
    const previous = parseFaqValue(current);
    if (previous.kind !== 'supported') return proposed;
    return [
      ...previous.items.filter((p) =>
        !proposed.some((n) =>
          typeof p?.question === 'string' && n.question.trim().toLowerCase() === p.question.trim().toLowerCase()
        )
      ),
      ...proposed,
    ];
  }
  if (
    (key === 'key_features' || key === 'special_bullets' || key === 'key_benefits') &&
    Array.isArray(current) && current.every((s) => typeof s === 'string') && Array.isArray(proposed)
  ) {
    return [
      ...new Set([
        ...current.filter((s) => !proposed.some((n) => n.includes(':') && n.split(':')[0] === s.split(':')[0])),
        ...proposed,
      ]),
    ];
  }
  if (
    ['come_prendersene_cura', 'conosci_meglio_la_tua_pianta'].includes(key) && typeof current === 'string' &&
    typeof proposed === 'string'
  ) {
    const next = proposed.split('\n');
    return [
      ...new Set([
        ...current.split('\n').filter((s) =>
          s.trim() && !next.some((n) => n.includes(':') && n.split(':')[0] === s.split(':')[0])
        ),
        ...next,
      ]),
    ].join('\n');
  }
  return proposed;
}

// Read only structured commercial fields. Never infer a pot from a product name.
export function productFormat(options: unknown[], explicit: unknown, attributes: unknown) {
  const valid = (value: unknown): value is string =>
    typeof value === 'string' && !!value.trim() && !/^default title$/i.test(value.trim());
  const variants = [...new Set(options.filter(valid).map((v) => v.trim()))];
  if (variants.length) return variants.join(' · ');
  if (valid(explicit)) return explicit.trim();
  const pots = attributeRows(attributes)?.filter((row) =>
    /^(diametro (del )?vaso|vaso|formato|misura vaso)$/i.test(row.key.trim()) && valid(row.value)
  );
  if (pots?.length !== 1) return undefined;
  const pot = pots[0], text = pot.value.trim();
  const diameter = /^(?:vaso\s*(?:da\s*)?)?(?:[Øø]\s*)?(\d{1,3}(?:[.,]\d+)?\s*cm)(?:\s*[,.;]|$)/i.exec(text);
  return diameter && /vaso/i.test(pot.key + ' ' + text) ? 'Vaso ' + diameter[1] : text;
}

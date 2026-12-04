import { MARCO_PDP_FIELDS, type ProductAttribute } from '../../../supabase/functions/_shared/marco-pdp-fields';
import { DIFFICULTY_OPTIONS } from '../../../supabase/functions/_shared/admin-v2-field-policy';
import { MONTHS, readBotanicalPeriod } from '../../../supabase/functions/_shared/botanical-period';
import {
  type MarcoDocument,
  type MarcoHeading,
  marcoHeadings,
  speciesName,
} from '../../../supabase/functions/_shared/marco-sheet';
import type { ProductDraft } from '../../../supabase/functions/_shared/admin-operational-core';

const native = {
  description: 'description',
  short_description: 'shortDescription',
  seo_title: 'seoTitle',
  seo_description: 'seoDescription',
} as const;
const dedicated = new Set([
  'Descrizione breve',
  'Descrizione lunga e dettagliata',
  'Curiosità',
  'Benefici',
  'Domande frequenti (Q&A)',
]);
const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const paragraphs = (s: string) =>
  s.split(/\n+/).filter(Boolean).map((line) => '<p>' + escapeHtml(line) + '</p>').join('');
// A labelled line is usable only when the reviewed section gives one unambiguous value.
function labelledLine(text: string | undefined, label: string) {
  const values = (text ?? '').split(/\n/).flatMap((line) => {
    const colon = line.indexOf(':');
    return colon > 0 && line.slice(0, colon).trim().toLowerCase() === label
      ? [line.slice(colon + 1).trim()]
      : [];
  });
  return values.length === 1 ? values[0] : undefined;
}
export function marcoCatalogFields(doc: MarcoDocument) {
  const values: Record<string, string | string[] | ProductAttribute[] | { question: string; answer: string }[]> = {};
  const long = [paragraphs(doc.texts['Descrizione lunga e dettagliata'] || '')];
  for (const h of marcoHeadings) {
    const text = doc.texts[h]?.trim();
    if (text && !dedicated.has(h)) {
      long.push('<p><strong>' + escapeHtml(h) + '</strong></p>' + paragraphs(text));
    }
  }
  values.description = long.join('');
  values.short_description = doc.texts['Descrizione breve'] || '';
  values.nome_botanico = speciesName(doc);
  // Un originale AI privo di evidenza resta consultabile nella revisione privata.
  function reviewedText(heading: MarcoHeading) {
    const value = doc.texts[heading]?.trim();
    if (!value) return '';
    if (doc.generated[heading]?.trim() === value &&
        (!doc.citations?.[heading]?.length || !doc.evidence?.[heading]?.some(source => source.trim()))) return '';
    return value;
  }
  const attributes = (['Famiglia', 'Tipologia foglia', 'Dettagli del fiore', 'Misure massime', 'Temperature'] as const)
    .flatMap(key => {
      const value = reviewedText(key);
      return value ? [{key, value}] : [];
    });
  if (attributes.length) {
    values.attributi_prodotto = attributes;
    values.conosci_meglio_la_tua_pianta = attributes.map(row => row.key + ': ' + row.value).join('\n');
  }
  values.curiosita = reviewedText('Curiosità');
  values.origini_e_habitat = reviewedText('Origine e habitat');
  values.care_info = reviewedText('Cura e manutenzione');
  values.come_prendersene_cura = (['Coltivazione', 'Irrigazione', 'Cura e manutenzione'] as const)
    .flatMap(key => {
      const value = reviewedText(key);
      return value ? [key + ': ' + value] : [];
    }).join('\n');
  values.seo_title = doc.seo.title;
  values.seo_description = doc.seo.description;
  const features = (['Famiglia', 'Tipologia foglia', 'Dettagli del fiore'] as const)
    .flatMap((h) => {
      const text = doc.texts[h]?.trim();
      return text ? [h + ': ' + text] : [];
    });
  if (features.length) values.key_features = features;
  const highlights = (['Misure massime', 'Attira insetti'] as const).flatMap((h) => {
    const text = doc.texts[h]?.trim();
    return text ? [h + ': ' + text.replace(/\s*\n\s*/g, ' ')] : [];
  });
  if (highlights.length) values.special_bullets = highlights;
  const cultivation = doc.texts.Coltivazione;
  const difficulty = labelledLine(cultivation, 'difficoltà di coltivazione');
  const grade = DIFFICULTY_OPTIONS.find((item) => item.toLowerCase() === difficulty?.toLowerCase());
  if (grade) values.difficolta_di_coltivazione = grade;
  const periods = {
    periodo_di_fioritura: doc.texts.Fioritura,
    periodo_ottimale_di_potatura: doc.texts['Periodo di potatura'],
    periodo_di_messa_a_dimora: labelledLine(cultivation, 'messa a dimora'),
    periodo_di_raccolta: labelledLine(doc.texts['Frutto (se presente)'], 'raccolta'),
  };
  for (const [key, source] of Object.entries(periods)) {
    const period = readBotanicalPeriod(source ?? '');
    if (period.state === 'months') values[key] = period.months.map((i) => MONTHS[i]);
  }
  const benefits = doc.texts.Benefici?.trim();
  if (benefits) values.key_benefits = benefits.split(/\n+/).map((s) => s.trim()).filter(Boolean);
  const faq = doc.texts['Domande frequenti (Q&A)']?.trim();
  if (faq) {
    const pairs = faq.split(/\n\s*\n/).map((s) => /^([^?]+\?)\s+([^?]+)$/u.exec(s.trim()));
    if (pairs.every((p) => p !== null)) {
      values.faq = pairs.flatMap((p) => p ? [{ question: p[1].trim(), answer: p[2].trim() }] : []);
    }
  }
  return Object.entries(values).filter(([, v]) => v.length > 0);
}
export function catalogDraftKey(key: string) {
  return Object.prototype.hasOwnProperty.call(native, key)
    ? native[key as keyof typeof native]
    : undefined;
}
export function prepareMarcoDraftField(
  draft: ProductDraft,
  key: string,
  value: unknown,
): Partial<ProductDraft> {
  const field = catalogDraftKey(key);
  if (field) return { [field]: value };
  if (
    ![
      'faq',
      ...MARCO_PDP_FIELDS,
      'nome_botanico',
      'key_features',
      'key_benefits',
      'special_bullets',
      'difficolta_di_coltivazione',
      'periodo_di_raccolta',
      'periodo_di_messa_a_dimora',
      'periodo_di_fioritura',
      'periodo_ottimale_di_potatura',
    ].includes(key)
  ) {
    throw Error('Campo estraneo alla revisione botanica');
  }
  return {
    botanical: { ...draft.botanical, [key]: value },
    ...(JSON.stringify(draft.botanical[key]) !== JSON.stringify(value) &&
        draft.botanicalConfirmedKeys?.includes(key)
      ? { botanicalConfirmedKeys: draft.botanicalConfirmedKeys.filter((k) => k !== key) }
      : {}),
  };
}

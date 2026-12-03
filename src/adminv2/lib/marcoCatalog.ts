import {
  type MarcoDocument,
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
export function marcoCatalogFields(doc: MarcoDocument) {
  const values: Record<string, string | string[] | { question: string; answer: string }[]> = {};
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
  values.curiosita = doc.texts.Curiosità || '';
  values.seo_title = doc.seo.title;
  values.seo_description = doc.seo.description;
  const features = (['Famiglia', 'Tipologia foglia', 'Dettagli del fiore'] as const)
    .flatMap((h) => { const text = doc.texts[h]?.trim(); return text ? [h + ': ' + text] : []; });
  if (features.length) values.key_features = features;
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
  return Object.prototype.hasOwnProperty.call(native, key) ? native[key as keyof typeof native] : undefined;
}
export function prepareMarcoDraftField(
  draft: ProductDraft,
  key: string,
  value: unknown,
): Partial<ProductDraft> {
  const field = catalogDraftKey(key);
  if (field) return { [field]: value };
  if (!['faq', 'curiosita', 'nome_botanico', 'key_features', 'key_benefits'].includes(key)) {
    throw Error('Campo estraneo alla revisione botanica');
  }
  return { botanical: { ...draft.botanical, [key]: value } };
}

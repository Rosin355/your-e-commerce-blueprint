// OFFLINE ONLY: synthetic provider responses. A pass here is not evidence of a live Gemini generation.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { factsFromText } from '../../supabase/functions/_shared/admin-ai-facts.ts';
import { validateEditorialDescription } from '../../supabase/functions/_shared/admin-ai-description.ts';
import { generateConfirmedProposal } from '../../supabase/functions/_shared/admin-ai-confirmed.ts';
import { analyzeFacts } from '../../supabase/functions/_shared/admin-ai-evidence.ts';
import { generateDraftSheet } from '../../supabase/functions/product-admin-ai/draft-sheet.ts';
import { articleAssessment, articleRows } from '../../src/adminv2/lib/customerArticle.ts';
import type { FieldDefinition } from '../../supabase/functions/_shared/admin-v2-types.ts';

const load = (f: string) => readFileSync(new URL('./fixtures/yucca-filamentosa-' + f, import.meta.url), 'utf8');
const clean = factsFromText(load('uat-20261130.txt'), true);
const conflicting = factsFromText(load('uat-20261127.txt'), true);
const def = { key: 'description', label: 'Descrizione', editor_type: 'richtext', data_type: 'text', visible: true,
  editable: true, ai_allowed: true, manual_only: false, validation_rules: {} } as FieldDefinition;
const req = { productName: 'Yucca filamentosa', article: true, review: true };
const run = (raw: unknown, facts = clean) => {
  const r = validateEditorialDescription(def, facts, raw, req);
  return { r, a: articleAssessment(articleRows(r.sections, facts), facts) };
};
const one = (text: string, atomIndices: number[], heading = 'Fioritura') =>
  ({ sections: [{ heading, text, factIndices: [0], atomIndices }], missingInformation: [] });

test('a) fonte 27/11 con conflitti: al provider solo atomi verificati con id univoci; famiglia esclusa non citabile', async () => {
  let atoms: { index: number; row: number; text: string }[] = [];
  await assert.rejects(generateConfirmedProposal(def, conflicting, async (_s, ctx) => {
    atoms = ctx.sourceAtoms as typeof atoms;
    return { value: one('La Yucca filamentosa appartiene alla famiglia delle Asparagaceae.', [9], 'Descrizione botanica') };
  }, { productName: 'Yucca filamentosa', article: true }));
  assert.equal(new Set(atoms.map(a => a.index)).size, atoms.length);
  assert.doesNotMatch(JSON.stringify(atoms), /Agavaceae|Asparagaceae|150 cm|fusto a fiamma/);
  assert.ok(atoms.some(a => a.row === 2) && atoms.filter(a => a.row === 2).length > 1, 'una riga, più atomi distinti');
});

test('b) fonte pulita 30/11 con citazioni atomiche corrette: copertura completa, nessun blocco (OFFLINE)', () => {
  const { r, a } = run(JSON.parse(load('v3-atomi-20261130.json')));
  assert.equal(r.generationAudit?.citationMode, 'atom');
  assert.equal(a.distinctCovered, a.distinctUsable);
  assert.equal(a.distinctUsable, analyzeFacts(clean).length);
  assert.deepEqual(a.missing, []);
  assert.deepEqual(a.problems, []);
  assert.match(r.value, /generalmente priva di fusto/);
  assert.ok(r.sections.every(x => x.origin !== 'derived'), 'nessuna sezione derivata: tutto dal provider sintetico');
});

test('c) risposta degradata ~300 parole con citazioni errate e omissioni: il gate fallisce e la diagnosi non è gonfiata', () => {
  const raw = JSON.parse(load('v3-degradata-20261130.json'));
  const { r, a } = run(raw);
  assert.ok(a.missing.length > 0, 'scheda incompleta: approvazione bloccata');
  assert.ok(a.distinctCovered < a.distinctUsable);
  const audit = r.generationAudit!;
  assert.ok(audit.words.generated! >= 290 && audit.words.final < audit.words.generated!);
  const uncovered = a.coverage.filter(f => f.status === 'uncovered' && f.duplicateOf === undefined).length;
  assert.equal(audit.filteredFacts.length + audit.unmatchedFacts.length, uncovered);
  assert.ok(audit.uncitedFacts!.every(i => audit.unmatchedFacts.includes(i)));
  // Per-sentence: the supported sentences of a section with an invented claim survive.
  assert.match(r.value, /filamenti bianchi/);
  assert.doesNotMatch(r.value, /resistenti al vento|api e farfalle|siccità|pieno sole|salsedine/);
});

test('d) stelo vs pianta, negazione e qualificatore restano bloccati', () => {
  for (const [text, atoms] of [
    ['La pianta raggiunge i 3 metri di altezza.', [5]],
    ['La pianta ha un fusto ben sviluppato.', [1]],
    ['La pianta è priva di fusto.', [1]],
    ['Le foglie sono pendule.', [6]],
  ] as [string, number[]][]) {
    const { r } = run(one(text, atoms, 'Portamento e sviluppo'));
    assert.ok(!r.sections.some(s => s.heading === 'Portamento e sviluppo'), text);
  }
});

test('e) testo sinonimico ma verificato è accettato e coperto', () => {
  const { a } = run({ sections: [
    { heading: 'Descrizione botanica', text: 'La specie proviene dagli Stati Uniti sud-orientali ed è una pianta sempreverde da fiore.', factIndices: [0], atomIndices: [0] },
    { heading: 'Fioritura', text: 'La fioritura arriva a giugno-luglio.', factIndices: [3], atomIndices: [4] },
  ], missingInformation: [] });
  const status = (re: RegExp) => a.coverage.find(f => re.test(f.text))?.status;
  assert.match(String(status(/fioritura/)), /included|equivalent/);
  assert.match(String(status(/originaria/)), /included|equivalent/);
});

test('f) claim inventati scartati frase per frase; citazione errata non simula copertura', () => {
  const { r, a } = run(one('La fioritura arriva tra giugno e luglio. I fiori sono profumati e attirano le api. La pianta è tossica per gli animali.', [4, 6]));
  assert.match(r.value, /giugno e luglio/);
  assert.doesNotMatch(r.value, /profumat|api|tossic/);
  // Atom 6 (fiori penduli) is cited but never written: must stay uncovered.
  assert.equal(a.coverage.find(f => /penduli/.test(f.text))?.status, 'uncovered');
  // Atom 5 (steli 3 m) shares a "row" with nothing here, and is not cited: uncovered.
  const bad = run(one('Gli steli floreali possono raggiungere i 3 metri di altezza.', [4]));
  assert.ok(!bad.r.sections.length || !/3 metri/.test(bad.r.value));
});

test('SEO e tag non tautologici derivati solo dalle fonti, una sola chiamata provider', async () => {
  let calls = 0;
  const defs = [def,
    { ...def, key: 'seo_title', label: 'SEO', editor_type: 'text', validation_rules: { maxLength: 70 } },
    { ...def, key: 'seo_description', label: 'Meta', editor_type: 'textarea', validation_rules: { maxLength: 160 } },
  ] as FieldDefinition[];
  const result = await generateDraftSheet(def, clean, 'Yucca filamentosa', defs, [], async () => {
    calls++; return { value: JSON.parse(load('v3-atomi-20261130.json')) };
  }, undefined, true) as { editorial: Record<string, { value: unknown }> };
  assert.equal(calls, 1);
  assert.notEqual(result.editorial.seoTitle?.value, 'Yucca filamentosa');
  assert.match(String(result.editorial.seoTitle?.value), /pianta sempreverde da fiore/);
});

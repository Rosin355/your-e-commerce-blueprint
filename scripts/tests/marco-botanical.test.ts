import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { factsFromText } from '../../supabase/functions/_shared/admin-ai-facts.ts';
import {
  emptyMarcoDocument,
  isMarcoDocument,
  marcoHeadings,
  marcoSchema,
  marcoVersion,
  suggestMarcoSeo,
  speciesName,
} from '../../supabase/functions/_shared/marco-sheet.ts';
import { marcoPrompt } from '../../supabase/functions/_shared/marco-editorial-prompt.ts';
import { generateMarcoSheet } from '../../supabase/functions/product-admin-ai/marco-sheet.ts';
import { callMarcoProvider } from '../../supabase/functions/product-admin-ai/provider.ts';

const plant = 'Yucca filamentosa';
const rows = ['La Yucca filamentosa ha foglie nastriformi.', 'I fiori sono penduli.'];
const proposal = (value: unknown) => ({
  value,
  model: 'simulato',
  provider: 'lovable' as const,
  usageTokens: null,
});
const initialBudget = () => {
  const sql = readFileSync(new URL('../../drizzle/migrations/0026_marco_editor_workspace_budget.sql', import.meta.url), 'utf8');
  const values = sql.match(/insert into public\.marco_editor_budget values \(true,([^;]+)\);/i)?.[1];
  assert.ok(values, 'The authorized migration must initialize its budget');
  return values.split(',').map(Number);
};
test('rilascio autorizzato: quota giornaliera AI iniziale ZERO', () => {
  assert.equal(initialBudget()[0], 0);
});
test('rilascio autorizzato: quota mensile AI iniziale ZERO', () => {
  assert.equal(initialBudget()[1], 0);
});
test('il prompt di produzione riproduce integralmente il testo ufficiale e i venti titoli', () => {
  const original = readFileSync(
    new URL('../../docs/editor-step1/PROMPT-MARCO-ORIGINALE-2026-11-30.md', import.meta.url),
    'utf8',
  ).split('\n---\n')[1].trim();
  assert.equal(marcoPrompt, original);
  assert.deepEqual([...original.matchAll(/^\d+\. (.+)$/gm)].map((m) => m[1]), marcoHeadings);
  assert.equal(marcoHeadings.length, 20);
  const notes = marcoHeadings.map((h, i) => h + ' osservazione distinta numero ' + i + '.');
  assert.deepEqual(factsFromText(notes.join('\n'), true, 64), notes);
  assert.deepEqual(marcoSchema().properties.suggested_value.required, marcoHeadings);
});
test('una generazione con lacune conserva la prosa, separa grezzo e sensibile e registra le assenze', async () => {
  let calls = 0;
  const sheet = await generateMarcoSheet(plant, rows, undefined, '', async (prompt) => {
    calls++;
    assert.ok(prompt.system.includes(marcoPrompt));
    assert.equal(JSON.parse(prompt.user).fonti.length, 2);
    return proposal({
      ...Object.fromEntries(marcoHeadings.map(h => [h, {text:'', atoms:[]}])),
      'Descrizione lunga e dettagliata': {
        text: 'Il fogliame nastriforme disegna un profilo riconoscibile.',
        atoms: [0],
      },
      'Temperature': { text: 'La pianta tollera -24 °C.', atoms: [0] },
      'Curiosità': { text: 'I fiori sono penduli. La Yucca filamentosa è innocua per i gatti.', atoms: [1] },
      'Tossicità': { text: 'La Yucca filamentosa è innocua per i gatti.', atoms: [0] },
      'Domande frequenti (Q&A)': { text: 'Resiste al freddo?\nResiste a -24 °C.', atoms: [0] },
    });
  });
  assert.equal(calls, 1);
  assert.equal(sheet.promptVersion, marcoVersion);
  assert.equal(
    sheet.texts['Descrizione lunga e dettagliata'],
    'Il fogliame nastriforme disegna un profilo riconoscibile.',
  );
  assert.equal(sheet.texts.Temperature, sheet.generated.Temperature);
  assert.equal(sheet.assessments.Temperature?.status, 'REVIEW_REQUIRED');
  assert.equal(sheet.assessments.Irrigazione?.status, 'MISSING');
  assert.equal(sheet.texts['Domande frequenti (Q&A)'], 'Resiste al freddo?\nResiste a -24 °C.');
  assert.match(sheet.generated.Temperature!, /-24/);
  assert.ok(sheet.warnings.Irrigazione);
  assert.equal(sheet.texts.Benefici, '');
  assert.equal(sheet.texts.Tossicità, sheet.generated.Tossicità);
  assert.equal(sheet.texts.Curiosità, sheet.generated.Curiosità);
  assert.match(sheet.generated.Tossicità!, /innocua/);
  const safety = 'Le foglie sono irritanti per contatto.';
  const verified = await generateMarcoSheet(
    plant,
    [safety],
    'Tossicità',
    '',
    async () => proposal({ Tossicità: { text: safety, atoms: [0] } }),
  );
  assert.equal(verified.texts.Tossicità, safety);
  assert.equal(verified.assessments.Tossicità?.status, 'SUPPORTED');
  assert.equal(Object.keys(sheet.texts).length, 20);
});
test('la revisione usa una sola sezione, respinge destinazioni estranee e HTML', async () => {
  const revised = await generateMarcoSheet(plant, rows, 'Fioritura', 'Fiori penduli.', async (p, t) => {
    assert.equal(t, 'Fioritura');
    assert.deepEqual(JSON.parse(p.user).sezioni, ['Fioritura']);
    return proposal({ Fioritura: { text: 'I fiori sono penduli.', atoms: [1] } });
  });
  assert.deepEqual(Object.keys(revised.texts), ['Fioritura']);
  for (const bad of [{Fioritura: {text:'Prezzo 12 euro.',atoms:[0]}}, {Fioritura:{text:'Testo',atoms:'0'}}, {}, { SKU: { text: 'x', atoms: [] } }, { Fioritura: { text: '<img>', atoms: [1] } }]) {
    await assert.rejects(generateMarcoSheet(plant, rows, 'Fioritura', '', async () => proposal(bad)));
  }
});
test('SEO separata e bozza incompleta salvabile, campi commerciali e markup esclusi', () => {
  const doc = emptyMarcoDocument(plant, rows.join(' '));
  assert.ok(isMarcoDocument(doc));
  assert.equal(isMarcoDocument({ ...doc, price: 10 }), false);
  assert.equal(isMarcoDocument({ ...doc, texts: { Temperatura: '25' } }), false);
  assert.equal(isMarcoDocument({ ...doc, texts: { Fioritura: '<b>giugno</b>' } }), false);
  assert.equal(isMarcoDocument({ ...doc, seo: { ...doc.seo, title: 'x'.repeat(61) } }), false);
  const seo = suggestMarcoSeo(plant, { 'Descrizione breve': rows.join(' ') });
  assert.equal(seo.keyword, plant.toLowerCase());
  assert.ok(seo.description.length <= 160 && seo.title.length <= 60);
});
test('provider simulato rispetta il limite, distingue modello e ragionamento, non ripete il troncamento', async () => {
  let calls = 0;
  const receipts: unknown[] = [];
  const fetchImpl: typeof fetch = async (_url, init) => {
    calls++;
    const body = JSON.parse(String(init?.body));
    assert.equal(body.max_tokens, 2000);
    assert.equal(body.temperature, 0.2);
    return Response.json({
      model: 'modello-riportato',
      usage: {
        prompt_tokens: 350,
        completion_tokens: 2000,
        total_tokens: 2350,
        completion_tokens_details: { reasoning_tokens: 240 },
      },
      choices: [{ finish_reason: 'length' }],
    });
  };
  await assert.rejects(
    callMarcoProvider({ system: 'fixture', user: 'fixture' }, undefined, {
      model: 'modello-richiesto',
      apiKey: 'synthetic',
      timeoutMs: 1000,
      fetchImpl,
      onReceipt: (r) => receipts.push(r),
    }),
    /limite di lunghezza/,
  );
  assert.equal(calls, 1);
  assert.deepEqual(receipts, [{
    reported_model: 'modello-riportato',
    input_tokens: 350,
    output_tokens: 2000,
    reasoning_tokens: 240,
    total_tokens: 2350,
  }]);
});

test('contratto SEO esteso e dati editoriali separati dalla bozza', async () => {
  const keys = ['seo_title', 'seo_description', 'seo_keywords', 'seo_slug'];
  assert.deepEqual(marcoSchema(undefined, true).properties.suggested_value.required, [...marcoHeadings, ...keys]);
  assert.deepEqual(marcoSchema('Fioritura', true).properties.suggested_value.required, ['Fioritura']);
  const sections = Object.fromEntries(marcoHeadings.map(h => [h, {text:'', atoms:[]}]));
  const result = await generateMarcoSheet(plant, rows, undefined, '', async (_, target, options) => {
    assert.equal(target, undefined);
    assert.ok(options?.includeSeo);
    return proposal({...sections, seo_title:{text:plant, atoms:[]}, seo_description:{text:'', atoms:[]},
      seo_keywords:{text:'Yucca, yucca', atoms:[0]}, seo_slug:{text:'yucca-filamentosa', atoms:[]}});
  }, 'C', true);
  assert.equal(result.assessments.seo_title?.status, 'SUPPORTED');
  assert.equal(result.assessments.seo_description?.status, 'MISSING');
  assert.equal(result.assessments.seo_keywords?.status, 'REVIEW_REQUIRED');
  assert.equal(result.assessments.seo_slug?.status, 'SUPPORTED');
  const document = emptyMarcoDocument(plant);
  assert.equal(speciesName({...document, name:plant + ' — Collaudo AI C'}), plant);
  assert.equal(speciesName({...document, name:'Bozza interna', botanicalName:plant}), plant);
  assert.ok(isMarcoDocument({...document, seo:{...document.seo, slug:'yucca'}, generated:result.generated}));
  assert.ok(!isMarcoDocument({...document, seo:{...document.seo, handle:'prodotto'}}));
});

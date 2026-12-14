import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { factsFromText } from '../../supabase/functions/_shared/admin-ai-facts.ts';
import { analyzeFacts } from '../../supabase/functions/_shared/admin-ai-evidence.ts';
import { allMarcoFields, marcoSchema } from '../../supabase/functions/_shared/marco-sheet.ts';
import { generateMarcoSheet } from '../../supabase/functions/product-admin-ai/marco-sheet.ts';

// Trascrizione dei testi integrali e degli indici mostrati dall'editor, non del JSON HTTP.
const fixture = JSON.parse(readFileSync(new URL('./fixtures/woodbridge-2026-12-14.json', import.meta.url), 'utf8'));
const rows = factsFromText(fixture.notes, true, 64);

test('Woodbridge · riproduce le valutazioni dei 24 campi con la risposta già acquisita', async () => {
  let invocations = 0;
  const result = await generateMarcoSheet(fixture.name, rows, undefined, '', async prompt => {
    invocations++;
    const input = JSON.parse(prompt.user);
    assert.deepEqual(input.sezioni, allMarcoFields);
    assert.deepEqual(input.fonti, analyzeFacts(rows).filter(f => !f.exclusion).map(f => ({index:f.atom, text:f.text})));
    return { value: fixture.proposals, provider: 'lovable', model: 'offline', usageTokens: null };
  }, 'C', true);
  assert.equal(invocations, 1);
  const missing = ['Malattie e parassiti', 'Famiglia', 'Misure massime', 'Frutto (se presente)',
    'Periodo di potatura', 'Tossicità', 'Attira insetti'];
  for (const key of allMarcoFields) {
    const { text, atoms } = fixture.proposals[key];
    assert.equal(result.generated[key], text);
    assert.equal(result.texts[key], text);
    assert.deepEqual(result.citations[key], atoms);
    const expected = missing.includes(key) ? 'MISSING' : key === 'seo_slug' ? 'SUPPORTED' : 'REVIEW_REQUIRED';
    assert.equal(result.assessments[key]?.status, expected, key);
  }
  assert.equal(result.sourceWarnings.length, 1);
  assert.match(result.sourceWarnings[0], /Altezze della pianta/);
  assert.match(result.warnings.Irrigazione!, /Polarità/);
  assert.equal(result.assessments['Domande frequenti (Q&A)']?.issues.filter(i => i.claim.endsWith('?')).length, 3);
  assert.match(result.warnings.seo_title!, /Abbreviare/);
  assert.match(result.warnings.seo_keywords!, /deduplicare/);
});

test('Woodbridge · caratterizza la falsa incompatibilità e conserva i conflitti reali', () => {
  const facts = analyzeFacts(rows);
  assert.equal(facts[5].exclusion, 'contradictory');
  assert.match(facts[5].text, /vaso da 24cm.*altezza di circa 50cm/);
  const separate = analyzeFacts(['Vaso da 24 cm.', 'Altezza della pianta circa 50 cm.']);
  assert.ok(separate.every(f => !f.exclusion));
  const real = analyzeFacts(['Altezza massima 2 m.', 'Altezza massima 5 m.']);
  assert.ok(real.every(f => f.exclusion === 'contradictory'));
});

test('Woodbridge · confronta la riserva registrata con le due composizioni offline', async () => {
  const reserved = 16246;
  const maxOutput = 2000;
  const sizes: number[] = [];
  for (const variant of ['B', 'C'] as const) {
    await generateMarcoSheet(fixture.name, rows, undefined, '', async prompt => {
      const serialized = JSON.stringify([prompt, marcoSchema(undefined, true)]);
      sizes.push(Buffer.byteLength(serialized, 'utf8') + 1024 + maxOutput);
      return { value: fixture.proposals, provider: 'lovable', model: 'offline', usageTokens: null };
    }, variant, true);
  }
  assert.deepEqual(sizes, [15776, reserved]);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  allMarcoFields,
  emptyMarcoDocument,
  isMarcoDocument,
  marcoVersion,
} from '../../supabase/functions/_shared/marco-sheet.ts';
import {
  acceptFields,
  canBatch,
  catalogEvidence,
  combineDestination,
  editorialGroups,
  sourceNotes,
} from '../../src/adminv2/lib/marcoWorkspace.ts';
import type { AdminField } from '../../src/adminv2/lib/adminApi';
import type { FieldProposal } from '../../src/adminv2/components/MarcoFieldReview';

test('V4 · tutte le chiavi del contratto sono presenti una sola volta', () => {
  const keys = editorialGroups.flatMap((g) => g.fields);
  assert.deepEqual([...keys].sort(), [...allMarcoFields].sort());
  const destinations = editorialGroups.flatMap((g) => g.catalog);
  assert.equal(destinations.length, new Set(destinations).size);
  for (const key of ['price', 'sku', 'inventory', 'handle', 'tags', 'image_urls']) {
    assert.ok(!destinations.includes(key));
  }
});
test('V4 · contesto esplicito, valori strutturati, permessi e identità', () => {
  const field = (
    key: string,
    value: unknown,
  ) => ({ key, value, label: key, capabilities: { currentValueExists: true, canUpdate: true } } as AdminField);
  const fields = [
    field('attributi_prodotto', [{ key: 'Foglie', value: 'Verdi' }]),
    field('faq', [{ question: 'Dove?', answer: 'Al sole.' }]),
    field('price', '24.99'),
    field('care_info', 'Senza grant'),
    { ...field('description', 'Non approvato'), origin: 'ai', reviewStatus: 'review' },
    {
      ...field('short_description', null),
      shopifyLiveValue: 'Valore del sito',
      capabilities: { currentValueExists: false, canUpdate: true },
    } as AdminField,
  ];
  const keys = fields.map((f) => f.key).filter((k) => k !== 'care_info');
  const data = catalogEvidence(fields, keys, false, (s) => s);
  assert.deepEqual(data.map((x) => x.text), ['Foglie: Verdi', 'Dove? Al sole.']);
  assert.equal(catalogEvidence(fields, keys, true, (s) => s).at(-1)?.text, 'Valore del sito');
  const notes = sourceNotes('Appunti del vivaio', data);
  assert.equal(sourceNotes(notes, data), notes);
  assert.ok(notes.includes('Catalogo Admin'));
});
test('V4 · decisioni multiple preservano il documento e le fonti originali', () => {
  const original = emptyMarcoDocument('Hibiscus syriacus', 'Appunti del vivaio');
  const p: FieldProposal = {
    original: 'Foglie trilobate',
    edited: 'Foglie trilobate',
    atoms: [1],
    sources: ['Foglie trilobate'],
    warnings: '',
    assessment: { status: 'SUPPORTED', issues: [] },
  };
  assert.ok(canBatch('Tipologia foglia', p));
  assert.ok(!canBatch('Tossicità', p));
  assert.ok(!canBatch('Famiglia', { ...p, sources: [] }));
  assert.ok(!canBatch('Irrigazione', { ...p, assessment: { status: 'REVIEW_REQUIRED', issues: [] } }));
  assert.ok(!canBatch('Irrigazione', { ...p, edited: 'testo cambiato' }));
  const result = acceptFields(original, [['Tipologia foglia', p], ['seo_title', { ...p, edited: 'Titolo' }]], [
    'Avviso',
    'Avviso',
  ], marcoVersion);
  assert.ok(isMarcoDocument(result));
  assert.deepEqual(original.texts, {});
  assert.equal(result.seo.title, 'Titolo');
  assert.equal(result.generated.seo_title, p.original);
  assert.deepEqual(result.citations.seo_title, [1]);
  assert.deepEqual(result.sourceWarnings, ['Avviso']);
});
test('V4 · aggiornare un capitolo conserva introduzione, altri capitoli e righe non coinvolte', () => {
  const partial = '<p><strong>Irrigazione</strong></p><p>Estate</p>';
  const before = '<p>Introduzione</p><p><strong>Famiglia</strong></p><p>Malvaceae</p>';
  const old = before + '<p><strong>Irrigazione</strong></p><p>Precedente</p>';
  assert.equal(combineDestination('description', old, partial), before + partial);
  assert.deepEqual(
    combineDestination('attributi_prodotto', [{ key: 'Altro', value: 'A' }, { key: 'Famiglia', value: 'B' }], [{
      key: 'Famiglia',
      value: 'C',
    }]),
    [{ key: 'Altro', value: 'A' }, { key: 'Famiglia', value: 'C' }],
  );
  assert.deepEqual(
    combineDestination('faq', [{ q: 'Come?', a: 'In vaso.' }], [{ question: 'Dove?', answer: 'Al sole.' }]),
    [{ question: 'Come?', answer: 'In vaso.' }, { question: 'Dove?', answer: 'Al sole.' }],
  );
  assert.deepEqual(combineDestination('key_features', ['Altro', 'Famiglia: A'], ['Famiglia: B']), [
    'Altro',
    'Famiglia: B',
  ]);
});

test('V4 · formato con opzione predefinita, fallback strutturato e ambiguità', async () => {
  const { productFormat } = await import('../../src/adminv2/lib/marcoWorkspace.ts');
  const rows = [{ key: 'Diametro vaso', value: 'Vaso da 24 cm, già ben strutturato.' }];
  assert.equal(productFormat(['Default Title'], null, JSON.stringify(rows)), 'Vaso 24 cm');
  assert.equal(productFormat(['20 cm', '25 cm'], null, rows), '20 cm · 25 cm');
  assert.equal(productFormat([], null, [...rows, ...rows]), undefined);
  assert.equal(productFormat([], null, [{ key: 'Altezza adulta', value: '24 cm' }]), undefined);
});

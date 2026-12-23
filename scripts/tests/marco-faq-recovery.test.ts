import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyMarcoDocument } from '../../supabase/functions/_shared/marco-sheet.ts';
import {
  readEditorialFaq,
  faqHeading as key,
  containsEditorialFaq,
} from '../../src/adminv2/lib/editorialFaq.ts';
import { marcoCatalogFields } from '../../src/adminv2/lib/marcoCatalog.ts';
import { marcoSyncItems } from '../../src/adminv2/lib/marcoSync.ts';
import { parseFaqItems } from '../../src/components/storefront/pdpMetafields.ts';

function draft(raw: string) {
  const doc = emptyMarcoDocument('Test');
  doc.texts[key] = raw;
  return doc;
}

const expected = [
  { question: 'Quando?', answer: 'In estate.' },
  { question: 'Dove?', answer: 'In vaso.' },
];
const escaped = String.raw`Quando?\nIn estate.\n\nDove?\nIn vaso.`;
for (const raw of [
  escaped,
  escaped.replaceAll('\\n', '\\r\\n'),
  'Quando?\r\nIn estate.\r\n \r\nDove? In vaso.',
  '1. Quando? In estate.\n2) Dove? In vaso.',
  'D: Quando?\nR: In estate.\n\nDomanda: Dove?\nRisposta: In vaso.',
  JSON.stringify(expected),
  JSON.stringify(expected.map((p) => ({ q: p.question, a: p.answer }))),
]) {
  test('FAQ fino alla pagina prodotto · ' + JSON.stringify(raw), () => {
    const doc = draft(raw);
    const original = structuredClone(doc);
    const { faq } = Object.fromEntries(marcoCatalogFields(doc));
    assert.deepEqual(faq, expected);
    assert.deepEqual(parseFaqItems({ value: JSON.stringify(faq) }), expected);
    assert.deepEqual(doc, original);
  });
}

test('mai trasferire una parte o cancellare un blocco ambiguo', () => {
  for (const raw of [
    escaped + '\n\nIncompleta?',
    'Quando?\n\nDove?',
    'Solo domanda?',
    'Quando? Sì. Dove? Qui.',
    'Quando? Oggi.\n\nQUANDO? Domani.',
    '[{"question":"Q?","answer":"A","extra":1}]',
    'Q?\nRisposta: ',
  ]) {
    const doc = draft(raw);
    assert.ok(readEditorialFaq(doc).issue, raw);
    assert.equal(Object.fromEntries(marcoCatalogFields(doc)).faq, undefined);
    assert.equal(doc.texts[key], raw);
  }
});
test('la normalizzazione rispetta le fonti e conserva gli avvisi', () => {
  const doc = draft(escaped);
  doc.generated[key] = escaped;
  doc.warnings[key] = 'Verificare il testo';
  assert.equal(readEditorialFaq(doc).items.length, 0);
  doc.citations = { [key]: [1] };
  doc.evidence = { [key]: ['Testo di prova'] };
  assert.deepEqual(readEditorialFaq(doc).items, expected);
  assert.equal(doc.warnings[key], 'Verificare il testo');
  assert.equal(doc.generated[key], escaped);
});

const ctx = {
  ordinaryCatalog: true,
  canWrite: true,
  canSync: true,
  editableFieldKeys: ['faq'],
};
function sync(current: unknown, live: unknown, override = {}, context = {}) {
  const field = {
    key: 'faq',
    editorType: 'json',
    dataType: 'json',
    shopifyDestination: 'custom.faq_prodotto',
    shopifySyncSupported: true,
    shopifySyncAllowed: true,
    shopifyBaselineHash: 'mock',
    version: current ? 1 : null,
    expectedUpdateVersion: current ? 1 : 0,
    capabilities: { canUpdate: true, currentValueExists: !!current },
    value: current,
    shopifyLiveValue: live,
    reviewStatus: 'approved',
    ...override,
  };
  return marcoSyncItems([field] as any, { ...ctx, ...context } as any, [], {
    document: draft(escaped),
    revision: 2,
    state: 'ready',
  });
}
test('inserimento, nessun invio ridondante, conservazione delle altre FAQ', () => {
  assert.deepEqual(sync(null, null)[0].change.value, expected);
  assert.equal(sync(expected, expected).length, 0);
  const old = [{ question: 'Come?', answer: 'Manuale.' }];
  for (const empty of [null, [], '[]'])
    assert.deepEqual(sync(empty, old)[0].change.value, [...old, ...expected]);
  assert.ok(containsEditorialFaq([...old, ...expected], expected));
  assert.equal(sync(old, expected).length, 0);
  assert.equal(sync(null, 'valore storico opaco').length, 0);
});
test('blocchi di sincronizzazione e priorità manuale', () => {
  assert.equal(sync(null, null, {}, { canSync: false }).length, 0);
  assert.equal(sync(null, null, { locked: true }).length, 0);
  assert.equal(sync(expected, null, { syncState: 'PENDING_SYNC' }).length, 0);
  assert.equal(sync(null, null, { manualOnly: true }).length, 0);
});

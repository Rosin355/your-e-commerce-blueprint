import assert from 'node:assert/strict';
import test from 'node:test';
import { auditRows, type AuditLiveField } from '../../src/adminv2/lib/teamDraftAudit';

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const matchesLive = (field: AuditLiveField) => same(field.value, field.shopifyLiveValue);
const value = (field_key: string, extra = {}) => ({ field_key, review_status: 'approved', shopify_verified_at: null, shopify_sync_error_code: null, ...extra });
// Yucca, 17 Dec 2026: five fields in the creating operation, the other projections only in the private draft.
const transferredKeys = ['title', 'description', 'short_description', 'periodo_di_fioritura', 'periodo_di_messa_a_dimora'];
const values = transferredKeys.map((key) => value(key));
const projected: [string, unknown][] = [
  ['description', '<p>Lunga.</p><p><strong>Irrigazione</strong></p><p>Poca acqua.</p>'], ['short_description', 'Breve.'],
  ['nome_botanico', 'Yucca rostrata'], ['attributi_prodotto', [{ key: 'Famiglia', value: 'Asparagaceae' }]],
  ['key_benefits', ['Resiste alla siccità']], ['faq', [{ question: 'Va potata?', answer: 'No.' }]], ['periodo_di_fioritura', ['Luglio', 'Agosto']],
];
const readback = [
  { fieldKey: 'title', stage: 'shopify' as const, state: 'VERIFIED' }, { fieldKey: 'description', stage: 'shopify' as const, state: 'VERIFIED' },
  { fieldKey: 'short_description', stage: 'shopify' as const, state: 'VERIFIED' }, { fieldKey: 'periodo_di_fioritura', stage: 'shopify' as const, state: 'VERIFIED' },
];
const by = (rows: ReturnType<typeof auditRows>) => Object.fromEntries(rows.map((row) => [row.key, row]));

test('P0: una bozza Shopify esistente non implica la sincronizzazione dei campi mai trasferiti', () => {
  const live: AuditLiveField[] = [
    { key: 'title', value: 'Yucca Rostrata', shopifyLiveValue: 'Yucca Rostrata' },
    { key: 'description', value: '<p>Lunga.</p>', shopifyLiveValue: '<p>Lunga.</p>' },
    { key: 'short_description', value: 'Breve.', shopifyLiveValue: 'Breve diversa.' },
    { key: 'periodo_di_fioritura', value: ['Luglio', 'Agosto'], shopifyLiveValue: null },
    { key: 'periodo_di_messa_a_dimora', value: ['Marzo'], shopifyLiveValue: ['Marzo'], syncState: 'SYNC_ERROR' },
    { key: 'faq', value: null, shopifyLiveValue: null },
  ];
  const rows = by(auditRows({ projected, transferredKeys, values, readback, live, matchesLive, same }));
  assert.equal(Object.keys(rows)[0], 'title');
  for (const key of ['nome_botanico', 'attributi_prodotto', 'key_benefits', 'faq']) {
    assert.deepEqual([rows[key].inDraft, rows[key].saved, rows[key].approved, rows[key].shopify], [true, false, false, 'not_sent']);
  }
  assert.equal(rows.title.shopify, 'verified');
  assert.equal(rows.title.inDraft, false);
  assert.equal(rows.description.shopify, 'verified');
  assert.equal(rows.description.matchesDraft, false, 'il catalogo non contiene le sezioni botaniche della bozza');
  assert.equal(rows.short_description.shopify, 'mismatch');
  assert.equal(rows.short_description.matchesDraft, true);
  assert.equal(rows.periodo_di_fioritura.shopify, 'pending');
  assert.equal(rows.periodo_di_messa_a_dimora.shopify, 'error');
  assert.ok(Object.values(rows).filter((row) => row.saved).every((row) => row.approved));
});

test('P0: senza rilettura attuale vale solo la verifica registrata alla creazione, mai una supposizione', () => {
  const rows = by(auditRows({ projected, transferredKeys, values, readback, matchesLive, same }));
  assert.equal(rows.title.shopify, 'created_verified');
  assert.equal(rows.short_description.shopify, 'created_verified');
  assert.equal(rows.periodo_di_messa_a_dimora.shopify, 'unknown');
  assert.equal(rows.faq.shopify, 'not_sent');
  assert.equal(rows.description.matchesDraft, null);
  const failed = by(auditRows({ projected, transferredKeys, values: [value('title', { shopify_sync_error_code: 'SYNC_VERIFY_FAILED' })], readback, matchesLive, same }));
  assert.equal(failed.title.shopify, 'error');
  assert.equal(failed.description.shopify, 'not_sent');
});

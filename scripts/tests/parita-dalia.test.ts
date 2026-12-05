import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { readBotanicalPeriod } from '../../supabase/functions/_shared/botanical-period';
import { parseFaqItems, parseProductAttributes } from '../../src/components/storefront/pdpMetafields';

const products = JSON.parse(
  readFileSync(new URL('./fixtures/pdp-parita-shopify.json', import.meta.url), 'utf8'),
);
const get = (i: number, key: string) =>
  products[i].metafields.find((m: { key: string }) => m.key === key);

test('periodi reali, liste storiche e stati espliciti', () => {
  for (
    const [product, key, months] of [
      [0, 'periodo_di_fioritura', [5, 6, 7, 8, 9]],
      [0, 'periodo_di_messa_a_dimora', [2, 3, 4]],
      [1, 'periodo_di_fioritura', [7, 8, 9, 10]],
      [1, 'periodo_ottimale_di_potatura', [0, 1, 2]],
    ] as const
  ) {
    assert.deepEqual(readBotanicalPeriod(get(product, key).value), { state: 'months', months });
  }
  assert.equal(readBotanicalPeriod(get(0, 'periodo_di_raccolta').value).state, 'missing');
  assert.equal(readBotanicalPeriod(get(0, 'periodo_ottimale_di_potatura').value).state, 'text');
  assert.equal(readBotanicalPeriod('Non applicabile').state, 'not_applicable');
  for (const raw of ['Giugno, forse Luglio', 'Novembre-Febbraio', 'Giugno - metà settembre', 'estate']) {
    assert.equal(readBotanicalPeriod(raw).state, 'text');
  }
  assert.deepEqual(readBotanicalPeriod('["GEN","mar"]').months, [0, 2]);
});
test('JSON della Dalia e della Yucca conformi al contratto PDP, assenza conservata', () => {
  for (const i of [0, 1]) {
    const faq = get(i, 'faq_prodotto');
    assert.equal(faq.type, 'json');
    assert.deepEqual(parseFaqItems(faq), JSON.parse(faq.value));
  }
  const specs = get(0, 'attributi_prodotto');
  assert.equal(specs.type, 'json');
  assert.deepEqual(parseProductAttributes(specs), JSON.parse(specs.value));
  assert.deepEqual(parseProductAttributes(get(1, 'attributi_prodotto')), []);
});

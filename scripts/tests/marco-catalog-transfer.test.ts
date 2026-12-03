import test from 'node:test';
import assert from 'node:assert/strict';
import { marcoCatalogFields, prepareMarcoDraftField } from '../../src/adminv2/lib/marcoCatalog.ts';
import { emptyMarcoDocument } from '../../supabase/functions/_shared/marco-sheet.ts';
import { initialDraft } from '../../src/adminv2/lib/newDraft.ts';
import { parseFaqItems } from '../../src/components/storefront/pdpMetafields.ts';

test('la proiezione usa solo dati della revisione e compone HTML ed elenchi reversibili', () => {
  const doc = emptyMarcoDocument('Test interno');
  doc.botanicalName = 'Yucca filamentosa';
  doc.texts = {
    'Descrizione breve': 'Foglie verdi.',
    Irrigazione: 'A & B',
    Famiglia: 'Asparagaceae',
    Benefici: 'Primo\nSecondo',
    'Domande frequenti (Q&A)': 'Quando?\nIn estate.\n\nDove?\nIn vaso.',
  };
  doc.generated.seo_title = 'Proposta rifiutata';
  doc.seo = {
    title: 'Titolo manuale',
    description: 'Meta accettata',
    slug: 'url-privato',
    keyword: 'privata',
  };
  const values = Object.fromEntries(marcoCatalogFields(doc));
  assert.equal(values.nome_botanico, doc.botanicalName);
  assert.match(String(values.description), /A &amp; B/);
  assert.deepEqual(values.key_features, ['Famiglia: Asparagaceae']);
  assert.deepEqual(values.key_benefits, ['Primo', 'Secondo']);
  assert.deepEqual(values.faq, parseFaqItems({ value: JSON.stringify(values.faq) }));
  assert.equal(values.seo_title, 'Titolo manuale');
  assert.equal(values.seo_description, 'Meta accettata');
  assert.ok(!JSON.stringify(values).match(/Proposta rifiutata|url-privato|privata|Test interno/));
  const draft = initialDraft();
  draft.seoTitle = 'Manuale catalogo';
  draft.botanical.nome_comune = 'Manuale';
  const next = { ...draft, ...prepareMarcoDraftField(draft, 'faq', values.faq) };
  assert.equal(next.seoTitle, 'Manuale catalogo');
  assert.equal(next.botanical.nome_comune, 'Manuale');
  assert.equal(draft.botanical.faq, undefined);
  doc.texts['Domande frequenti (Q&A)'] += '\n\nIncompleta?';
  assert.ok(!Object.fromEntries(marcoCatalogFields(doc)).faq);
});

test('rich text Shopify viene visualizzato come paragrafi senza HTML o URL attivi', async () => {
  const { parseMultilineMetafield } = await import('../../src/components/storefront/pdpMetafields.ts');
  const root = {
    type: 'root',
    children: [{
      type: 'paragraph',
      children: [{ type: 'text', value: 'Terreno ' }, {
        type: 'link',
        url: 'https://example.invalid',
        children: [{ type: 'text', value: 'drenante' }],
      }],
    }],
  };
  assert.deepEqual(parseMultilineMetafield({ type: 'rich_text_field', value: JSON.stringify(root) }), [
    'Terreno drenante',
  ]);
  assert.deepEqual(parseMultilineMetafield({ type: 'rich_text_field', value: 'malformato' }), []);
  assert.throws(() => prepareMarcoDraftField(initialDraft(), 'price', '0'));
});

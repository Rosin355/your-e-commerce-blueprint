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

test('destinazioni distinte solo da testo revisionato e mesi riconoscibili',()=>{
  const doc=emptyMarcoDocument('Yucca gloriosa');
  doc.texts={'Misure massime':'Altezza verificata.','Attira insetti':'Visite osservate.',
    Fioritura:'Agosto, Settembre, Ottobre, Novembre','Periodo di potatura':'Gennaio - Marzo'};
  doc.generated.Fioritura='Maggio';
  const fields=Object.fromEntries(marcoCatalogFields(doc));
  assert.deepEqual(fields.periodo_di_fioritura,['Agosto','Settembre','Ottobre','Novembre']);
  assert.deepEqual(fields.periodo_ottimale_di_potatura,['Gennaio','Febbraio','Marzo']);
  assert.deepEqual(fields.special_bullets,['Misure massime: Altezza verificata.','Attira insetti: Visite osservate.']);
  assert.ok(!('periodo_di_raccolta' in fields || 'periodo_di_messa_a_dimora' in fields));
  assert.deepEqual(fields.attributi_prodotto,[{key:'Misure massime',value:'Altezza verificata.'}]);
  const draft=initialDraft();
  draft.botanical={periodo_di_fioritura:['Aprile'],nome_comune:'Manuale'};
  draft.botanicalConfirmedKeys=['periodo_di_fioritura','nome_comune'];
  const next=prepareMarcoDraftField(draft,'periodo_di_fioritura',fields.periodo_di_fioritura);
  assert.deepEqual(next.botanicalConfirmedKeys,['nome_comune']);
  assert.deepEqual(draft.botanical.periodo_di_fioritura,['Aprile']);
  doc.texts.Fioritura='In estate, talvolta prima.';
  assert.ok(!('periodo_di_fioritura' in Object.fromEntries(marcoCatalogFields(doc))));
});

test('raccolta, impianto e difficoltà richiedono un valore esplicito nella sezione revisionata',()=>{
  const doc=emptyMarcoDocument('Specie di prova');
  doc.texts.Coltivazione='Difficoltà di coltivazione: Media\nMessa a dimora: Marzo - Maggio';
  doc.texts['Frutto (se presente)']='Raccolta: Agosto, Settembre';
  const fields=Object.fromEntries(marcoCatalogFields(doc));
  assert.equal(fields.difficolta_di_coltivazione,'Media');
  assert.deepEqual(fields.periodo_di_messa_a_dimora,['Marzo','Aprile','Maggio']);
  assert.deepEqual(fields.periodo_di_raccolta,['Agosto','Settembre']);
  doc.texts.Coltivazione+='\nMessa a dimora: Gennaio';
  assert.ok(!('periodo_di_messa_a_dimora' in Object.fromEntries(marcoCatalogFields(doc))));
});

test('parità PDP usa solo testi accettati e mantiene distinte le destinazioni',()=>{
 const doc=emptyMarcoDocument('Yucca gloriosa');
 doc.generated['Tipologia foglia']='Proposta in sospeso';
 doc.texts={Famiglia:'Famiglia verificata',Irrigazione:'Irrigazione verificata','Origine e habitat':'Origine verificata',
   'Cura e manutenzione':'Cura verificata',Curiosità:'Osservazione verificata'};
 const fields=Object.fromEntries(marcoCatalogFields(doc));
 assert.deepEqual(fields.attributi_prodotto,[{key:'Famiglia',value:doc.texts.Famiglia}]);
 assert.equal(fields.origini_e_habitat,doc.texts['Origine e habitat']);
 assert.equal(fields.care_info,doc.texts['Cura e manutenzione']);
 assert.match(String(fields.come_prendersene_cura),/Irrigazione verificata/);
 assert.equal(fields.curiosita,doc.texts.Curiosità);
 assert.equal(fields.conosci_meglio_la_tua_pianta,'Famiglia: Famiglia verificata');
 assert.ok(!JSON.stringify(fields).includes('in sospeso'));
});

test('un originale AI senza citazioni verificabili non genera specifiche rapide',()=>{
 const doc=emptyMarcoDocument('Yucca gloriosa');
 doc.generated.Temperature=doc.texts.Temperature='Temperatura da controllare';
 assert.equal(Object.fromEntries(marcoCatalogFields(doc)).attributi_prodotto,undefined);
});

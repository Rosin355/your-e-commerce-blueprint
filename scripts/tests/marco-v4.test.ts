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
  sourceNotes, recordedSourcesCurrent, commercialName, titleSuggestion,
} from '../../src/adminv2/lib/marcoWorkspace.ts';
import { marcoSyncItems } from '../../src/adminv2/lib/marcoSync.ts';
import type { AdminContext, AdminField } from '../../src/adminv2/lib/adminApi';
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

function syncFixture() {
  const document = emptyMarcoDocument('Rosa Maizner Fastnacht');
  document.texts['Descrizione breve'] = 'Rosa profumata.';
  document.texts.Fioritura = 'Luglio';
  const context = {
    canSync:true,canWrite:true,ordinaryCatalog:true,editableFieldKeys:['short_description','periodo_di_fioritura'],
  } as AdminContext;
  const field = {
    key:'short_description', editorType:'textarea', dataType:'text', value:'Testo precedente.',
    version:3, reviewStatus:'approved', shopifyBaselineHash:'baseline', shopifyDestination:'custom.short_intro',
    shopifyLiveValue:'Testo precedente.', shopifySyncAllowed:true, shopifySyncSupported:true,
    syncState:'SYNCED', capabilities:{canUpdate:true,currentValueExists:true},
  } as AdminField;
  const row = {revision:3,state:'ready' as const,document};
  return {context,field,row,plan:()=>marcoSyncItems([field],context,[],row)};
}

test('V4 · proiezione usa solo i valori editoriali salvati, rispetta permessi e protezioni',()=>{
  const {context,field,row,plan}=syncFixture();
  assert.equal(plan()[0].change.value,'Rosa profumata.');
  for(const patch of [
    {locked:true},{manualOnly:true},{publishBlocked:true},{publishable:false},
    {shopifySyncSupported:false},{shopifySyncAllowed:false},{shopifyDestination:null},
    {expectedUpdateVersion:4},{shopifyBaselineHash:''},{syncState:'SYNC_ERROR' as const},
    {capabilities:{...field.capabilities,canUpdate:false}},
    {shopifyLiveValue:'Rosa profumata.'},
  ]) assert.deepEqual(marcoSyncItems([{...field,...patch}],context,[],row),[]);
  for(const patch of [{canWrite:false},{canSync:false},{ordinaryCatalog:false},{editableFieldKeys:[]}])
    assert.deepEqual(marcoSyncItems([field],{...context,...patch},[],row),[]);
  row.document.generated['Descrizione breve']='Proposta scartata';
  for(const invalid of ['','   ','<p>HTML</p>','x'.repeat(321)]){
    row.document.texts['Descrizione breve']=invalid;
    assert.deepEqual(plan(),[]);
  }
});

test('V4 · calendario manuale, CSV equivalente escluso e mesi ancora assenti inviabili',()=>{
  const {context,field,row}=syncFixture();
  Object.assign(field,{key:'periodo_di_fioritura',shopifyDestination:'custom.periodo_di_fioritura',
    editorType:'month_multiselect',value:['Maggio','Giugno'],manualOnly:true,syncState:'PENDING_SYNC'});
  const manual={field,send:true,change:{value:field.value,version:3,revision:3,hash:field.shopifyBaselineHash}};
  const plan=()=>marcoSyncItems([field],context,[manual],row);
  for (const live of ['Giugno, Maggio',['Giugno','Maggio'],'["Maggio","Giugno"]']) {
    field.shopifyLiveValue=live;
    assert.deepEqual(plan(),[]);
  }
  for(const live of [null,[],['Marzo']]){
    field.shopifyLiveValue=live;
    assert.deepEqual(plan()[0].change.value,['Maggio','Giugno']);
  }
  field.syncState='SYNCED';
  assert.deepEqual(marcoSyncItems([field],context,[],row),[]);
});

test('V4 · il primo valore richiede versione zero esplicita, grant e baseline',()=>{
  const {field,plan}=syncFixture();
  field.capabilities.currentValueExists=false;
  field.version=null;
  field.value=null;
  assert.deepEqual(plan(),[]);
  field.expectedUpdateVersion=0;
  assert.equal(plan()[0].change.version,0);
  assert.equal(plan()[0].change.hash,'baseline');
});

test('Preparazione · suggerimento prudente, senza il formato commerciale',()=>{
  assert.equal(titleSuggestion('Hydrangea Paniculata Mega Mindy - Ortensia'),"Hydrangea paniculata 'Mega Mindy'");
  for(const name of ['Mix di rose','Hydrangea Paniculata - Ibisco','Offerta estiva','Ortensia OG_118838',
    'Hydrangea paniculata 25 cm','Hydrangea paniculata + Rosa','Vaso grande in offerta']) {
    assert.equal(titleSuggestion(name),'');
  }
  for(const name of ['OG_118838','Hibiscus Ø18','Vaso grande','Altezza pianta','Prezzo in offerta']) {
    assert.equal(commercialName(name),true);
  }
});
test('Preparazione · deduplica fra appunti e fonti senza riscrivere il testo del vivaio',()=>{
  const existing='  Irrigare al mattino.  \n\nTenere in ombra.';
  const source={label:'Descrizione',origin:'Catalogo Admin',text:'irrigare  al mattino.\nFoglie verdi.'};
  const notes=sourceNotes(existing,[source,{...source,label:'Altra fonte'}]);
  assert.equal(notes,existing+'\n[Catalogo Admin · Descrizione] Foglie verdi.');
  assert.equal(sourceNotes(notes,[source]),notes);
});
test('Preparazione · raccomandazioni solo per descrizioni approvate e coerenti',()=>{
  const field={key:'description',label:'Descrizione',value:'Fiori bianchi.',shopifyLiveValue:'Fiori bianchi.',
    syncState:'SYNCED',origin:'manual',reviewStatus:'approved',capabilities:{currentValueExists:true,canUpdate:true}} as AdminField;
  const rec=(f:AdminField,verified=true)=>catalogEvidence([f],['description'],verified,s=>s)[0]?.recommended;
  assert.equal(rec(field),true);
  assert.equal(rec(field,false),false);
  assert.equal(rec({...field,origin:'ai'}),false);
  assert.equal(rec({...field,publishBlocked:true}),false);
  assert.equal(rec({...field,shopifyLiveValue:'Fiori rosa.'}),false);
});

test('Preparazione · alla riapertura una fonte cambiata o rimossa richiede una nuova conferma',()=>{
  const source={label:'Descrizione breve',origin:'Catalogo Admin',text:'Fiori bianchi.'};
  const notes=sourceNotes('Appunto manuale.',[source]);
  assert.ok(recordedSourcesCurrent(notes,[source]));
  assert.ok(!recordedSourcesCurrent(notes,[{...source,text:'Fiori rosa.'}]));
  assert.ok(!recordedSourcesCurrent(notes,[]));
  assert.ok(recordedSourcesCurrent('Appunto manuale.',[]));
});

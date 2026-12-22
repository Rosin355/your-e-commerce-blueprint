import { plantReminder } from '../../src/adminv2/lib/plantReminder';
import { strict as assert } from 'node:assert';
import { test, before } from 'node:test';
import { JSDOM } from 'jsdom';
import { detailParts, plantLayout } from '../../src/components/storefront/plantLayout';
import { detailCaption, detailConflict, detailPhoto } from '../../src/lib/botanicalPhotos';

before(() => {
  const {window} = new JSDOM('');
  Object.assign(globalThis, {document:window.document, Element:window.Element});
});

const chapter = (key: string, value: string) => '<h3><strong>'+key+'</strong></h3><p>'+value+'</p>';
test('specifiche, note e varianti restano integre, solo foglia e fiore cambiano posizione', () => {
  const attrs = [
    {key:'Tipologia foglia',value:'Lanceolata'},
    {key:'Dettagli del fiore',value:'Rosa'},
    {key:'Ibridatore',value:'Vivaio'},
    {key:'Famiglia',value:'X'},
    {key:'Utilizzo',value:'Vaso'},
    {key:'Nota libera',value:'nota 1\nnota 2'},
  ];
  const original = JSON.stringify(attrs);
  const x = plantLayout('<p>Inizio</p>'+chapter('Dettagli fiore','Rosa intenso'),attrs,'Media');
  assert.equal(JSON.stringify(attrs),original);
  assert.deepEqual(x.details, {leaf:['Lanceolata'],flower:['Rosa','Rosa intenso'],bloom:[]});
  assert.deepEqual(x.specs.map(r => r.value), ['Vaso','Media','X','Vivaio','nota 1\nnota 2']);
});
test('nessuna difficoltà inventata e nessun dato botanico artificiale sugli accessori', () => {
  assert.deepEqual(plantLayout('',[],null).specs,[]);
  for (const grade of ['Facile','Media','Difficile']) {
    assert.equal(plantLayout('',[],grade).specs[0].value,grade);
  }
});
test('testo libero, HTML misto, link, elenchi e capitoli sconosciuti rimangono accessibili', () => {
  const html='<p>Prima</p><p>Seconda</p>'+chapter('Irrigazione','Prima <a href="/abc">leggi</a>')+
    '<ol><li>Voce</li></ol>'+chapter('Non standard','Dettaglio');
  const x = plantLayout(html,[],null);
  assert.equal(x.intro+x.more,html);
  assert.equal(x.care.length,0);
});
test('paragrafi multipli, avvertenze e fioritura mantengono le singole informazioni', () => {
  const x=plantLayout(chapter('Tossicità','Nota')+chapter('Irrigazione','Uno')+'<p>Due</p>'+
    chapter('Fioritura','Estate')+chapter('Tipologia foglia','Fitta'),[],null);
  assert.deepEqual(x.care.map(row=>row.value),['Uno\nDue','Nota']);
  assert.deepEqual(x.details,{leaf:['Fitta'],flower:[],bloom:['Estate']});
  assert.equal(x.intro+x.more,'');
});
test('la scelta di Marco segue la foto, indipendentemente da posizione e nome del file', () => {
  const leaf = {node:{altText:detailCaption('leaf','Abelia in estate'),url:'one'}};
  const flower = {node:{altText:detailCaption('flower','Abelia a fiore rosa'),url:'two'}};
  assert.equal(detailPhoto([flower,leaf],'leaf'),leaf.node);
  assert.equal(detailPhoto([leaf,flower],'flower'),flower.node);
  assert.equal(detailCaption('','Foto esistente'),'Foto esistente');
});
test('foto non assegnate, rimosse, duplicate o senza descrizione lasciano spazio all’icona', () => {
  const leaf={node:{altText:detailCaption('leaf','Margine'),url:'leaf'}};
  for (const photos of [[],[leaf,leaf],[{node:{altText:'Foglia e fiore',url:'leaf'}}],
    [{node:{altText:null,url:'leaf'}}],[{node:{altText:detailCaption('leaf','  '),url:'leaf'}}]]) {
    assert.equal(detailPhoto(photos,'leaf'),undefined);
  }
  assert.equal(detailPhoto([leaf],'flower'),undefined);
});

test('il dettaglio si ferma a frase conclusa, anche per le etichette ravvicinate', () => {
  const line = 'Forma e dimensioni: foglie lunghe 1.5 cm, ovate e leggermente appuntite.';
  const rest = 'Consistenza: coriacee e molto lucide.Colore stagionale: foglie verdi in estate con sfumature violacee nei mesi più freddi.';
  const [lead,more] = detailParts(line + rest);
  assert.equal(lead, line);
  assert.equal(more,' ' + rest.replace('.Colore', '. Colore'));
  const long = 'Senza interruzioni '.repeat(24);
  assert.deepEqual(detailParts(long), [long,'']);
});
test('un dettaglio già presente richiede la sostituzione esplicita', () => {
  const leaf = {alt:detailCaption('leaf','Margine')};
  assert.ok(detailConflict(detailCaption('leaf','Profilo'),[leaf]));
  assert.equal(detailConflict(detailCaption('flower','Fioritura'),[leaf]),undefined);
  assert.equal(detailConflict(leaf.alt,[]),undefined);
  assert.equal(detailConflict('Foglie in estate',[leaf]),undefined);
});

test('il negozio omette i segnaposto senza mascherare le note editoriali', () => {
  const attrs = [{key:'Utilizzo',value:' Da  CONFERMARE '}, {key:'Altezza',value:' '},
    {key:'Dettagli del fiore',value:'Da confermare'}, {key:'Nota',value:'Periodo da confermare in zona montana'}];
  const before = JSON.stringify(attrs);
  const x = plantLayout('',attrs,'Da confermare');
  assert.deepEqual(x.specs,[attrs[3]]);
  assert.deepEqual(x.details.flower,[]);
  assert.equal(JSON.stringify(attrs),before);
  assert.deepEqual(plantLayout('',[{key:'Utilizzo',value:'Vaso'}],null).specs, [{key:'Utilizzo',value:'Vaso'}]);
});
test('i promemoria di utilizzo e difficoltà restano in Admin finché manca il valore', () => {
  for (const empty of [null,undefined,'',' Da confermare ']) {
    assert.equal(plantReminder('difficolta_di_coltivazione',empty),'Difficoltà di coltivazione');
  }
  assert.equal(plantReminder('attributi_prodotto', [{key:'Famiglia',value:'X'}]), 'Utilizzo');
  assert.equal(plantReminder('attributi_prodotto', '[{"key":"Utilizzo","value":"Bordura"}]'), null);
  assert.equal(plantReminder('difficolta_di_coltivazione','Media'),null);
  assert.equal(plantReminder('faq',null),null);
});

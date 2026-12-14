import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { factsFromText } from '../../supabase/functions/_shared/admin-ai-facts.ts';
import { analyzeFacts } from '../../supabase/functions/_shared/admin-ai-evidence.ts';
import { allMarcoFields, emptyMarcoDocument, isMarcoDocument, marcoSchema, speciesName } from '../../supabase/functions/_shared/marco-sheet.ts';
import { generateMarcoSheet } from '../../supabase/functions/product-admin-ai/marco-sheet.ts';

const notes = readFileSync(new URL('../../docs/release/editor-botanico-marco/c2/appunti-woodbridge.txt', import.meta.url), 'utf8').trim();
const name = "Hibiscus syriacus 'Woodbridge'";
const history = JSON.parse(readFileSync(new URL('./fixtures/woodbridge-2026-12-14.json', import.meta.url),'utf8'));
const rows = factsFromText(notes,true,64);
const facts = analyzeFacts(rows);
const original = analyzeFacts(factsFromText(history.notes,true,64));

test('Appunti privati · riferimento, ambito e indice restano associati fino alla riapertura', async () => {
  const doc = {...emptyMarcoDocument('Prova privata',notes), botanicalName:name};
  assert.ok(isMarcoDocument(doc));
  assert.equal(speciesName(doc),name);
  assert.doesNotMatch(notes,/tossic|velen|sicuro|consegna|spediz|prezzo|vaso|cm\b|https?:|@/i);
  assert.ok(facts.length > original.length);
  const links = [1,1,2,2,2,2,2,9,9,10,10,10,11,11,11,11,12,15,15];
  assert.equal(facts.length,links.length);
  for (const [i,f] of facts.entries()) {
    assert.equal(f.exclusion, undefined);
    assert.deepEqual([f.row,f.atom,f.text],[i,i,notes.split('\n')[i]]);
    const source = links[i];
    assert.ok(original[source].text);
    const scope = [1,15].includes(source) ? 'specie' : i===2 ? 'cultivar' : 'cultivar Woodbridge';
    assert.ok(f.text.startsWith('[OG-R2-A'+String(source).padStart(2,'0')+' | '+scope+'] '));
  }
  let calls = 0;
  const result = await generateMarcoSheet(speciesName(doc),rows,undefined,'',async prompt => {
    calls++;
    const input = JSON.parse(prompt.user);
    assert.equal(input.nome,name);
    assert.deepEqual(input.sezioni,allMarcoFields);
    assert.deepEqual(input.fonti,facts.map(f=>({index:f.atom,text:f.text})));
    const bound = Buffer.byteLength(JSON.stringify([prompt,marcoSchema(undefined,true)]))+1024;
    console.log({bound,reservation:bound+2000,atoms:facts.length});
    const value = Object.fromEntries(allMarcoFields.map(key=>[key,{text:'',atoms:[] as number[]}]));
    value.Irrigazione = {text:'Irrigazione regolare in estate.',atoms:[17]};
    value['Dettagli del fiore'] = {text:'Fiori grandi a imbuto.',atoms:[3,4]};
    return {value,provider:'lovable',model:'offline',usageTokens:null};
  },'C',true);
  assert.equal(calls,1);
  const restored = JSON.parse(JSON.stringify({...doc, citations:result.citations, evidence:result.evidence,
    texts:{Irrigazione:result.texts.Irrigazione},generated:{Irrigazione:result.generated.Irrigazione}}));
  assert.ok(isMarcoDocument(restored));
  for (const key of ['Irrigazione','Dettagli del fiore']) {
    assert.deepEqual(restored.evidence[key],restored.citations[key].map((id:number)=>rows[id]));
  }
  assert.deepEqual(restored.citations.Irrigazione,[17]);
  assert.deepEqual(restored.citations['Dettagli del fiore'],[3,4]);
});

// Size probe only. No model output, assertions or citations for publication.
test('Capienza · JSON 20+4 con più evidenze dello storico e tre coppie FAQ', () => {
  const size = (value:unknown) => Buffer.byteLength(JSON.stringify({suggested_value:value}));
  const words = Object.values<{text:string}>(history.proposals).flatMap(f=>f.text.split(/\s+/).filter(Boolean));
  const filler = (n:number,offset:number) => Array.from({length:n},(_,i)=>words[(offset+i)%words.length]).join(' ');
  for (const verbose of [false,true]) {
    const value = Object.fromEntries(allMarcoFields.map((key,i)=>{
      const text = i===19 ? Array.from({length:3},(_,j)=>'Quando?\n'+filler(18,j*18)).join('\n\n')
        : i===20 ? name : i===21 ? 'Ibisco di Siria per il giardino e le siepi fiorite.'
        : i===22 ? 'ibisco, Woodbridge' : i===23 ? 'hibiscus-syriacus-woodbridge'
        : filler(i===1 ? (verbose?400:125) : i===0 ? 30 : (verbose?32:15),i*12);
      return [key,{text,atoms:[i%facts.length,(i+1)%facts.length]}];
    }));
    assert.equal(new Set(Object.values(value).flatMap(v=>v.atoms)).size,facts.length);
    const count = Object.values(value).reduce((n,v)=>n+v.text.split(/\s+/).length,0);
    const bytes = size(value), estimate = Math.ceil(bytes*1407/size(history.proposals));
    console.log({verbose,count,bytes,estimate});
    if (verbose) assert.ok(estimate>2000);
    else {
      assert.ok(count>=450 && count<=550);
      assert.ok(estimate<2000);
    }
  }
});

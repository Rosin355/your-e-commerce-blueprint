import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { prepareForReview, woodbridge, target } from '../offline/editor-qualita/botanical-context.ts';
import { test } from 'node:test';
import { factsFromText } from '../../supabase/functions/_shared/admin-ai-facts.ts';
import { analyzeFacts, unsupportedSection } from '../../supabase/functions/_shared/admin-ai-evidence.ts';
import { allMarcoFields, marcoSchema } from '../../supabase/functions/_shared/marco-sheet.ts';
import { generateMarcoSheet, marcoPromptC1, marcoPromptC } from '../../supabase/functions/product-admin-ai/marco-sheet.ts';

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
  assert.equal(result.promptRevision, 'C.2');
  assert.deepEqual(result.sourceWarnings, []);
  assert.doesNotMatch(result.warnings.Irrigazione!, /Polarità|Negazione/);
  assert.doesNotMatch(result.warnings['Cura e manutenzione']!, /Polarità|Negazione/);
  assert.equal(result.assessments['Domande frequenti (Q&A)']?.issues.filter(i => i.claim.endsWith('?')).length, 0);
  assert.equal(result.assessments['Domande frequenti (Q&A)']?.issues.length, 3);
  assert.ok(result.assessments['Origine e habitat']?.issues.some(i=>i.kind === 'FIELD'));
  assert.ok(result.assessments.seo_title?.issues.some(i=>i.kind === 'FORMAT'));
  assert.match(result.warnings.seo_title!, /Abbreviare/);
  assert.match(result.warnings.seo_keywords!, /deduplicare/);
});

test('Woodbridge · risolve la falsa incompatibilità e conserva i conflitti reali', () => {
  const facts = analyzeFacts(rows);
  assert.equal(facts[5].exclusion, undefined);
  assert.match(facts[5].text, /vaso da 24cm.*altezza di circa 50cm/);
  const separate = analyzeFacts(['Vaso da 24 cm.', 'Altezza della pianta circa 50 cm.']);
  assert.ok(separate.every(f => !f.exclusion));
  const real = analyzeFacts(['Altezza massima 2 m.', 'Altezza massima 5 m.']);
  assert.ok(real.every(f => f.exclusion === 'contradictory'));
});

test('Woodbridge · confronta le composizioni B e C.2 senza cambiare il limite', async () => {

  const maxOutput = 2000;
  const sizes: number[] = [];
  for (const variant of ['B', 'C'] as const) {
    await generateMarcoSheet(fixture.name, rows, undefined, '', async prompt => {
      assert.equal(prompt.system.includes(marcoPromptC),variant === 'C');
      assert.ok(!prompt.system.includes(marcoPromptC1));
      const serialized = JSON.stringify([prompt, marcoSchema(undefined, true)]);
      sizes.push(Buffer.byteLength(serialized, 'utf8') + 1024 + maxOutput);
      return { value: fixture.proposals, provider: 'lovable', model: 'offline', usageTokens: null };
    }, variant, true);
  }
  assert.deepEqual(sizes, [15991, 17616]);
});

test('misure separate per organo, asse, contesto e fase anche nello stesso enunciato', () => {
  const values = ['Vaso da 24 cm con altezza alla consegna 50 cm.',
    'Altezza adulta 2 m e larghezza adulta 1,5 m.', 'Diametro del fiore 10 cm.'];
  assert.ok(analyzeFacts(['In vaso la pianta raggiunge 1 m, in piena terra raggiunge 3 m.']).every(f=>!f.exclusion));
  assert.ok(analyzeFacts(values).every(f=>!f.exclusion));
  assert.ok(analyzeFacts(['Altezza adulta 1,5–2,5 m.', 'Altezza adulta 2 m.']).every(f=>!f.exclusion));
  for (const prefix of ['Altezza adulta','Larghezza adulta','Altezza alla consegna','Diametro del fiore','Vaso da']) {
    assert.ok(analyzeFacts([prefix+' 20 cm.', prefix+' 30 cm.']).every(f=>f.exclusion==='contradictory'),prefix);
  }
  for(const claim of ['Altezza adulta 50 cm.', 'Altezza adulta 24 cm.', 'Altezza adulta 1,5 m.', 'Altezza adulta 10 cm.']) {
    assert.match(unsupportedSection(claim, analyzeFacts(values))!, /Misura/);
  }
});

test('la negazione resta sulla proprietà e non elimina i rischi', () => {
  const sources = analyzeFacts(rows);
  for (const claim of ['Irrigazione regolare durante l’estate.', 'Concimazione organica in primavera.'])
    assert.equal(unsupportedSection(claim,[sources[15]]),undefined);
  for (const term of ['irrigazione','concimazione']) {
    assert.ok(unsupportedSection('Richiede '+term+'.', analyzeFacts(['Non richiede '+term+'.'])));
    assert.ok(unsupportedSection('Non richiede '+term+'.', analyzeFacts(['Richiede '+term+'.'])));
  }
  assert.ok(unsupportedSection('La pianta è tossica.',analyzeFacts(['La pianta non è tossica.'])));
});

test('FAQ distingue domande, presupposti, risposte e formato', async () => {
  const key = 'Domande frequenti (Q&A)';
  async function check(text:string) {
    const result = await generateMarcoSheet(fixture.name,['I fiori sono rosa.'],key,'',async()=>({
      value:{[key]:{text,atoms:[0]}},model:'offline',provider:'lovable',usageTokens:null
    }), 'C');
    assert.equal(result.generated[key],text);
    return result.assessments[key]!;
  }
  assert.equal((await check('Quando fiorisce?\nI fiori sono rosa.')).issues.some(i=>i.claim.endsWith('?')),false);
  assert.equal((await check('Di che colore sono i fiori?\nI fiori sono rosa.')).status,'SUPPORTED');
  assert.ok((await check('Quando fiorisce?\nI fiori sono rosa.')).issues.some(i=>i.kind==='FIELD'));
  await assert.rejects(check('Qual è il formato?\nVaso da 24 cm.'));
  assert.ok((await check('Perché i fiori sono blu?\nI fiori sono rosa.')).issues.some(i=>i.claim.endsWith('?')));
  assert.ok((await check('È sicura per i gatti?\nSì.')).issues.some(i=>i.kind==='SAFETY'));
  assert.ok((await check('Quando fiorisce?\nI fiori sono tossici.')).issues.some(i=>i.kind==='SAFETY'));
  assert.ok((await check('Quando fiorisce?')).issues.some(i=>i.kind==='FORMAT'));
});

test('dossier locale separa cultivar, specie, esemplare, proprietà discordanti e fonti riservate', () => {
  const result = prepareForReview(target,woodbridge);
  assert.equal(result.conflicts.length,0);
  assert.equal(result.review.length,12);
  assert.ok(result.review.every(f=>f.source.use==='review-only' && f.source.reference.startsWith('https://')));
  assert.deepEqual(result.withheld.map(f=>f.reliability), ['restricted','nursery','nursery','unverified']);
  const other = prepareForReview({...target,cultivar:'Altra'},woodbridge);
  assert.ok(other.review.every(f=>f.scope==='species'));
  assert.equal(prepareForReview({...target,species:'Altra'},woodbridge).review.length,0);
  assert.equal(prepareForReview(target,[...woodbridge,{...woodbridge[3],value:'9'}]).conflicts.length,2);
});

test('capienza indicativa del JSON completo, senza interrogare un tokenizer remoto', () => {
  // Stress data: repeat known text only to vary payload size. Never use as botanical evidence.
  const baseline = Buffer.byteLength(JSON.stringify({suggested_value:fixture.proposals}));
  const words = Object.values<{text:string}>(fixture.proposals).flatMap(f=>f.text.split(/\s+/).filter(Boolean));
  const size = (long:number, short:number) => {
    const proposals = structuredClone(fixture.proposals);
    for(const key of allMarcoFields.slice(0,20)) {
      const length = key === allMarcoFields[1] ? long : key === allMarcoFields[19] ? 75 : short;
      proposals[key] = {text:Array.from({length},(_,i)=>words[i%words.length]).join(' '),atoms:[1,2]};
    }
    const bytes=Buffer.byteLength(JSON.stringify({suggested_value:proposals}));
    return {bytes, indicative:Math.ceil(bytes*1407/baseline)};
  };
  const compact=size(125,15), rich=size(400,32);
  console.log({baseline,compact,rich});
  assert.ok(compact.indicative < 2000);
  assert.ok(rich.indicative > 2000);
});

import { compare, sameOthers } from './comparison.ts';
import { firstDraft, previewAccepted, propose, simulate, words } from './experiment.ts';
import { sectionMetrics } from './metrics.ts';
import {
  approved,
  fixtureResponse,
  long,
  marcoHeadings,
  type Prompt,
  stressNumber,
  stressSafety,
  type UserInput,
  variant,
} from './responses.ts';
import { type Fact, facts, sources, topics, unverified } from './yucca.ts';

function assert(ok: unknown, detail = 'Asserzione fallita'): asserts ok {
  if (!ok) throw Error(detail);
}
function equal(actual: unknown, expected: unknown) {
  assert(JSON.stringify(actual) === JSON.stringify(expected), 'Valore inatteso');
}
async function rejects(fn: () => unknown, contains: string) {
  try {
    await fn();
  } catch (e) {
    assert(
      e instanceof Error && e.message.includes(contains),
      'Errore inatteso: ' + (e instanceof Error ? e.message : 'sconosciuto'),
    );
    return;
  }
  throw Error('Manca il rifiuto atteso: ' + contains);
}
const limited = facts.filter((f) => f.limited);
function extra(text: string): Fact {
  return { id: 'control', text, source: 'rhs', limited: false };
}
async function setup() {
  const initial = await simulate(facts);
  const draft = { id: 'fixture', revision: 2, doc: firstDraft(initial, facts) };
  return { initial, draft };
}

Deno.test('fonti, rubrica e annotazioni hanno identificativi risolvibili', () => {
  equal(new Set(facts.map((f) => f.id)).size, 28);
  equal(new Set(facts.map((f) => f.text)).size, 28);
  equal(limited.length, 11);
  equal(Object.keys(topics), marcoHeadings);
  for (const f of facts) assert(sources[f.source][1].startsWith('https://'));
  const all = new Set(facts.map((f) => f.id));
  for (const ids of [...Object.values(topics), ...approved.values()]) {
    assert(ids.length && ids.every((id) => all.has(id)));
  }
  for (const f of unverified) assert(!facts.some((a) => a.text === f.missing));
});

Deno.test('80 sezioni con parole, omissioni, scarti, copertura e integrità riproducibili', async () => {
  const runs = await compare();
  equal(runs.map((r) => [r.simulatedCalls, r.coverage, r.longWords, r.available, r.used]), [
    [1, 10, 29, 11, 10],
    [1, 20, 29, 28, 21],
    [1, 20, 369, 28, 24],
    [2, 20, 369, 28, 24],
  ]);
  for (const r of runs) {
    equal(r.sections.map((s) => s.heading), marcoHeadings);
    equal(r.modelWords, r.keptWords + r.removedWords);
    equal(r.coverage + r.missingKeys + r.empty + r.fullRemoval, 20);
    assert(
      r.sections.every((s) => s.modelWords === s.keptWords + s.removedWords && s.invalidCitations === 0),
    );
    equal(r.unsupportedKept, 0);
    equal(r.tokenUsage, 'NOT_MEASURED');
  }
  equal(runs[0].fullRemoval, 1);
  equal(runs[0].partialRemoval, 1);
  equal(runs[1].repeatedParagraphs, 1);
  equal(runs[3].totalModelWordsAcrossPasses, 605);
  assert(runs[3].manualEditsPreserved === true && runs[3].otherSectionsUnchanged === true);
});

Deno.test('A/B/C/D usano il prompt serializzato, le stesse fonti ricche e i contratti di 20 o una sezione', async () => {
  const prompts: Prompt[] = [];
  const capture = (p: Prompt) => {
    prompts.push(p);
    return fixtureResponse(p);
  };
  await simulate(limited, { respond: capture });
  const baseline = await simulate(facts, { respond: capture });
  await simulate(facts, { extended: true, respond: capture });
  const draft = { id: 'fixture', revision: 2, doc: firstDraft(baseline, facts) };
  await propose(baseline, facts, draft, true, capture);
  equal(prompts.length, 4);
  const [a, b, c, d] = prompts;
  equal(a.system, b.system);
  assert(
    !b.system.includes(variant) && c.system === b.system + '\n\n' + variant &&
      d.system.includes(variant),
  );
  const [ai, bi, ci, di] = prompts.map((p) => JSON.parse(p.user) as UserInput);
  equal(ai.fonti.length, 11);
  equal(bi.fonti.length, 28);
  equal(bi, ci);
  equal(di.fonti, ci.fonti);
  equal(di.primaScheda, baseline.sheet.texts);
  equal(di.versionePrecedente, baseline.sheet.texts[long]);
  equal(ci.sezioni, marcoHeadings);
  equal(di.sezioni, [long]);
  assert(!('seo' in di));
});

Deno.test('fonti scarse ammettono una lunga breve anche con il prompt sperimentale', async () => {
  const r = await simulate(limited, { extended: true });
  equal(words(r.sheet.texts[long]), 29);
  equal((await sectionMetrics('Famiglia', r)).providerStatus, 'MISSING_KEY');
  equal((await sectionMetrics('Irrigazione', r)).providerStatus, 'EMPTY_TEXT');
  equal((await sectionMetrics('Tossicità', r)).removedScope, 'FULL');
});

Deno.test('input vuoto e famiglie reciprocamente incompatibili bloccano il trasporto', async () => {
  let calls = 0;
  const respond = (p: Prompt) => {
    calls++;
    return fixtureResponse(p);
  };
  await rejects(() => simulate([], { respond }), 'Inserisci');
  const conflict = [
    extra('La famiglia botanica è Rosaceae.'),
    extra('La famiglia botanica è Asparagaceae.'),
  ];
  await rejects(() => simulate(conflict, { respond }), 'Controlla');
  equal(calls, 0);
  const one = await simulate([...conflict, facts[0], extra('Il prezzo è di 99 euro.')], { respond });
  equal(one.sources.map((s) => s.text), [facts[0].text]);
  assert(one.sheet.sourceWarnings.some((w) => w.includes('famiglie diverse')));
  equal(calls, 1);
});

Deno.test('risposta parziale, citazioni non valide, scarto numerico e dipendenza anaforica', async () => {
  const valid = facts.find((f) => f.id === 'blade')!;
  const suffix = 'Inoltre questa caratteristica si osserva sulle foglie.';
  const r = await simulate(facts, {
    respond: (p) => {
      const data: UserInput = JSON.parse(p.user);
      const i = data.fonti.find((s) => s.text === valid.text)!.index;
      return { [long]: { text: [valid.text, stressNumber, suffix].join(' '), atoms: [i, i, 999] } };
    },
  });
  const m = await sectionMetrics(long, r);
  equal(m.state, 'VALIDATOR_REMOVED');
  equal(m.removedScope, 'PARTIAL');
  equal(m.citedFacts, 1);
  equal(m.invalidCitations, 1);
  equal(m.usedFacts, 1);
  equal(m.keptWords, words(valid.text));
  assert(m.issues.some((i) => i.sentence === 2 && i.removed && i.code.includes('Numero')));
  assert(m.issues.some((i) => i.sentence === 3 && i.removed && i.code.includes('precedente')));
  equal((await sectionMetrics('Temperature', r)).state, 'MODEL_OMITTED');
});

Deno.test('sicurezza non documentata esclusa, fatto documentato sulla tossicità preservato', async () => {
  const a = await simulate(limited);
  const b = await simulate(facts);
  const m = await sectionMetrics('Tossicità', a);
  equal(a.raw['Tossicità']?.text, stressSafety);
  equal(m.keptWords, 0);
  assert(m.issues.some((i) => i.code.includes('sicurezza') && i.removed));
  equal(b.sheet.texts['Tossicità'], facts.find((f) => f.id === 'pets')!.text);
});

Deno.test('finish_reason=length arresta la singola risposta senza retry', async () => {
  let calls = 0;
  await rejects(() =>
    simulate(facts, {
      finish: 'length',
      respond: (p) => {
        calls++;
        return fixtureResponse(p);
      },
    }), 'limite di lunghezza');
  equal(calls, 1);
});

Deno.test('seconda fase disattivata, correzione umana al target o fonti diverse prima della richiesta', async () => {
  const { initial, draft } = await setup();
  const fail = () => {
    throw Error('Chiamata inattesa');
  };
  equal(await propose(initial, facts, draft, false, fail), undefined);
  const modified = structuredClone(draft);
  modified.doc.texts[long] = 'Appunto manuale sintetico.';
  await rejects(() => propose(initial, facts, modified, true, fail), 'BASE_CHANGED');
  const other = await simulate(limited);
  await rejects(() => propose(other, facts, draft, true, fail), 'SOURCES_CHANGED');
});

Deno.test('accettazione esplicita solo in anteprima, bozza recuperabile, altre 19 sezioni e SEO integre', async () => {
  const { initial, draft } = await setup();
  draft.doc.texts.Irrigazione = 'Correzione manuale sintetica.';
  draft.doc.seo.description = 'Meta descrizione manuale sintetica.';
  const original = structuredClone(draft);
  const proposal = await propose(initial, facts, draft, true);
  assert(proposal);
  equal(draft, original);
  assert(previewAccepted(proposal, draft, false) === draft);
  const preview = previewAccepted(proposal, draft, true);
  equal(draft, original);
  equal(preview.revision, draft.revision);
  equal(preview.doc.seo, original.doc.seo);
  assert(preview.doc.texts[long] !== draft.doc.texts[long] && sameOthers(preview.doc, draft.doc));
  for (const change of ['id', 'revision', 'target', 'seo', 'notes', 'other']) {
    const changed = structuredClone(draft);
    if (change === 'id') changed.id += '-other';
    if (change === 'revision') changed.revision++;
    if (change === 'target') changed.doc.texts[long] += ' Correzione.';
    if (change === 'seo') changed.doc.seo.title += ' Correzione.';
    if (change === 'notes') changed.doc.notes += ' Correzione.';
    if (change === 'other') changed.doc.texts.Famiglia += ' Correzione.';
    await rejects(() => previewAccepted(proposal, changed, true), 'DRAFT_CHANGED');
  }
});

Deno.test('nessuna accettazione di prosa nuova senza supporto, citazioni scorrette o scarti parziali', async () => {
  const { initial, draft } = await setup();
  const build = async (text: string, atoms: number[]) => {
    const proposal = await propose(initial, facts, draft, true, () => ({ [long]: { text, atoms } }));
    assert(proposal);
    return proposal;
  };
  const id = initial.sources.find((s) => s.text === facts[0].text)!.index;
  const unknown = await build('Le rosette della pianta sono viola.', [id]);
  const m = await sectionMetrics(long, unknown.run);
  assert(m.issues.some((i) => i.code === 'NOT_MEASURED' && !i.removed));
  await rejects(() => previewAccepted(unknown, draft, true), 'UNSUPPORTED_CLAIM');
  const wrong = await build(facts[1].text, [id]);
  await rejects(() => previewAccepted(wrong, draft, true), 'UNSUPPORTED_CLAIM');
  const invalid = await build(facts[0].text, [id, 999]);
  await rejects(() => previewAccepted(invalid, draft, true), 'INVALID_CITATIONS');
  const partial = await build(facts[0].text + ' ' + stressNumber, [id]);
  await rejects(() => previewAccepted(partial, draft, true), 'PARTIAL_OR_INVALID');
});

Deno.test('seconda fase rifiuta paragrafi duplicati, copie di altre sezioni e chiavi estranee', async () => {
  const { initial, draft } = await setup();
  const duplicate = await propose(initial, facts, draft, true, (p) => {
    const r = fixtureResponse(p);
    const v = r[long]!;
    v.text += '\n\n' + v.text.split('\n\n')[0];
    return r;
  });
  assert(duplicate);
  await rejects(() => previewAccepted(duplicate, draft, true), 'DUPLICATE');
  const copied = await propose(initial, facts, draft, true, () => ({ [long]: initial.raw.Famiglia! }));
  assert(copied);
  await rejects(() => previewAccepted(copied, draft, true), 'DUPLICATE');
  await rejects(
    () =>
      propose(
        initial,
        facts,
        draft,
        true,
        (p) => ({ ...fixtureResponse(p), Famiglia: initial.raw.Famiglia }),
      ),
    'incompleta o illeggibile',
  );
});

Deno.test('runtime del banco isolato da rete, scritture, esecuzione e configurazione', () => {
  for (const name of ['net', 'write', 'run', 'env'] as const) {
    equal(Deno.permissions.querySync({ name }).state, 'denied');
  }
});

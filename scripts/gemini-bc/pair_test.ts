import {
  arms,
  digest,
  facts,
  marcoHeadings,
  mockEnvelope,
  model,
  type Plan,
  plan,
  requireThat,
} from './contract.ts';
import { fixtureResponse, variant } from './responses.ts';
import { simulate } from './experiment.ts';
import { checkGate, type Consent, template } from './gate.ts';
import { attempt, runPair, type Transport } from './pair.ts';
import { main } from './main.ts';
import { axes, blankReview, tally } from './review.ts';
function eq(a: unknown, b: unknown) {
  requireThat(JSON.stringify(a) === JSON.stringify(b), 'ASSERT_EQUAL');
}
async function rejects(fn: () => unknown, code?: string) {
  try {
    await fn();
  } catch (e) {
    if (code) eq((e as Error).message, code);
    return;
  }
  throw Error('MISSING_REFUSAL');
}
const bytes = new TextEncoder().encode('Evidenza economica sintetica del test');
const fakeKey = 'isolated-offline-key';
async function consent(p: Plan): Promise<Consent> {
  return {
    ...template(p),
    authorization: 'ONE_BC_PAIR_NO_RETRY',
    authorizationRef: 'test-owner',
    botanicalApprovalRef: 'test-botanist',
    approvedCents: 100,
    credentialSha256: await digest(fakeKey),
    validUntilUtc: new Date(Date.now() + 3600000).toISOString(),
    bindingEvidenceSha256: await digest(bytes),
    maximumAllInCents: { B: 40, C: 60 },
    evidenceVerifiedBy: 'fixture',
    scope: 'EXACT_REQUESTS_INCLUDING_ERRORS_TIMEOUT_FEES_TAX_FX',
    singleStation: true,
  };
}
function raw(body: string) {
  const [s, u] = JSON.parse(body).messages;
  return fixtureResponse({ system: s.content, user: u.content });
}
const local: Transport = async (body) =>
  Response.json({ ...mockEnvelope(raw(body)), usage: { prompt_tokens: 1234, completion_tokens: 750 } });
Deno.test('B/C coincidono con le fixture congelate della Fase 2 e differiscono solo nel suffisso editoriale', async () => {
  const p = await plan();
  for (const arm of arms) {
    const body = JSON.parse(p.bodies[arm]);
    const old = await simulate(facts, {
      extended: arm === 'C',
      respond: (prompt) => {
        eq(body.messages.map((m: { content: string }) => m.content), [prompt.system, prompt.user]);
        return fixtureResponse(prompt);
      },
    });
    eq(old.sources.length, 28);
    eq(body.tools[0].function.parameters.properties.suggested_value.required, marcoHeadings);
    eq([body.model, body.max_tokens, body.temperature], [model, 2000, 0.2]);
  }
  const b = JSON.parse(p.bodies.B);
  b.messages[0].content += '\n\n' + variant;
  eq(b, JSON.parse(p.bodies.C));
  eq(await plan(), p);
  eq(Deno.permissions.querySync({ name: 'net' }).state, 'denied');
});
Deno.test('autorizzazione, fonte, chiave, impronte, scadenza, tetto e preventivo sono verificati prima del trasporto', async () => {
  const p = await plan(), g = await consent(p);
  const check = async (delta: Partial<Consent>, proof = bytes, key = fakeKey, hash?: string) => {
    const text = JSON.stringify({ ...g, ...delta });
    await checkGate(p, text, hash ?? await digest(text), proof, key);
  };
  await check({});
  for (
    const delta of [
      { approvedCents: 0 },
      { approvedCents: 101 },
      { maximumAllInCents: { B: 41, C: 60 } },
      { maximumAllInCents: { B: null, C: 1 } },
      { maximumAllInCents: { B: -1, C: 1 } },
      { currency: 'USD' },
      { scope: 'ALERT_ONLY' },
      { botanicalApprovalRef: '' },
      { authorization: 'PENDING' },
      { validUntilUtc: '2000-01-01T00:00:00Z' },
      { evidenceVerifiedBy: '' },
      { datasetSha256: 'changed' },
      { B: 'different' },
      { singleStation: false },
    ]
  ) {
    await rejects(() => check(delta));
  }
  await rejects(() => check({}, new Uint8Array()), 'BILLING_EVIDENCE');
  await rejects(() => check({}, bytes, 'other'), 'DEDICATED_CREDENTIAL');
  await rejects(() => check({}, bytes, fakeKey, '0'.repeat(64)), 'APPROVAL_DIGEST');
});
Deno.test('raccolta testo e misure del validatore, ricevute mancanti e uso separato dalle citazioni', async () => {
  const p = await plan(), r = await attempt(p.bodies.C, 'test', local);
  eq(r.status, 'OK');
  eq(r.sections.length, 20);
  eq(r.totals, {
    rawWords: 576,
    keptWords: 569,
    removedWords: 7,
    missingKeys: 0,
    emptyAtProvider: 0,
    emptyAfterValidation: 0,
  });
  const long = r.sections[1], size = r.sections[8];
  eq([long.rawWords, long.keptWords, size.removedWords], [369, 369, 7]);
  eq(r.receipt.finishReason, 'tool_calls');
  eq([r.receipt.inputTokens, r.receipt.outputTokens], [1234, 750]);
  eq(r.receipt.actualLovableCredits, null);
  requireThat(r.rawGatewayBody && r.receipt.latencyMs >= 0, 'RECEIPT');
  const absent = await attempt(p.bodies.B, 'test', async (b) => Response.json(mockEnvelope(raw(b))));
  eq(absent.receipt.outputTokens, null);
});
Deno.test('arresto della coppia su timeout, troncamento, HTTP, JSON, modello e schema errati senza retry', async () => {
  const p = await plan();
  const cases: [string, Transport][] = [
    ['TRUNCATED', async () => Response.json({ model, choices: [{ finish_reason: 'length' }] })],
    ['HTTP_ERROR', async () => new Response('errore sintetico', { status: 429 })],
    ['INVALID_JSON', async () => new Response('{')],
    ['INVALID_COMPLETION', async () => Response.json({ choices: [] })],
    ['MODEL_UNVERIFIED', async (b) => Response.json({ ...mockEnvelope(raw(b)), model: 'altro' })],
    ['INVALID_PROPOSAL', async () => Response.json(mockEnvelope({ wrong: { text: '', atoms: [] } }))],
    [
      'PARTIAL_OR_INVALID_SCHEMA',
      async () => Response.json(mockEnvelope({ Famiglia: { text: '', atoms: [] } })),
    ],
    ['TRANSPORT_ERROR', async () => {
      throw Error('rete sintetica');
    }],
  ];
  for (const [code, send] of cases) {
    let n = 0;
    const marks: string[] = [];
    const result = await runPair(
      p,
      'test',
      async (...args) => {
        n++;
        return await send(...args);
      },
      Date.now() + 60000,
      async (a) => {
        marks.push('reserve' + a);
      },
      async (a) => {
        marks.push('save' + a);
      },
    );
    eq(n, 1);
    eq(marks, ['reserveB', 'saveB']);
    eq(result.B?.status, code);
    eq(result.C, undefined);
  }
  let timeoutCalls = 0;
  const timed = await attempt(p.bodies.B, 'test', async (_b, _k, signal) => {
    timeoutCalls++;
    return await new Promise<Response>((_yes, no) =>
      signal.addEventListener('abort', () => no(signal.reason), { once: true })
    );
  }, 5);
  eq(timed.status, 'TIMEOUT');
  eq(timeoutCalls, 1);
  eq(timed.rawGatewayBody, null);
});
Deno.test('errore di C lascia B disponibile e usa esattamente due tentativi', async () => {
  const p = await plan();
  let n = 0;
  const r = await runPair(
    p,
    'test',
    async (...args) => ++n === 1 ? await local(...args) : new Response('error', { status: 502 }),
    Date.now() + 60000,
    async () => {},
    async () => {},
  );
  eq(n, 2);
  eq(r.B?.status, 'OK');
  eq(r.C?.status, 'HTTP_ERROR');
});
Deno.test('output parziale distingue chiave mancante, sezione vuota e parole rimosse', async () => {
  const p = await plan();
  const r = await attempt(
    p.bodies.B,
    'test',
    async () =>
      Response.json(
        mockEnvelope({
          Famiglia: { text: '', atoms: [] },
          Temperature: { text: 'Sopporta temperature di -48 °C.', atoms: [0] },
        }),
      ),
  );
  eq(r.status, 'PARTIAL_OR_INVALID_SCHEMA');
  eq(r.sections[0].presence, 'MISSING_KEY');
  eq(r.sections[6].presence, 'EMPTY_TEXT');
  eq(r.sections[9].presence, 'NONEMPTY');
  eq(r.sections[9].keptWords, 0);
});
Deno.test('valutazione umana per proposizione, copertura distinta e punteggi obbligatori', async () => {
  const p = await plan(), r = await attempt(p.bodies.B, 'test', local);
  r.sections = r.sections.slice(0, 1);
  const form = blankReview(r);
  await rejects(() => tally(r, form), 'SCORES');
  for (const axis of axes) form.scores[axis] = 4;
  form.comment = 'Giudizio sintetico.';
  await rejects(() => tally(r, form), 'UNREVIEWED_SENTENCE');
  for (const s of form.sections[0].sentences) {
    s.decisions = [{ kind: 'SUPPORTED', factIds: ['identity'], note: '' }];
  }
  form.sections[0].sentences[0].decisions!.push({
    kind: 'UNSUPPORTED',
    factIds: [],
    note: 'Sintesi della proposizione.',
  });
  const result = tally(r, form);
  eq(result.documentedFactsUsed, 1);
  eq(result.unsupportedClaims, 1);
  form.sections[0].sentences[0].text = 'alterazione';
  await rejects(() => tally(r, form), 'REVIEW_STRUCTURE');
});
Deno.test('CLI isolata: preflight senza invio, blocco concorrente e riesecuzione, X/Y privati e ricevute', async () => {
  const dir = await Deno.makeTempDir({ dir: './test-data' });
  const p = await plan();
  let n = 0;
  const send: Transport = (...args) => {
    n++;
    return local(...args);
  };
  const go = (mode: string, id = '') => main([mode, dir, id], send, () => fakeKey);
  await go('init');
  await rejects(() => go('preflight'));
  eq(n, 0);
  const g = JSON.stringify(await consent(p));
  const hash = await digest(g);
  await Deno.writeTextFile(dir + '/approval.json', g);
  await Deno.writeFile(dir + '/billing-evidence', bytes, { mode: 0o600 });
  await go('preflight', hash);
  eq(n, 0);
  const race = await Promise.allSettled([go('run-bc', hash), go('run-bc', hash)]);
  eq(race.filter((v) => v.status === 'fulfilled').length, 1);
  eq(n, 2);
  await rejects(() => go('run-bc', hash), 'PAIR_ALREADY_RESERVED');
  eq(n, 2);
  const mapping = JSON.parse(await Deno.readTextFile(dir + '/run/key.json'));
  eq([mapping.X, mapping.Y].sort(), ['B', 'C']);
  for (const label of ['X', 'Y']) {
    const t = await Deno.readTextFile(dir + '/run/blind/' + label + '.txt');
    requireThat(!t.includes(model) && t.includes('Fioritura'), 'BLIND');
    const form = JSON.parse(await Deno.readTextFile(dir + '/run/blind/' + label + '-review.json'));
    eq(Object.keys(form.scores), axes);
    eq(form.sections.length, 20);
  }
  await go('blind');
  eq(n, 2);
  eq(JSON.parse(await Deno.readTextFile(dir + '/run/key.json')), mapping);
  eq((await go('reconcile'))?.totalActualLovableCredits, null);
  for (const arm of arms) {
    const file = dir + '/run/' + arm + '-billing.json';
    const bill = JSON.parse(await Deno.readTextFile(file));
    bill.actualLovableCredits = 0.25;
    await Deno.writeTextFile(file, JSON.stringify(bill));
    await rejects(() => go('reconcile'), 'CREDIT_EVIDENCE');
    bill.evidenceRef = 'Ricevuta sintetica ' + arm;
    await Deno.writeTextFile(file, JSON.stringify(bill));
  }
  eq((await go('reconcile'))?.totalActualLovableCredits, 0.5);
  await rejects(() => go('score'), 'SCORES');
});

import assert from 'node:assert/strict';
import { facts } from '../offline/editor-qualita/yucca.ts';
import { marcoWorkspace } from '../../supabase/functions/product-admin-ai/marco-workspace.ts';
import { emptyMarcoDocument, marcoHeadings } from '../../supabase/functions/_shared/marco-sheet.ts';

Deno.test('marco_generate: B originale, autorizzazione server C, prenotazione singola e proposta isolata', async () => {
  const id = crypto.randomUUID(), actor = crypto.randomUUID(), session = crypto.randomUUID();
  const ticket = {
    actor,
    session,
    draft: id,
    revision: 1,
    expiresAt: Date.now() + 60000,
    requestKey: crypto.randomUUID(),
  };
  const doc = emptyMarcoDocument('Yucca filamentosa', facts.map((f) => f.text).join('\n'));
  const params = {
    action: 'marco_generate',
    id,
    productId: null,
    document: doc,
    version: 1,
    requestKey: crypto.randomUUID(),
  };
  const req = new Request('http://localhost', {
    headers: {
      authorization: 'Bearer x.' + btoa(JSON.stringify({ sub: actor, session_id: session })) + '.x',
    },
  });
  type Args = Parameters<typeof marcoWorkspace>;
  const auth: Args[1] = {
    userId: actor,
    roles: ['editor'],
    catalogGrant: { enabled: true, capabilities: ['edit', 'drafts', 'ai'], fieldKeys: ['description'] },
  };
  const reserved = new Set<string>();
  const db = {
    from(name: string) {
      if (name === 'marco_editor_drafts') {
        return {
          select: () => ({
            eq: () => ({
              maybeSingle: () => ({ data: { revision: 1, product_id: null, created_by: actor } }),
            }),
          }),
        };
      }
      assert.equal(name, 'marco_editor_usage');
      return { update: () => ({ eq: () => ({ select: () => ({ single: () => ({ data: {} }) }) }) }) };
    },
    rpc(name: string, p: { p_key: string; p_op: string }) {
      assert.equal(name, 'marco_editor_reserve');
      assert.equal(p.p_op, 'botanical_sheet');
      const limit = reserved.has(p.p_key) ? 0 : 2000;
      reserved.add(p.p_key);
      return { data: limit };
    },
  };
  const repo = {
    getProduct: () => null,
    getDefinition: () => ({ key: 'description', visible: true, editable: true, ai_allowed: true }),
  };
  const run = (extra = {}, principal = auth) =>
    marcoWorkspace(
      req,
      principal,
      { ...params, ...extra },
      db as unknown as Args[3],
      repo as unknown as Args[4],
    );
  const local = 'http://supabase_kong_marco-c-uat:8000';
  const env = {
    SUPABASE_URL: local,
    PRODUCT_ADMIN_DRAFTS_ENABLED: 'true',
    PRODUCT_ADMIN_WRITES_ENABLED: 'true',
    ADMIN_AI_MODEL: 'google/gemini-3-flash-preview',
    LOVABLE_API_KEY: 'synthetic',
    ADMIN_AI_TIMEOUT_MS: '12000',
  };
  const before = new Map([...Object.keys(env), 'MARCO_C_UAT'].map((k) => [k, Deno.env.get(k)]));
  const originalFetch = globalThis.fetch;
  const bodies: string[] = [];
  globalThis.fetch = async (_, init) => {
    bodies.push(String(init?.body));
    const value = Object.fromEntries(marcoHeadings.map((h) => [h, { text: '', atoms: [] }]));
    return Response.json({
      choices: [{
        finish_reason: 'tool_calls',
        message: {
          tool_calls: [{
            function: { name: 'propose_marco_sheet', arguments: JSON.stringify({ suggested_value: value }) },
          }],
        },
      }],
    });
  };
  try {
    for (const [k, v] of Object.entries(env)) Deno.env.set(k, v);
    Deno.env.delete('MARCO_C_UAT');
    assert.ok(!('trialPreview' in await run({ variant: 'C', MARCO_C_UAT: ticket })));
    const enable = (overrides = {}) =>
      Deno.env.set('MARCO_C_UAT', JSON.stringify({ ...ticket, ...overrides }));
    const denied = (fn: () => Promise<unknown>) =>
      assert.rejects(fn, (e) => e instanceof Error && 'code' in e && e.code === 'FORBIDDEN');
    for (
      const delta of [{ actor: id }, { session: id }, { draft: actor }, { revision: 2 }, { expiresAt: 0 }, {
        requestKey: 'x',
      }]
    ) {
      enable(delta);
      await denied(() => run());
    }
    enable();
    Deno.env.set('SUPABASE_URL', 'https://example.invalid');
    await denied(() => run());
    Deno.env.set('SUPABASE_URL', local);
    await denied(() => run({ target: marcoHeadings[0] }));
    await denied(() => run({ document: { ...doc, notes: doc.notes + '\nUna riga differente.' } }));
    await denied(() => run({ document: { ...doc, name: 'Altra specie' } }));
    await denied(() =>
      run({}, { ...auth, catalogGrant: { ...auth.catalogGrant!, capabilities: ['edit', 'drafts'] } })
    );
    assert.equal(reserved.size, 1);
    const proposal = await run();
    assert.ok('trialPreview' in proposal && proposal.trialPreview);
    assert.deepEqual(Object.keys(proposal), ['trialPreview']);
    // La policy V1 usa un messaggio neutro per una seconda richiesta.
    await assert.rejects(() => run({ requestKey: crypto.randomUUID() }), /Generazione non disponibile per questa richiesta/);
    assert.deepEqual([...reserved], [params.requestKey, ticket.requestKey]);
    assert.equal(bodies.length, 2);
    for (
      const [i, expected] of [
        '2fd61826c7753e0e25180b4058b4ea584101012a89d019c84c64b6d1f34df62a',
        'c6314b36572aeb3fedd029a5d0990980aa22dd791b1de884235d224034fa6457',
      ].entries()
    ) {
      const digest = new Uint8Array(
        await crypto.subtle.digest('SHA-256', new TextEncoder().encode(bodies[i])),
      );
      assert.equal(Array.from(digest, (b) => b.toString(16).padStart(2, '0')).join(''), expected);
    }
  } finally {
    globalThis.fetch = originalFetch;
    for (const [k, v] of before) {
      if (v === undefined) Deno.env.delete(k);
      else Deno.env.set(k, v);
    }
  }
});

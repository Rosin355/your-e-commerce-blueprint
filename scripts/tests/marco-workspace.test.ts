import assert from 'node:assert/strict';
import {
  marcoWorkspace,
  verifiedSession,
  workspaceMeter,
} from '../../supabase/functions/product-admin-ai/marco-workspace.ts';
import { emptyMarcoDocument } from '../../supabase/functions/_shared/marco-sheet.ts';
import type { AuthContext } from '../../supabase/functions/_shared/admin-v2-types.ts';
const id = '10000000-0000-4000-8000-000000000001', actor = crypto.randomUUID(), session = crypto.randomUUID();
const req = new Request('https://synthetic.invalid', {
  headers: { authorization: 'Bearer x.' + btoa(JSON.stringify({ sub: actor, session_id: session })) + '.x' },
});
const auth: AuthContext = {
  userId: actor,
  roles: ['editor'],
  catalogGrant: { enabled: true, capabilities: ['edit', 'drafts', 'ai'], fieldKeys: ['description'] },
};
type Dependencies = Parameters<typeof marcoWorkspace>;
Deno.test('sessione di quota legata allo stesso bearer autenticato', () => {
  assert.equal(verifiedSession(req, actor), session);
  assert.throws(() => verifiedSession(req, crypto.randomUUID()));
  assert.throws(() => verifiedSession(new Request(req.url), actor));
});
Deno.test('workspace richiede il ruolo Editor e il grant edit description, anche per Admin', async () => {
  const old = Deno.env.get('PRODUCT_ADMIN_WRITES_ENABLED');
  Deno.env.set('PRODUCT_ADMIN_WRITES_ENABLED', 'true');
  const forbiddenIo = new Proxy({}, { get() { throw new Error('Unexpected database or provider access'); } });
  try {
    for (const deniedAuth of [
      { ...auth, roles: ['admin'] },
      { ...auth, roles: ['user'] },
      { ...auth, catalogGrant: { ...auth.catalogGrant, enabled: false } },
      { ...auth, catalogGrant: { enabled: true, capabilities: ['edit'], fieldKeys: [] } },
    ]) {
      await assert.rejects(
        marcoWorkspace(req, deniedAuth as AuthContext, { action: 'marco_open', id, productId: id },
          forbiddenIo as Dependencies[3], forbiddenIo as Dependencies[4]),
        (error: unknown) => error instanceof Error && 'code' in error && error.code === 'FORBIDDEN',
      );
    }
  } finally {
    if (old === undefined) Deno.env.delete('PRODUCT_ADMIN_WRITES_ENABLED');
    else Deno.env.set('PRODUCT_ADMIN_WRITES_ENABLED', old);
  }
});
Deno.test('il servizio salva e rilegge il documento sul prodotto; revisione separata e anteprima storica', async () => {
  const old = Deno.env.get('PRODUCT_ADMIN_WRITES_ENABLED');
  Deno.env.set('PRODUCT_ADMIN_WRITES_ENABLED', 'true');
  let row: Record<string, unknown> | null = null;
  const versions: unknown[] = [];
  const repo = {
    getProduct: async () => ({ id, is_active: true, entity_type: 'simple' }),
    getContextValues: async () => [{ field_key: 'description', value_text: '<p>Originale.</p>' }],
  };
  const db = {
    from(name: string) {
      const q = {
        select: () => q,
        eq: () => q,
        order: () => q,
        limit: async () => ({ data: versions, error: null }),
        maybeSingle: async () => ({ data: row, error: null }),
        single: async () => ({ data: row, error: null }),
      };
      assert.ok(['marco_editor_drafts', 'marco_editor_versions'].includes(name));
      return q;
    },
    async rpc(method: string, p: Record<string, unknown>) {
      assert.equal(method, 'marco_editor_save');
      assert.equal(p.p_id, id);
      assert.equal(p.p_product, id);
      assert.equal(p.p_original, '<p>Originale.</p>');
      if ((row?.revision ?? 0) !== p.p_version) return { data: null, error: { code: '40001' } };
      row = {
        ...row,
        product_id: id,
        original_description: p.p_original,
        document: structuredClone(p.p_doc),
        revision: Number(p.p_version) + 1,
        state: p.p_state,
      };
      versions.push(row);
      return { data: row.revision, error: null };
    },
  };
  const call = (p: Record<string, unknown>) =>
    marcoWorkspace(
      req,
      auth,
      { id, productId: id, ...p },
      db as unknown as Dependencies[3],
      repo as unknown as Dependencies[4],
    );
  try {
    const doc = emptyMarcoDocument('Yucca filamentosa');
    doc.texts.Irrigazione = 'Testo manuale.';
    doc.warnings.Temperature = 'Da verificare';
    doc.sourceWarnings = ['Confrontare le fonti.', 'Verificare le misure.'];
    doc.generated.Irrigazione = 'Proposta iniziale.';
    doc.evidence = {Irrigazione:['Fonte originale.']};
    const saved = await call({ action: 'marco_save', version: 0, document: doc, intent: 'edit' });
    assert.equal('revision' in saved && saved.revision, 1);
    const reopened = await call({ action: 'marco_open' });
    assert.deepEqual('row' in reopened && reopened.row?.document, doc);
    const before = ['MARCO_EDITOR_PROMPT', 'MARCO_C_UAT', 'ADMIN_AI_MODEL'].map(key => [key, Deno.env.get(key)] as const);
    try {
      for (const [key] of before) Deno.env.delete(key);
      const inspect = async () => {
        const response = await call({action: 'marco_open'});
        return 'editorRuntime' in response && response.editorRuntime;
      };
      assert.deepEqual(await inspect(), {prompt:'B', geminiFlash:true});
      Deno.env.set('MARCO_EDITOR_PROMPT', 'C');
      assert.deepEqual(await inspect(), {prompt:'C.2', geminiFlash:true});
      Deno.env.set('MARCO_C_UAT', 'synthetic-private-grant');
      Deno.env.set('ADMIN_AI_MODEL', 'other');
      assert.deepEqual(await inspect(), {prompt:'UAT', geminiFlash:false});
    } finally {
      for (const [key,value] of before) {
        if (value === undefined) Deno.env.delete(key);
        else Deno.env.set(key, value);
      }
    }
    await assert.rejects(
      call({ action: 'marco_save', version: 1, document: doc, intent: 'review', confirm: false }),
    );
    await assert.rejects(
      call({ action: 'marco_save', version: 1, document: doc, intent: 'ready', confirm: true }),
    );
    const reviewed = await call({
      action: 'marco_save',
      version: 1,
      document: doc,
      intent: 'review',
      confirm: true,
    });
    assert.equal('state' in reviewed && reviewed.state, 'reviewed');
    const changed = { ...doc, name: 'Nome cambiato' };
    await assert.rejects(
      call({ action: 'marco_save', version: 2, document: changed, intent: 'ready', confirm: true }),
    );
    await assert.rejects(call({ action: 'marco_save', version: 0, document: changed, intent: 'edit' }));
    await assert.rejects(
      call({ action: 'marco_save', version: 2, document: { ...doc, price: 8 }, intent: 'edit' }),
    );
    const ready = await call({action:'marco_save', version:2, document:doc, intent:'ready', confirm:true});
    assert.equal('state' in ready && ready.state, 'ready');
    const resolution = {warning:doc.sourceWarnings[0], reason:'Ho controllato la fonte originale.'};
    for (const invalid of [[{...resolution, reason:'   '}], [resolution, resolution], [{...resolution, warning:'Inesistente'}]]) {
      await assert.rejects(call({action:'marco_save', version:3, document:{...doc, sourceWarningResolutions:invalid}, intent:'edit'}));
    }
    const annotated = {...doc, sourceWarningResolutions:[resolution]};
    const receipt = await call({action:'marco_save', version:3, document:annotated, intent:'edit'});
    assert.equal('state' in receipt && receipt.state,'ready');
    const after = await call({action:'marco_open'});
    assert.deepEqual('row' in after && after.row?.document, annotated);
    assert.deepEqual((versions[2] as {document:unknown}).document,doc);
    const edited = await call({action:'marco_save', version:4, document:{...annotated, texts:{Irrigazione:'Altro testo.'}}, intent:'edit'});
    assert.notEqual('state' in edited && edited.state,'ready');
    await assert.rejects(call({ action: 'marco_open', productId: null })); // cannot turn an existing identity into a new draft
  } finally {
    if (old === undefined) Deno.env.delete('PRODUCT_ADMIN_WRITES_ENABLED');
    else Deno.env.set('PRODUCT_ADMIN_WRITES_ENABLED', old);
  }
});
Deno.test('prenotazione precede il provider, conserva I/O e ragionamento nulli in assenza di ricevuta', async () => {
  let ceiling = 0;
  const events: string[] = [];
  const updates: Record<string, unknown>[] = [];
  const stub = {
    rpc: async () => {
      events.push('reserve');
      return { data: ceiling, error: null };
    },
    from: () => ({
      update: (v: Record<string, unknown>) => {
        updates.push(v);
        const q = {
          eq: () => q,
          select: () => q,
          single: async () => ({ data: { request_id: id }, error: null }),
        };
        return q;
      },
    }),
  };
  const meter = workspaceMeter(
    stub as unknown as Dependencies[3],
    actor,
    id,
    session,
    'sheet',
    crypto.randomUUID(),
  );
  const run: Parameters<typeof meter>[2] = async (max, receive) => {
    assert.equal(max, 1500);
    events.push('provider');
    receive({
      reported_model: 'modello-risposto',
      input_tokens: 32,
      output_tokens: 44,
      total_tokens: 76,
      reasoning_tokens: null,
    });
    return { model: 'modello-richiesto', value: 'fixture', provider: 'lovable', usageTokens: 76 };
  };
  await assert.rejects(meter(3000, 'fixture', run), {code:'MARCO_QUOTA'});
  assert.deepEqual(events, ['reserve']);
  ceiling = 1500;
  await meter(3000, 'fixture', run);
  assert.deepEqual(events, ['reserve', 'reserve', 'provider']);
  assert.equal(updates[1].input_tokens, 32);
  assert.equal(updates[1].reasoning_tokens, null);
  assert.equal(updates[1].reported_model, 'modello-risposto');
  await assert.rejects(meter(3000, 'fixture', async () => {
    throw Error('timeout');
  }));
  assert.equal(updates.at(-1)?.outcome, 'error');
  assert.ok(!('input_tokens' in updates.at(-1)!));
});

Deno.test('consumi, sospensione e impostazioni pilota sono riservati al titolare autenticato', async()=>{
  const {marcoOwnerId}=await import('../../supabase/functions/_shared/marco-owner.ts');
  for(const action of ['marco_costs','marco_suspend','marco_budget','marco_limits']){
    for(const identity of [auth,{...auth,roles:['admin','editor']},{...auth,userId:marcoOwnerId}]){
      await assert.rejects(()=>marcoWorkspace(req,identity as AuthContext,{action},null!,null!),/non disponibile per questo account/i);
    }
  }
  const db={rpc:async(method:string)=>{assert.equal(method,'marco_ai_cost_report');return {data:{rows:[]},error:null};}};
  const response=await marcoWorkspace(req,{...auth,userId:marcoOwnerId,roles:['admin']},{action:'marco_costs'},db as unknown as Dependencies[3],null!);
  assert.ok('report' in response);assert.deepEqual(response.report,{rows:[]});
});

Deno.test('archivio: una bozza privata altrui è negata anche conoscendone la chiave', async () => {
  const keys = ['PRODUCT_ADMIN_WRITES_ENABLED', 'PRODUCT_ADMIN_DRAFTS_ENABLED'];
  const previous = keys.map(key => Deno.env.get(key));
  const other = crypto.randomUUID();
  try {
    for (const key of keys) Deno.env.set(key, 'true');
    const repo = { getProduct: async () => null };
    const db = {
      from(table: string) {
        assert.equal(table, 'marco_editor_drafts');
        const query = {
          select: () => query,
          eq: () => query,
          maybeSingle: async () => ({ data: { product_id: null, created_by: other }, error: null }),
        };
        return query;
      },
    };
    for (const roles of [['editor'], ['admin', 'editor']]) {
      await assert.rejects(marcoWorkspace(req, { ...auth, roles } as AuthContext,
        { action: 'marco_open', id, productId: null }, db as unknown as Dependencies[3],
        repo as unknown as Dependencies[4]), { code: 'FORBIDDEN' });
    }
  } finally {
    keys.forEach((key, index) => {
      const value = previous[index];
      if (value === undefined) Deno.env.delete(key);
      else Deno.env.set(key, value);
    });
  }
});

import assert from 'node:assert/strict';
import { marcoOversight } from '../../supabase/functions/product-admin-ai/marco-oversight.ts';
import { marcoWorkspace } from '../../supabase/functions/product-admin-ai/marco-workspace.ts';
import { emptyMarcoDocument } from '../../supabase/functions/_shared/marco-sheet.ts';
import type { AuthContext } from '../../supabase/functions/_shared/admin-v2-types.ts';

const admin = crypto.randomUUID(), marco = crypto.randomUUID(), other = crypto.randomUUID();
const draftId = '56ca4d0b-85a5-46f0-85c0-9915fdd7f562';
const productId = '390cfbc9-855f-4c4e-ae33-e966677143be';
const operationId = 'c60b1585-a779-42f8-9c67-c7f51316dae6';
const gid = 'gid://shopify/Product/16138526949716';
const grant = { enabled: true, capabilities: ['edit', 'sync', 'drafts', 'ai'], fieldKeys: ['description'] };
const adminAuth = { userId: admin, roles: ['admin', 'editor'], catalogGrant: grant } as AuthContext;
type Db = Parameters<typeof marcoOversight>[2];
const noIo = new Proxy({}, { get() { throw new Error('Unexpected database access'); } }) as Db;
const coded = (code: string) => (error: unknown) => error instanceof Error && 'code' in error && error.code === code;

// Read-only PostgREST double: any write verb or RPC fails the test.
function fakeDb(tables: Record<string, Record<string, unknown>[]>) {
  const calls: { table: string; filters: [string, ...unknown[]][] }[] = [];
  const db = {
    calls,
    rpc() { throw new Error('RPC non ammessa nella consultazione'); },
    from(table: string) {
      const filters: [string, ...unknown[]][] = [];
      calls.push({ table, filters });
      const rows = () => (tables[table] ?? []).filter((row) => filters.every(([verb, column, value]) =>
        verb === 'eq' ? row[column as string] === value
        : verb === 'neq' ? row[column as string] !== value
        : verb === 'is' ? row[column as string] === value
        : verb === 'in' ? (value as unknown[]).includes(row[column as string])
        : true));
      const q: Record<string, unknown> = {
        maybeSingle: async () => ({ data: rows()[0] ?? null, error: null }),
        then: (resolve: (v: unknown) => void) => resolve({ data: rows(), error: null }),
      };
      for (const verb of ['select', 'eq', 'neq', 'is', 'in', 'or', 'order', 'range', 'limit']) {
        q[verb] = (...args: unknown[]) => { filters.push([verb, ...args]); return q; };
      }
      for (const verb of ['insert', 'update', 'upsert', 'delete']) {
        q[verb] = () => { throw new Error('Scrittura non ammessa: ' + verb); };
      }
      return q;
    },
  };
  return db as unknown as Db & { calls: typeof calls };
}
const doc = { ...emptyMarcoDocument('Yucca rostrata', 'Fonte confermata.'), texts: { Irrigazione: 'Testo riservato di Marco.' } };
const tables = () => ({
  marco_editor_drafts: [
    { id: draftId, product_id: null, created_by: marco, state: 'ready', revision: 5, updated_at: '2026-12-17T11:47:27Z', name: 'Yucca rostrata', document: doc },
    { id: crypto.randomUUID(), product_id: null, created_by: admin, state: 'review', revision: 1, updated_at: '2026-12-16T10:00:00Z', name: 'Bozza Admin', document: doc },
    { id: productId, product_id: productId, created_by: marco, state: 'review', revision: 2, updated_at: '2026-12-15T10:00:00Z', name: 'Revisione catalogo', document: doc },
  ],
  profiles: [{ id: marco, first_name: 'Marco', last_name: 'Editor' }],
  marco_editor_versions: [{ draft_id: draftId, revision: 5, saved_at: '2026-12-17T11:47:27Z', state: 'ready' }],
  admin_product_operations: [{
    id: operationId, actor: marco, request_key: draftId, product_id: productId, state: 'VERIFIED_DRAFT', shopify_product_gid: gid,
    created_at: '2026-12-17T15:43:02Z', updated_at: '2026-12-17T15:44:31Z',
    payload: { title: 'Yucca Rostrata', description: '<p>Testo.</p>', shortDescription: 'Breve.', seoTitle: '', seoDescription: '',
      botanical: { periodo_di_fioritura: ['Luglio'], periodo_di_messa_a_dimora: ['Marzo'] } },
  }],
  admin_catalog_approvals: [
    { actor: marco, state: 'COMPLETE', action: 'save_new_product', finished_at: '2026-12-17T15:43:02Z', request_key: draftId, target: 'new-sku:x',
      result: { adminFieldVerification: [{ fieldKey: 'title', state: 'VERIFIED_ADMIN', value: 'Yucca Rostrata' }] } },
    { actor: marco, state: 'COMPLETE', action: 'create_shopify_draft', finished_at: '2026-12-17T15:44:31Z', request_key: crypto.randomUUID(), target: operationId,
      result: { nativeVerification: [{ fieldKey: 'title', state: 'VERIFIED' }, { fieldKey: 'description', state: 'VERIFIED' }],
        metafieldVerification: [{ fieldKey: 'short_description', state: 'VERIFIED', value: 'Breve.', namespace: 'custom', key: 'short_intro' }] } },
  ],
  product_current_values: ['title', 'description', 'short_description', 'periodo_di_fioritura', 'periodo_di_messa_a_dimora'].map((field_key) => ({
    product_id: productId, field_key, review_status: 'approved', publish_state: 'pending_publish', publish_blocked: true,
    shopify_verified_at: null, shopify_sync_error_code: null, version: 1, updated_at: '2026-12-17T15:43:02Z',
  })),
});

Deno.test('P0: chi non è Admin non elenca né apre le bozze del team, senza alcuna lettura', async () => {
  for (const roles of [['editor'], ['editor', 'publisher'], ['tech_admin'], ['user'], []]) {
    for (const p of [{ action: 'marco_admin_list' }, { action: 'marco_admin_open', id: draftId }]) {
      await assert.rejects(marcoOversight({ userId: marco, roles, catalogGrant: grant } as AuthContext, p, noIo), coded('FORBIDDEN'));
    }
  }
});
Deno.test('P0: identità o contenuti asseriti dal client sono respinti prima di ogni lettura', async () => {
  for (const extra of [{ userId: marco }, { actor: marco }, { createdBy: marco }, { productId }, { document: doc }, { intent: 'edit' }, { confirm: true }]) {
    await assert.rejects(marcoOversight(adminAuth, { action: 'marco_admin_open', id: draftId, ...extra }, noIo), coded('MARCO_INPUT'));
    await assert.rejects(marcoOversight(adminAuth, { action: 'marco_admin_list', ...extra }, noIo), coded('MARCO_INPUT'));
  }
  await assert.rejects(marcoOversight(adminAuth, { action: 'marco_admin_open', id: 'x' }, noIo), coded('MARCO_INPUT'));
  await assert.rejects(marcoOversight(adminAuth, { action: 'marco_save', id: draftId }, noIo), coded('MARCO_INPUT'));
});
Deno.test('P0: Admin elenca in sola lettura le bozze private degli altri autori con collegamento al catalogo', async () => {
  const db = fakeDb(tables());
  const result = await marcoOversight(adminAuth, { action: 'marco_admin_list' }, db);
  assert.equal(result.readOnly, true);
  assert.deepEqual(result.items, [{
    id: draftId, name: 'Yucca rostrata', state: 'ready', revision: 5, updatedAt: '2026-12-17T11:47:27Z', author: 'Marco Editor',
    ambiguous: false, linked: { productId, state: 'VERIFIED_DRAFT', shopifyProductGid: gid },
  }]);
  const drafts = db.calls.find((call) => call.table === 'marco_editor_drafts')!;
  assert.ok(drafts.filters.some(([verb, column, value]) => verb === 'is' && column === 'product_id' && value === null));
  assert.ok(drafts.filters.some(([verb, column, value]) => verb === 'neq' && column === 'created_by' && value === admin));
  assert.ok(!JSON.stringify(result).includes(marco), 'nessun identificativo utente esposto');
});
Deno.test('P0: Admin apre la bozza Yucca in sola lettura con stati di creazione e senza aggancio automatico', async () => {
  const db = fakeDb(tables());
  const result = await marcoOversight(adminAuth, { action: 'marco_admin_open', id: draftId }, db);
  assert.ok(result.draft);
  assert.deepEqual(result.draft.document, doc);
  assert.equal(result.draft.author, 'Marco Editor');
  assert.equal(result.draft.own, false);
  assert.equal(result.ambiguous, false);
  assert.equal(result.link?.productId, productId);
  assert.equal(result.link?.shopifyProductGid, gid);
  assert.deepEqual(result.link?.transferredKeys, ['title', 'description', 'short_description', 'periodo_di_fioritura', 'periodo_di_messa_a_dimora']);
  assert.deepEqual(result.link?.readback.map((r) => [r.fieldKey, r.stage, r.state]), [
    ['title', 'admin', 'VERIFIED_ADMIN'], ['title', 'shopify', 'VERIFIED'], ['description', 'shopify', 'VERIFIED'], ['short_description', 'shopify', 'VERIFIED'],
  ]);
  assert.equal(result.link?.values.length, 5);
  assert.ok(!JSON.stringify(result.link).includes('Breve.'), 'le ricevute espongono stati, non valori');
  // The draft row itself is untouched: product_id stays null.
  assert.equal(tables().marco_editor_drafts[0].product_id, null);
});
Deno.test('P0: revisioni di prodotto e bozze inesistenti non passano dalla consultazione; collegamento ambiguo non viene risolto', async () => {
  await assert.rejects(marcoOversight(adminAuth, { action: 'marco_admin_open', id: productId }, fakeDb(tables())), coded('NOT_FOUND'));
  await assert.rejects(marcoOversight(adminAuth, { action: 'marco_admin_open', id: crypto.randomUUID() }, fakeDb(tables())), coded('NOT_FOUND'));
  const data = tables();
  data.admin_product_operations.push({ ...data.admin_product_operations[0], id: crypto.randomUUID(), actor: other, product_id: crypto.randomUUID(), shopify_product_gid: 'gid://shopify/Product/2' });
  const result = await marcoOversight(adminAuth, { action: 'marco_admin_open', id: draftId }, fakeDb(data));
  assert.ok(result.draft);
  assert.equal(result.ambiguous, true);
  assert.equal(result.link, null);
});
Deno.test('P0: il ruolo Admin non scrive né apre bozze altrui dal workspace; i controlli di proprietà degli Editor restano', async () => {
  const saved = ['PRODUCT_ADMIN_WRITES_ENABLED', 'PRODUCT_ADMIN_DRAFTS_ENABLED'].map((key) => [key, Deno.env.get(key)] as const);
  for (const [key] of saved) Deno.env.set(key, 'true');
  const req = new Request('https://synthetic.invalid');
  const repo = { getProduct: async () => null } as unknown as Parameters<typeof marcoWorkspace>[4];
  try {
    for (const actor of [admin, other]) {
      const auth = { userId: actor, roles: actor === admin ? ['admin', 'editor'] : ['editor'], catalogGrant: grant } as AuthContext;
      for (const p of [
        { action: 'marco_open', id: draftId, productId: null },
        { action: 'marco_save', id: draftId, productId: null, version: 5, document: doc, intent: 'edit' },
        { action: 'marco_generate', id: draftId, productId: null, version: 5, document: doc, requestKey: crypto.randomUUID() },
      ]) {
        await assert.rejects(marcoWorkspace(req, auth, p, fakeDb(tables()), repo), coded('FORBIDDEN'));
      }
    }
    // The author still opens the own private draft exactly as before.
    const own = await marcoWorkspace(req, { userId: marco, roles: ['editor'], catalogGrant: grant } as AuthContext,
      { action: 'marco_open', id: draftId, productId: null }, fakeDb(tables()), repo);
    assert.ok('row' in own);
    assert.equal(own.row?.revision, 5);
    // Oversight actions are not reachable through the editor workspace.
    await assert.rejects(marcoWorkspace(req, adminAuth, { action: 'marco_admin_open', id: draftId, productId: null }, fakeDb(tables()), repo));
  } finally {
    for (const [key, value] of saved) value === undefined ? Deno.env.delete(key) : Deno.env.set(key, value);
  }
});
Deno.test('P0: la consultazione non contiene scritture, Shopify o modello; il motore botanico C.2 resta invariato', async () => {
  const source = await Deno.readTextFile('supabase/functions/product-admin-ai/marco-oversight.ts');
  assert.doesNotMatch(source, /\.(insert|update|upsert|delete|rpc)\(/);
  assert.doesNotMatch(source, /shopify-admin|shopify-graphql|provider\.ts|fetch\(/);
  const index = await Deno.readTextFile('supabase/functions/product-admin-ai/index.ts');
  assert.ok(index.indexOf('marcoOversight(auth, payload') < index.indexOf('marcoWorkspace(req, auth, payload'));
  assert.ok(index.indexOf('deps.authenticate(req)') < index.indexOf('marcoOversight(auth, payload'));
  assert.match(index, /ADMIN_AI_VERSION = 'marco-validator-v2-c2-rc1-20261214'/);
});

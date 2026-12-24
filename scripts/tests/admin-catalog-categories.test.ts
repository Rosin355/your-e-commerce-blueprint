// Closed synthetic provider: no network, no database, no real product.
import assert from "node:assert/strict";
import {
  CATEGORY_API_VERSION,
  type CategoryDeps,
  categorySnapshot,
  handleCategories,
} from "../../supabase/functions/_shared/admin-catalog-categories.ts";
import { OperationalError } from "../../supabase/functions/_shared/admin-operational-core.ts";

const PID = "11111111-1111-4111-8111-111111111111";
const GID = "gid://shopify/Product/1";
const col = (n: number) => "gid://shopify/Collection/" + n;
const LOGISTIC = "gid://shopify/Collection/734709547348";
const all = [
  { id: col(1), handle: "alberi", title: "Alberi", ruleSet: null },
  { id: col(2), handle: "alberi-da-frutto", title: "Alberi da frutto", ruleSet: null },
  { id: col(3), handle: "piante-da-frutto", title: "Piante da frutto", ruleSet: null },
  { id: col(4), handle: "sempreverdi", title: "Sempreverdi", ruleSet: { appliedDisjunctively: false } },
  { id: col(5), handle: "offerte-natale", title: "Offerte", ruleSet: null },
  { id: LOGISTIC, handle: "arbusti", title: "Classe A", ruleSet: null },
];
function shop(initial: string[], options: { fail?: (q: string) => void; pageSize?: number; stuck?: boolean } = {}) {
  const state = { members: [...initial], updatedAt: "2026-12-24T10:00:00Z", queries: [] as string[], writes: [] as string[] };
  const size = options.pageSize ?? 50;
  const page = <T>(rows: T[], after: unknown) => {
    const start = after ? Number(after) : 0, nodes = rows.slice(start, start + size);
    return { nodes, pageInfo: { hasNextPage: start + size < rows.length, endCursor: String(start + size) } };
  };
  const query = (async (q: string, v: Record<string, unknown> = {}) => {
    state.queries.push(q);
    // The store denies everything categories do not need, as the real provider did for shipping profiles.
    if (/deliveryProfile|price|inventory|media|publishedOnPublication|seo|description/.test(q)) {
      throw new Error("Shopify GraphQL errors: Access denied for deliveryProfile field.");
    }
    options.fail?.(q);
    if (q.startsWith("query EditorialCollections")) return { collections: page(all, v.after) };
    if (q.startsWith("query CategoryProduct")) {
      assert.equal(v.id, GID);
      const rows = state.members.map((id) => { const c = all.find((x) => x.id === id)!; return { id, handle: c.handle, title: c.title }; });
      return { product: { id: GID, updatedAt: state.updatedAt, variants: { nodes: [{ sku: "OG_T-01" }], pageInfo: { hasNextPage: false } }, collections: page(rows, v.after) } };
    }
    if (q.startsWith("mutation CategoryAssign")) {
      assert.deepEqual(v.products, [GID]);
      state.writes.push("add:" + v.id);
      if (!options.stuck) state.members.push(String(v.id));
      state.updatedAt = "2026-12-24T10:05:00Z";
      return { collectionAddProducts: { userErrors: [] } };
    }
    if (q.startsWith("mutation CategoryUnassign")) {
      assert.deepEqual(v.products, [GID]);
      state.writes.push("remove:" + v.id);
      state.members = state.members.filter((id) => id !== v.id);
      return { collectionRemoveProducts: { job: { id: "gid://shopify/Job/1", done: false }, userErrors: [] } };
    }
    if (q.startsWith("query CategoryJob")) return { job: { done: true } };
    throw new Error("unexpected query " + q.slice(0, 40));
  }) as CategoryDeps["query"];
  return { state, query };
}
const deps = (query: CategoryDeps["query"], extra: Partial<CategoryDeps> = {}): Partial<CategoryDeps> => ({
  query,
  product: (async () => ({ id: PID, sku: "OG_T", entity_type: "variable" })) as unknown as CategoryDeps["product"],
  mapping: (async () => ({ sku: "OG_T", shopify_product_id: GID })) as unknown as CategoryDeps["mapping"],
  identity: async () => ["OG_T-01"],
  writes: () => true,
  flag: () => true,
  wait: async () => {},
  ...extra,
});
const db = {} as never;
const approved = { catalogApproval: { action: "set_catalog_collections" } } as never;
const set = (ids: string[], extra = {}) => ({ action: "set_catalog_collections", productId: PID, confirm: true, expectedUpdatedAt: "2026-12-24T10:00:00Z", collectionIds: ids, ...extra });
const rejects = (run: () => Promise<unknown>, code: string, text?: RegExp) => assert.rejects(run, (e) => {
  assert.ok(e instanceof OperationalError, String(e));
  assert.equal(e.code, code);
  if (text) assert.match(e.message, text);
  return true;
});

Deno.test("lettura categorie: solo dati di categoria, elenco ammesso e associazioni correnti su più pagine", async () => {
  const { state, query } = shop([col(1), col(4), col(5), LOGISTIC], { pageSize: 2 });
  const r = await handleCategories(db, {} as never, { action: "get_catalog_collections", productId: PID }, deps(query));
  assert.equal(r.ok, true);
  assert.deepEqual(r.collections, [
    { id: col(1), handle: "alberi", title: "Alberi" },
    { id: col(2), handle: "alberi-da-frutto", title: "Alberi da frutto" },
    { id: col(3), handle: "piante-da-frutto", title: "Piante da frutto" },
  ], "escluse automatiche, logistiche e fuori elenco");
  assert.deepEqual(r.selected, [col(1), col(4), col(5), LOGISTIC]);
  assert.equal(r.preserved, 3);
  assert.equal(state.writes.length, 0);
  assert.ok(state.queries.every((q) => q.startsWith("query ")));
  assert.equal(CATEGORY_API_VERSION, "2026-01");
});

Deno.test("errore del provider in lettura: messaggio comprensibile, tipizzato, senza testo del provider", async () => {
  for (const [message, kind] of [
    ["Shopify GraphQL errors: Access denied for collections field.", "ACCESS_DENIED"],
    ["Shopify GraphQL errors: Field invalid", "GRAPHQL_ERROR"],
    ["Shopify HTTP 503: private body", "PROVIDER_UNAVAILABLE"],
  ]) {
    const { state, query } = shop([col(1)], { fail: () => { throw new Error(message); } });
    await assert.rejects(() => handleCategories(db, {} as never, { action: "get_catalog_collections", productId: PID }, deps(query)), (e) => {
      assert.ok(e instanceof OperationalError);
      assert.equal(e.code, "CATALOG_UNAVAILABLE");
      assert.equal(e.details?.kind, kind);
      assert.match(e.message, /Nessuna modifica/);
      assert.ok(!e.message.includes("Shopify HTTP") && !e.message.includes("Access denied"));
      return true;
    });
    assert.equal(state.writes.length, 0);
  }
});

Deno.test("conferma: aggiunge e rimuove solo le scelte, conserva le altre associazioni e rilegge", async () => {
  const { state, query } = shop([col(1), col(4), col(5), LOGISTIC]);
  const r = await handleCategories(db, approved, set([col(2), col(3)]), deps(query));
  assert.deepEqual(r.result, { state: "VERIFIED", updatedAt: "2026-12-24T10:05:00Z", added: 2, removed: 1 });
  assert.deepEqual(state.writes, ["add:" + col(2), "add:" + col(3), "remove:" + col(1)]);
  assert.deepEqual([...state.members].sort(), [col(2), col(3), col(4), col(5), LOGISTIC].sort());
  assert.ok(state.queries.at(-1)!.startsWith("query CategoryProduct"), "lettura finale");
});

Deno.test("conferma senza differenze o con selezione vuota di una bozza senza categorie: nessuna scrittura", async () => {
  const same = shop([col(1), col(5)]);
  assert.equal((await handleCategories(db, approved, set([col(1)]), deps(same.query))).result.added, 0);
  assert.equal(same.state.writes.length, 0);
  const empty = shop([col(5)]);
  await handleCategories(db, approved, set([]), deps(empty.query));
  assert.deepEqual(empty.state.members, [col(5)]);
});

Deno.test("protezioni: nessuna mutazione senza approvazione, flag, versione attesa, identità o selezione ammessa", async () => {
  const cases: [string, () => Promise<unknown>, string, RegExp][] = [];
  const add = (name: string, code: string, text: RegExp, body: Record<string, unknown>, auth: unknown = approved, extra: Partial<CategoryDeps> = {}) => {
    const s = shop([col(1)]);
    cases.push([name, async () => { try { await handleCategories(db, auth as never, body, deps(s.query, extra)); } finally { assert.equal(s.state.writes.length, 0, name); } }, code, text]);
  };
  add("senza approvazione", "VALIDATION_ERROR", /Conferma server/, set([col(2)]), {});
  add("approvazione di altra azione", "VALIDATION_ERROR", /Conferma server/, set([col(2)]), { catalogApproval: { action: "set_catalog_prices" } });
  add("senza conferma", "VALIDATION_ERROR", /Conferma server/, set([col(2)], { confirm: false }));
  add("scritture disabilitate", "VALIDATION_ERROR", /Conferma server/, set([col(2)]), approved, { writes: () => false });
  add("flag categorie spento", "VALIDATION_ERROR", /temporaneamente disabilitate/, set([col(2)]), approved, { flag: () => false });
  add("aggiornamento concorrente", "VALIDATION_ERROR", /Shopify è cambiato/, set([col(2)], { expectedUpdatedAt: "2026-12-23T00:00:00Z" }));
  add("collezione automatica", "VALIDATION_ERROR", /non verificata/, set([col(4)]));
  add("collezione logistica", "VALIDATION_ERROR", /non verificata/, set([LOGISTIC]));
  add("fuori elenco", "VALIDATION_ERROR", /non verificata/, set([col(5)]));
  add("duplicati", "VALIDATION_ERROR", /non verificata/, set([col(2), col(2)]));
  add("non un elenco", "VALIDATION_ERROR", /non verificata/, set("x" as never));
  add("formati non coincidenti", "VALIDATION_ERROR", /non coincidono/, set([col(2)]), approved, { identity: async () => ["OG_T-01", "OG_T-02"] });
  add("variante", "VALIDATION_ERROR", /prodotto padre/, set([col(2)]), approved, { product: (async () => ({ id: PID, sku: "OG_T-01", entity_type: "variation" })) as never });
  add("mapping assente", "VALIDATION_ERROR", /Mapping/, set([col(2)]), approved, { mapping: (async () => null) as never });
  add("prodotto non valido", "VALIDATION_ERROR", /Prodotto non valido/, set([col(2)], { productId: "x" }));
  add("mapping in conflitto", "CATALOG_UNAVAILABLE", /Nessuna modifica/, set([col(2)]), approved, { mapping: (async () => { throw new Error("MAPPING_CONFLICT"); }) as never });
  for (const [, run, code, text] of cases) await rejects(run, code, text);
});

Deno.test("esito incerto dopo una scrittura: da riconciliare, mai «nessuna modifica»", async () => {
  const stuck = shop([col(1)], { stuck: true });
  await rejects(() => handleCategories(db, approved, set([col(1), col(2)]), deps(stuck.query)), "VALIDATION_ERROR", /riconciliare/);
  let writes = 0;
  const broken = shop([col(1)], { fail: (q) => { if (q.startsWith("mutation") && ++writes === 2) throw new Error("Shopify HTTP 502: x"); } });
  await assert.rejects(() => handleCategories(db, approved, set([col(1), col(2), col(3)]), deps(broken.query)), (e) => {
    assert.ok(e instanceof OperationalError);
    assert.equal(e.details?.kind, "RECONCILE");
    assert.ok(!/Nessuna modifica/.test(e.message) && !e.message.includes("502"));
    return true;
  });
  assert.deepEqual(broken.state.writes, ["add:" + col(2)], "nessun nuovo tentativo automatico");
});

Deno.test("snapshot di approvazione: stessa forma, lettura leggera e controllo della versione attesa", async () => {
  const { query } = shop([col(1), col(5)]);
  const snapshot = await categorySnapshot(db, set([col(2)]), deps(query));
  assert.deepEqual(snapshot, { updatedAt: "2026-12-24T10:00:00Z", collections: [
    { id: col(1), handle: "alberi", title: "Alberi" }, { id: col(5), handle: "offerte-natale", title: "Offerte" }] });
  await rejects(() => categorySnapshot(db, set([col(2)], { expectedUpdatedAt: "old" }), deps(query)), "VALIDATION_ERROR", /Shopify è cambiato/);
});

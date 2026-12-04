import assert from "node:assert/strict";
import { readCatalogSnapshot } from "../../supabase/functions/_shared/admin-catalog-commerce.ts";
import { OperationalError } from "../../supabase/functions/_shared/admin-operational-core.ts";

const id = "gid://shopify/Product/16061305782612";
const product = { id, status: "DRAFT", variants: { nodes: [], pageInfo: { hasNextPage: false } }, collections: { nodes: [], pageInfo: { hasNextPage: false } } };
const fake = (fn: (q: string, v: Record<string, unknown>) => unknown) =>
  async <T>(q: string, v: Record<string, unknown>) => await fn(q, v) as T;

Deno.test("anteprima canali non richiede deliveryProfile negato dal provider", async () => {
  let calls = 0;
  const query = fake((q, v) => {
    calls++;
    assert.equal(v.id, id);
    assert.ok(q.startsWith("query "));
    if (q.includes("deliveryProfile")) throw new Error("Shopify GraphQL errors: Access denied for deliveryProfile field.");
    return { product };
  });
  await assert.rejects(() => readCatalogSnapshot(id, "archive_catalog_product", query), /Access denied for deliveryProfile/);
  assert.equal((await readCatalogSnapshot(id, "preview_catalog_lifecycle", query)).id, id);
  assert.equal(calls, 2);
});

Deno.test("le altre operazioni conservano il profilo spedizione nello snapshot", async () => {
  for (const action of ["archive_catalog_product", "unpublish_catalog_product", "restore_catalog_product", "delete_catalog_product", "preview_catalog_publication", "set_catalog_prices"]) {
    await readCatalogSnapshot(id, action, fake(q => {
      assert.ok(q.includes("deliveryProfile{id}"));
      return { product };
    }));
  }
});

Deno.test("anteprima distingue accesso, GraphQL, versione e indisponibilità senza esporre messaggi provider", async () => {
  for (const [message, kind] of [
    ["Shopify GraphQL errors: Access denied for deliveryProfile field.", "ACCESS_DENIED"],
    ["Shopify GraphQL errors: Field invalid", "GRAPHQL_ERROR"],
    ["Versione Shopify effettiva non verificata", "API_VERSION"],
    ["Shopify HTTP 503: private provider body", "PROVIDER_UNAVAILABLE"],
  ]) {
    await assert.rejects(() => readCatalogSnapshot(id, "preview_catalog_lifecycle", fake(() => { throw new Error(message); })), error => {
      assert.ok(error instanceof OperationalError);
      assert.equal(error.code, "CATALOG_UNAVAILABLE");
      assert.equal(error.details?.kind, kind);
      assert.ok(!error.message.includes(message));
      return true;
    });
  }
});

Deno.test("risposta parziale o GID diverso non certificano la lettura", async () => {
  for (const invalid of [null, { ...product, id: "other" }, { ...product, variants: { nodes: [], pageInfo: { hasNextPage: true } } }, { ...product, collections: null }]) {
    await assert.rejects(() => readCatalogSnapshot(id, "preview_catalog_lifecycle", fake(() => ({ product: invalid }))), error => error instanceof OperationalError && error.code === "VALIDATION_ERROR");
  }
});
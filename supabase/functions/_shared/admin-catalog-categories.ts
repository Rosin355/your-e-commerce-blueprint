// Editorial (manual) collections of one product: a lean, single-version flow.
// It never reads prices, inventory, media, publication or shipping profiles,
// so a category read cannot fail on access that categories do not need.
import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.49.8";
import type { AuthContext } from "./admin-v2-types.ts";
import {
  CANONICAL_HANDLES,
  demand,
  OperationalError,
  UUID,
} from "./admin-operational-core.ts";
import {
  getExactShopifyProductMapping,
  getProduct,
} from "./admin-v2-queries-deferred.ts";
import { verifyCatalogIdentity } from "./admin-catalog-identity.ts";
import { shopifyAdminGraphQLAtVersion } from "./shopify-admin-client.ts";
import { writesEnabled } from "./admin-v2-commands.ts";
import { shopifySyncEnabled } from "./admin-v2-shopify-field-sync.ts";

/** One pinned contract for reads, writes and read-back: manual collections with `ruleSet`. */
export const CATEGORY_API_VERSION = "2026-01";
// Logistic A/B collections are never editorial, whatever their handle.
const LOGISTIC_IDS = [
  "gid://shopify/Collection/734709547348",
  "gid://shopify/Collection/734709514580",
];
const PAGES = 20;

export type CategoryQuery = <T>(
  query: string,
  variables?: Record<string, unknown>,
) => Promise<T>;
const live: CategoryQuery = <T>(q: string, v: Record<string, unknown> = {}) =>
  shopifyAdminGraphQLAtVersion<T>(CATEGORY_API_VERSION, q, v);

type Node = { id: string; handle: string; title: string; ruleSet: unknown };
type Page = { hasNextPage: boolean; endCursor: string | null };
export interface CategoryDeps {
  query: CategoryQuery;
  product: typeof getProduct;
  mapping: typeof getExactShopifyProductMapping;
  identity: (
    db: SupabaseClient,
    product: { id: string; sku: string; entity_type: string },
    remoteId: string,
  ) => Promise<string[]>;
  writes: () => boolean;
  flag: () => boolean;
  wait: (ms: number) => Promise<void>;
}
const defaults: CategoryDeps = {
  query: live,
  product: getProduct,
  mapping: getExactShopifyProductMapping,
  identity: (db, product, id) => verifyCatalogIdentity(db, product, id),
  writes: () => writesEnabled() && shopifySyncEnabled(),
  flag: () => Deno.env.get("PRODUCT_ADMIN_CATEGORIES_ENABLED") === "true",
  wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
};

/** Provider failures become a typed, non-leaking error; contract failures pass through. */
async function reading<T>(message: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    if (error instanceof OperationalError) throw error;
    const text = error instanceof Error ? error.message : "";
    const kind = text === "MAPPING_CONFLICT"
      ? "MAPPING_CONFLICT"
      : /Access denied|HTTP (401|403)|Connessione Shopify Admin non valida/i.test(text)
      ? "ACCESS_DENIED"
      : text.startsWith("Shopify GraphQL errors:")
      ? "GRAPHQL_ERROR"
      : text.startsWith("Versione Shopify")
      ? "API_VERSION"
      : "PROVIDER_UNAVAILABLE";
    throw new OperationalError("CATALOG_UNAVAILABLE", message, { kind });
  }
}
const UNREAD =
  "Non è stato possibile leggere le categorie da Shopify. Nessuna modifica è stata eseguita: riprova.";

/** Manual collections on the approved editorial list, excluding logistic and automatic ones. */
export async function editorialCollections(query: CategoryQuery = live) {
  const items: Node[] = [];
  let after: string | null = null;
  for (let n = 0; n < PAGES; n++) {
    const data: { collections: { nodes: Node[]; pageInfo: Page } } = await query(
      "query EditorialCollections($after:String){collections(first:50,after:$after){nodes{id handle title ruleSet{appliedDisjunctively}} pageInfo{hasNextPage endCursor}}}",
      { after },
    );
    demand(
      Array.isArray(data?.collections?.nodes) && data.collections.pageInfo,
      "Elenco collezioni incompleto.",
    );
    for (const c of data.collections.nodes) {
      if (
        !LOGISTIC_IDS.includes(c.id) &&
        (CANONICAL_HANDLES as readonly string[]).includes(c.handle) &&
        c.ruleSet === null
      ) items.push(c);
    }
    if (!data.collections.pageInfo.hasNextPage) {
      demand(
        new Set(items.map((c) => c.handle)).size === items.length &&
          new Set(items.map((c) => c.id)).size === items.length,
        "Handle collezione non univoco.",
      );
      return items.map(({ id, handle, title }) => ({ id, handle, title }));
    }
    const next: string | null = data.collections.pageInfo.endCursor;
    demand(next && next !== after, "Paginazione collezioni non valida.");
    after = next;
  }
  throw new OperationalError(
    "CATALOG_UNAVAILABLE",
    "Collezioni oltre il limite verificato.",
  );
}

export interface Memberships {
  id: string;
  updatedAt: string;
  skus: string[];
  collections: { id: string; handle: string; title: string }[];
}
/** Every collection of the product, all pages, plus the variant SKUs used by the identity check. */
export async function readMemberships(
  id: string,
  query: CategoryQuery = live,
): Promise<Memberships> {
  const collections: Memberships["collections"] = [];
  let after: string | null = null, updatedAt = "", skus: string[] = [];
  for (let n = 0; n < PAGES; n++) {
    const data: {
      product: {
        id: string;
        updatedAt: string;
        variants: { nodes: { sku: string }[]; pageInfo: { hasNextPage: boolean } };
        collections: { nodes: Memberships["collections"]; pageInfo: Page };
      } | null;
    } = await query(
      "query CategoryProduct($id:ID!,$after:String){product(id:$id){id updatedAt variants(first:50){nodes{sku} pageInfo{hasNextPage}} collections(first:50,after:$after){nodes{id handle title} pageInfo{hasNextPage endCursor}}}}",
      { id, after },
    );
    const product = data?.product;
    demand(
      product?.id === id && typeof product.updatedAt === "string" &&
        product.updatedAt &&
        product.variants?.pageInfo?.hasNextPage === false &&
        Array.isArray(product.collections?.nodes) && product.collections.pageInfo &&
        (n === 0 || product.updatedAt === updatedAt),
      "Stato Shopify incompleto o cambiato durante la lettura. Riprova.",
    );
    updatedAt = product.updatedAt;
    skus = product.variants.nodes.map((v) => v.sku);
    collections.push(...product.collections.nodes);
    if (!product.collections.pageInfo.hasNextPage) {
      demand(
        new Set(collections.map((c) => c.id)).size === collections.length,
        "Associazioni Shopify duplicate.",
      );
      return { id, updatedAt, skus, collections };
    }
    const next: string | null = product.collections.pageInfo.endCursor;
    demand(next && next !== after, "Paginazione associazioni non valida.");
    after = next;
  }
  throw new OperationalError(
    "CATALOG_UNAVAILABLE",
    "Associazioni oltre il limite verificato.",
  );
}

async function categoryProduct(
  db: SupabaseClient,
  p: Record<string, unknown>,
  write: boolean,
  deps: CategoryDeps,
) {
  demand(
    typeof p.productId === "string" && UUID.test(p.productId),
    "Prodotto non valido.",
  );
  const product = await deps.product(db, p.productId);
  demand(product, "Prodotto non disponibile.");
  const mapping = await deps.mapping(db, product.sku);
  demand(mapping?.shopify_product_id, "Mapping Shopify non verificato.");
  const id = String(mapping.shopify_product_id).startsWith("gid:")
    ? String(mapping.shopify_product_id)
    : `gid://shopify/Product/${mapping.shopify_product_id}`;
  const remote = await readMemberships(id, deps.query);
  if (write) {
    demand(
      product.entity_type !== "variation",
      "Apri il prodotto padre per gestire questa operazione.",
    );
    const skus = await deps.identity(db, product, id);
    demand(
      skus.length === remote.skus.length &&
        remote.skus.every((sku) => skus.includes(sku)),
      "I formati interni e le varianti Shopify non coincidono. Verifica il collegamento prima di procedere.",
    );
  }
  return remote;
}

/** What a confirmation would change: only eligible editorial collections can be removed. */
export function categoryPlan(
  requested: unknown,
  eligible: { id: string }[],
  before: string[],
) {
  demand(
    Array.isArray(requested) && requested.length <= eligible.length &&
      requested.every((id) => typeof id === "string") &&
      new Set(requested).size === requested.length &&
      requested.every((id) => eligible.some((c) => c.id === id)),
    "Selezione editoriale non verificata.",
  );
  const ids = requested as string[], allowed = eligible.map((c) => c.id);
  const add = ids.filter((id) => !before.includes(id));
  const remove = before.filter((id) => allowed.includes(id) && !ids.includes(id));
  const expected = [...before.filter((id) => !remove.includes(id)), ...add].sort();
  return { add, remove, expected };
}

/** Approval snapshot for `set_catalog_collections`: same shape as before, lean read. */
export async function categorySnapshot(
  db: SupabaseClient,
  p: Record<string, unknown>,
  deps: Partial<CategoryDeps> = {},
) {
  const product = await reading(
    UNREAD,
    () => categoryProduct(db, p, true, { ...defaults, ...deps }),
  );
  demand(
    p.expectedUpdatedAt === product.updatedAt,
    "Shopify è cambiato: ricarica e confronta i dati prima della conferma.",
  );
  return { updatedAt: product.updatedAt, collections: product.collections };
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Permission (`categories`) is checked by the caller before this handler runs. */
export async function handleCategories(
  db: SupabaseClient,
  auth: AuthContext,
  p: Record<string, unknown>,
  overrides: Partial<CategoryDeps> = {},
) {
  const deps = { ...defaults, ...overrides }, action = String(p.action);
  if (action === "get_catalog_collections") {
    return await reading(UNREAD, async () => {
      const product = await categoryProduct(db, p, false, deps);
      const collections = await editorialCollections(deps.query);
      const selected = product.collections.map((c) => c.id);
      return {
        ok: true,
        updatedAt: product.updatedAt,
        selected,
        collections,
        // Memberships outside the editorial list are kept and never sent back by the client.
        preserved: selected.filter((id) => !collections.some((c) => c.id === id)).length,
      };
    });
  }
  demand(action === "set_catalog_collections", "Azione categorie non supportata.");
  demand(
    deps.writes() && p.confirm === true &&
      auth.catalogApproval?.action === action,
    "Conferma server dell’operazione mancante.",
  );
  demand(deps.flag(), "Assegnazioni editoriali temporaneamente disabilitate.");
  const { product, eligible } = await reading(UNREAD, async () => ({
    product: await categoryProduct(db, p, true, deps),
    eligible: await editorialCollections(deps.query),
  }));
  demand(
    product.updatedAt === p.expectedUpdatedAt,
    "Shopify è cambiato prima della scrittura.",
  );
  const before = product.collections.map((c) => c.id);
  const { add, remove, expected } = categoryPlan(p.collectionIds, eligible, before);
  if (!add.length && !remove.length) {
    return { ok: true, result: { state: "VERIFIED", updatedAt: product.updatedAt, added: 0, removed: 0 } };
  }
  // From here a failure may follow a partial write: never report "nothing changed".
  const pending = "Associazioni da riconciliare: ricarica le categorie e controlla lo stato prima di ripetere.";
  try {
    for (const id of add) {
      const r = await deps.query<{ collectionAddProducts: { userErrors: unknown[] } }>(
        "mutation CategoryAssign($id:ID!,$products:[ID!]!){collectionAddProducts(id:$id,productIds:$products){userErrors{message}}}",
        { id, products: [product.id] },
      );
      demand(
        r?.collectionAddProducts && !r.collectionAddProducts.userErrors.length,
        "Associazione rifiutata.",
      );
    }
    for (const id of remove) {
      const r = await deps.query<{
        collectionRemoveProducts: {
          job: { id: string; done: boolean } | null;
          userErrors: unknown[];
        };
      }>(
        "mutation CategoryUnassign($id:ID!,$products:[ID!]!){collectionRemoveProducts(id:$id,productIds:$products){job{id done} userErrors{message}}}",
        { id, products: [product.id] },
      );
      demand(
        r?.collectionRemoveProducts &&
          !r.collectionRemoveProducts.userErrors.length &&
          r.collectionRemoveProducts.job,
        "Rimozione in verifica: non ripetere.",
      );
      let done = r.collectionRemoveProducts.job.done;
      for (let attempt = 0; !done && attempt < 8; attempt++) {
        await deps.wait(400);
        const checked = await deps.query<{ job: { done: boolean } | null }>(
          "query CategoryJob($id:ID!){job(id:$id){done}}",
          { id: r.collectionRemoveProducts.job.id },
        );
        done = checked.job?.done === true;
      }
      demand(done, "Rimozione in verifica: non ripetere.");
    }
    const after = await readMemberships(product.id, deps.query);
    demand(
      same(after.collections.map((c) => c.id).sort(), expected),
      "Associazioni da riconciliare.",
    );
    return {
      ok: true,
      result: { state: "VERIFIED", updatedAt: after.updatedAt, added: add.length, removed: remove.length },
    };
  } catch (error) {
    if (error instanceof OperationalError) throw error;
    throw new OperationalError("CATALOG_UNAVAILABLE", pending, { kind: "RECONCILE" });
  }
}

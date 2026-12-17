import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.49.8";
import { canonicalColor, isColorKey, knownColor, sendableColor } from './admin-plant-colors.ts';
import { isMarcoPdpField, attributeRows } from './marco-pdp-fields.ts';
import { decodeEditorialList, encodeEditorialList } from "./editorial-list-codec.ts";
import { shopifyAdminGraphQL, shopifyAdminGraphQLAtVersion } from "./shopify-admin-client.ts";
import { isEditorialList } from './admin-catalog-policy.ts';
import { getCurrentValue } from './admin-v2-queries-deferred.ts';
import { payloadHash } from "./admin-v2-commands.ts";
import type { CurrentValueRow, FieldDefinition } from "./admin-v2-types.ts";
import {
  faqPairs,
  isSeasonalField,
  resolveShopifyTarget,
  sameShopifyValue,
  serializeValueForShopify,
  type ShopifyFieldTarget,
} from "./admin-v2-field-policy.ts";
import { currentValueOf } from "./admin-v2-validation.ts";

export const EDITORIAL_SYNC_API_VERSION = '2026-10';
const editorialGraphQL: ShopifyGraphQL = (query, variables) => shopifyAdminGraphQLAtVersion(EDITORIAL_SYNC_API_VERSION, query, variables, true);
function graphqlForTarget(target: ShopifyFieldTarget): ShopifyGraphQL {
  return target.kind === 'metafield' && (isEditorialList(target.key) || isColorKey(target.key) || isMarcoPdpField(target.key) || target.key === 'faq_prodotto' || target.key === 'short_intro') ? editorialGraphQL : shopifyAdminGraphQL;
}

export type SyncFailureCode =
  | "BLOCK_SYNC"
  | "STATE_DRIFT"
  | "SYNC_VERIFY_FAILED"
  | "SHOPIFY_WRITE_FAILED";

export class ShopifyFieldSyncError extends Error {
  constructor(readonly code: SyncFailureCode, message: string) {
    super(message);
    this.name = "ShopifyFieldSyncError";
  }
}

export interface ShopifyVariantSnapshot {
  id: string;
  productId: string;
  sku: string;
  price: string;
  compareAtPrice: string | null;
  barcode: string | null;
}

export interface ShopifyMetafieldSnapshot {
  namespace: string;
  key: string;
  type: string;
  value: string;
  compareDigest?: string;
}

export interface ShopifyProductCoreSnapshot {
  id: string;
  handle: string;
  status: string;
  title: string;
  descriptionHtml: string;
  vendor: string;
  tags: string[];
  seo: { title: string | null; description: string | null };
}

export interface ShopifyGraphQL {
  <T>(query: string, variables?: Record<string, unknown>): Promise<T>;
}

export interface ExactShopifyTargetRead {
  value: unknown;
  seo?: ShopifyProductCoreSnapshot["seo"];
  productTitle?: string;
  variant?: ShopifyVariantSnapshot;
  metafield?: ShopifyMetafieldSnapshot | null;
  editorialDefinition?: { namespace: string; key: string; type: string };
}

const PRODUCT_CORE_SNAPSHOT = `
query AdminV2ProductCoreSnapshot($id: ID!) {
  product(id: $id) {
    id handle status title descriptionHtml vendor tags
    seo { title description }
  }
}`;

const EXACT_METAFIELD_TARGET = `
query AdminV2ExactMetafieldTarget($id: ID!, $namespace: String!, $key: String!) {
  product(id: $id) {
    id
    metafield(namespace: $namespace, key: $key) {
      namespace key type value
    }
  }
}`;

const EDITORIAL_LIST_TARGET = `
query AdminEditorialListTarget($id: ID!, $namespace: String!, $key: String!) {
  metafieldDefinitions(ownerType: PRODUCT, namespace: $namespace, key: $key, first: 2) {
    nodes { namespace key type { name } }
    pageInfo { hasNextPage }
  }
  product(id: $id) {
    id
    metafield(namespace: $namespace, key: $key) { namespace key type value compareDigest }
  }
}`;

const SHORT_INTRO_TARGET = `
query AdminShortIntro($id:ID!, $namespace:String!, $key:String!) {
  metafieldDefinitions(ownerType:PRODUCT, namespace:$namespace, key:$key, first:2) {
    nodes { namespace key type { name } access { storefront } }
  }
  product(id:$id) { id metafield(namespace:$namespace,key:$key) { namespace key type value compareDigest } }
}`;

const EXACT_VARIANT_TARGET = `
query AdminV2ExactVariantTarget($first: Int!, $after: String, $query: String!) {
  productVariants(first: $first, after: $after, query: $query) {
    pageInfo { hasNextPage endCursor }
    nodes {
      id sku price compareAtPrice barcode
      product { id }
    }
  }
}`;

const PRODUCT_FIELD_UPDATE = `
mutation AdminV2ProductFieldUpdate($product: ProductUpdateInput!) {
  productUpdate(product: $product) {
    product { id }
    userErrors { field message }
  }
}`;

const VARIANT_FIELD_UPDATE = `
mutation AdminV2VariantFieldUpdate($productId: ID!, $variants: [ProductVariantsBulkInput!]!) {
  productVariantsBulkUpdate(productId: $productId, variants: $variants) {
    productVariants { id }
    userErrors { field message }
  }
}`;

const METAFIELD_UPDATE = `
mutation AdminV2MetafieldUpdate($metafields: [MetafieldsSetInput!]!) {
  metafieldsSet(metafields: $metafields) {
    metafields { namespace key value type }
    userErrors { field message code }
  }
}`;

export function toProductGid(id: string): string {
  const trimmed = id.trim();
  if (/^gid:\/\/shopify\/Product\/\d+$/.test(trimmed)) return trimmed;
  if (/^\d+$/.test(trimmed)) return `gid://shopify/Product/${trimmed}`;
  throw new ShopifyFieldSyncError("BLOCK_SYNC", "ID prodotto Shopify non valido.");
}

function userErrorMessage(
  errors: Array<{ message?: string }> | null | undefined,
): string | null {
  const messages = (errors ?? []).map((entry) => entry.message?.trim()).filter(Boolean);
  return messages.length ? messages.join(" | ") : null;
}

export async function readProductCoreSnapshot(
  shopifyProductId: string,
  graphql: ShopifyGraphQL = shopifyAdminGraphQL,
): Promise<ShopifyProductCoreSnapshot> {
  const id = toProductGid(shopifyProductId);
  const data = await graphql<{ product: ShopifyProductCoreSnapshot | null }>(
    PRODUCT_CORE_SNAPSHOT,
    { id },
  );
  if (!data.product || data.product.id !== id) {
    throw new ShopifyFieldSyncError("BLOCK_SYNC", "Identità del prodotto Shopify non verificata.");
  }
  return data.product;
}

function escapeShopifySearchValue(value: string): string {
  return value.replaceAll("\\", "\\\\").replaceAll('"', '\\"');
}

export async function readExactVariantTarget(
  shopifyProductId: string,
  sku: string,
  graphql: ShopifyGraphQL = shopifyAdminGraphQL,
): Promise<ShopifyVariantSnapshot> {
  const productId = toProductGid(shopifyProductId);
  const numericProductId = productId.slice("gid://shopify/Product/".length);
  const exactSku = sku.trim();
  if (!exactSku) {
    throw new ShopifyFieldSyncError(
      "BLOCK_SYNC",
      "Variante Shopify non identificata in modo univoco tramite SKU.",
    );
  }

  const matches: ShopifyVariantSnapshot[] = [];
  let after: string | null = null;
  let pages = 0;
  do {
    pages += 1;
    const data: {
      productVariants: {
        pageInfo: { hasNextPage: boolean; endCursor: string | null };
        nodes: Array<Omit<ShopifyVariantSnapshot, "productId"> & { product: { id: string } }>;
      };
    } = await graphql(EXACT_VARIANT_TARGET, {
      first: 100,
      after,
      query: `product_id:${numericProductId} AND sku:"${escapeShopifySearchValue(exactSku)}"`,
    });
    for (const node of data.productVariants?.nodes ?? []) {
      if (node.sku === exactSku && node.product?.id === productId) {
        matches.push({
          id: node.id,
          productId: node.product.id,
          sku: node.sku,
          price: node.price,
          compareAtPrice: node.compareAtPrice,
          barcode: node.barcode,
        });
      }
    }
    if (matches.length > 1) break;
    if (!data.productVariants?.pageInfo.hasNextPage) break;
    after = data.productVariants.pageInfo.endCursor;
    if (!after || pages >= 250) {
      throw new ShopifyFieldSyncError(
        "BLOCK_SYNC",
        "Ricerca variante Shopify non conclusiva; sincronizzazione bloccata.",
      );
    }
  } while (pages < 250);

  if (matches.length !== 1) {
    throw new ShopifyFieldSyncError(
      "BLOCK_SYNC",
      matches.length === 0
        ? "Nessuna variante Shopify corrisponde esattamente allo SKU richiesto."
        : "Più varianti Shopify corrispondono allo stesso SKU; sincronizzazione bloccata.",
    );
  }
  return matches[0];
}

/** Strict list definition and CAS support, isolated from pre-existing syncs. */
export async function readEditorialListTarget(productId: string, target: ShopifyFieldTarget, graphql: ShopifyGraphQL = editorialGraphQL): Promise<ExactShopifyTargetRead> {
  if (target.kind !== 'metafield' || target.namespace !== 'custom' || !isEditorialList(target.key)) throw new ShopifyFieldSyncError('BLOCK_SYNC', 'Mapping caratteristiche non consentito.');
  const data = await graphql<{
    product: { id: string; metafield: ShopifyMetafieldSnapshot | null } | null;
    metafieldDefinitions: { nodes: Array<{namespace: string; key: string; type: {name: string}}> ; pageInfo: {hasNextPage: boolean} };
  }>(EDITORIAL_LIST_TARGET, {id:toProductGid(productId),namespace:target.namespace,key:target.key});
  const defs = data.metafieldDefinitions;
  const def = defs?.nodes?.[0];
  const field = data.product?.metafield;
  if (!data.product || data.product.id !== toProductGid(productId) || !Object.hasOwn(data.product, 'metafield') || !defs?.pageInfo || defs.pageInfo.hasNextPage !== false || defs.nodes.length !== 1 || !def || def.namespace !== target.namespace || def.key !== target.key || !['json','list.single_line_text_field','multi_line_text_field'].includes(def.type?.name) ||
    (field && (field.namespace !== target.namespace || field.key !== target.key || field.type !== def.type.name || typeof field.compareDigest !== 'string' || !field.compareDigest))) {
    throw new ShopifyFieldSyncError('BLOCK_SYNC', 'Definizione o tipo Shopify delle caratteristiche non compatibile o non verificabile. Contatta il responsabile.');
  }
  if (field) {
    try { decodeEditorialList(field.value,field.type); } catch { throw new ShopifyFieldSyncError('BLOCK_SYNC','Formato delle caratteristiche ambiguo o non reversibile: originale conservato, sincronizzazione bloccata.'); }
  }
  return {value:field?.value ?? null,metafield:field ?? null,editorialDefinition:{namespace:def.namespace,key:def.key,type:def.type.name}};
}

// The UI returns this opaque hash unchanged on save and on sync.
export function colorBaselineHash(productId: string, sku: string, key: string, field?: ShopifyMetafieldSnapshot | null) {
  return payloadHash({ productId: toProductGid(productId), sku, key,
    value: field?.value ?? null, compareDigest: field?.compareDigest ?? null });
}

export async function readExactMetafieldTarget(
  shopifyProductId: string,
  target: ShopifyFieldTarget,
  graphql: ShopifyGraphQL = graphqlForTarget(target),
): Promise<ShopifyMetafieldSnapshot | null> {
  if (target.kind !== "metafield") {
    throw new ShopifyFieldSyncError("BLOCK_SYNC", "Target metafield non valido.");
  }
  if (isColorKey(target.key) || isMarcoPdpField(target.key) || target.key === 'faq_prodotto' || target.key === 'short_intro') {
    const id = toProductGid(shopifyProductId);
    const read = await graphql<{
      product: { id: string; metafield: ShopifyMetafieldSnapshot | null } | null;
      metafieldDefinitions: { nodes: { namespace: string; key: string; type: { name: string }; access: { storefront: string } }[] };
    }>(SHORT_INTRO_TARGET, { id, namespace: target.namespace, key: target.key });
    const defs = read.metafieldDefinitions?.nodes;
    const def = defs?.[0];
    const field = read.product?.metafield;
    if (!def || defs.length !== 1 || def.namespace !== 'custom' || def.key !== target.key ||
        def.type?.name !== target.valueType || def.access?.storefront !== 'PUBLIC_READ' ||
        read.product?.id !== id || field === undefined || (field && (typeof field.value !== 'string' || typeof field.compareDigest !== 'string' || !field.compareDigest ||
        (target.key === 'attributi_prodotto' && !attributeRows(field.value)) || field.key !== def.key || field.namespace !== def.namespace || field.type !== def.type.name))) {
      throw new ShopifyFieldSyncError('BLOCK_SYNC', 'Definizione o valore del metafield non verificabili.');
    }
    return field;
  }
  if (isEditorialList(target.key)) return (await readEditorialListTarget(shopifyProductId,target,graphql)).metafield ?? null;
  const id = toProductGid(shopifyProductId);
  const data = await graphql<{
    product: null | { id: string; metafield: ShopifyMetafieldSnapshot | null };
  }>(EXACT_METAFIELD_TARGET, {
    id,
    namespace: target.namespace,
    key: target.key,
  });
  const field = data.product?.metafield;
  if (!data.product || data.product.id !== id || field === undefined ||
      (field !== null && (field.namespace !== target.namespace || field.key !== target.key ||
        (field.type !== target.valueType && !(isSeasonalField(target.key) && field.type === 'list.single_line_text_field')) || typeof field.value !== 'string'))) {
    throw new ShopifyFieldSyncError("BLOCK_SYNC", "Identità o rilettura del metafield incompleta.");
  }
  return field;
}

export function readProductCoreTargetValue(
  snapshot: ShopifyProductCoreSnapshot,
  target: ShopifyFieldTarget,
): unknown {
  if (target.kind === "product") return snapshot[target.field];
  if (target.kind === "seo") return target.field === "title"
    ? snapshot.seo?.title || snapshot.title
    : snapshot.seo?.description ?? null;
  throw new ShopifyFieldSyncError("BLOCK_SYNC", "Il target non è un campo prodotto core.");
}

export async function readExactShopifyTarget(input: {
  productId: string;
  sku: string;
  target: ShopifyFieldTarget;
  graphql?: ShopifyGraphQL;
  expectedRemote?: unknown;
  hasExpectedRemote?: boolean;
}): Promise<ExactShopifyTargetRead> {
  const graphql = input.graphql ?? graphqlForTarget(input.target);
  if (input.target.kind === "product" || input.target.kind === "seo") {
    const core = await readProductCoreSnapshot(input.productId, graphql);
    if (input.target.kind === "seo" && (!core.seo ||
      !Object.hasOwn(core.seo, "title") || !Object.hasOwn(core.seo, "description"))) {
      throw new ShopifyFieldSyncError("BLOCK_SYNC", "Snapshot SEO live incompleto.");
    }
    return {
      value: readProductCoreTargetValue(core, input.target),
      ...(input.target.kind === "seo" ? { seo: core.seo, productTitle: core.title } : {}),
    };
  }
  if (input.target.kind === "variant") {
    const variant = await readExactVariantTarget(input.productId, input.sku, graphql);
    return { value: variant[input.target.field], variant };
  }
  if (isEditorialList(input.target.key)) return readEditorialListTarget(input.productId,input.target,graphql);
  const metafield = await readExactMetafieldTarget(input.productId, input.target, graphql);
  return { value: metafield?.value ?? null, metafield };
}

export type ShopifyWritePlan =
  | { operation: "productUpdate"; variables: { product: Record<string, unknown> } }
  | {
    operation: "productVariantsBulkUpdate";
    variables: { productId: string; variants: Array<Record<string, unknown>> };
  }
  | { operation: "metafieldsSet"; variables: { metafields: Array<Record<string, unknown>> } };

/** Un solo target; per SEO conserva il campo adiacente dal medesimo snapshot live. */
export function buildShopifyWritePlan(input: {
  productId: string;
  target: ShopifyFieldTarget;
  value: string | string[];
  resolvedTarget?: ExactShopifyTargetRead;
}): ShopifyWritePlan {
  const productId = toProductGid(input.productId);
  if (input.target.kind === "product") {
    if (input.target.field === 'tags') {
      const protectedTags = (value: unknown) => Array.isArray(value)
        ? value.filter(t => typeof t === 'string' && /^og(?:qa)?shipping/i.test(t)).sort() : null;
      const original = protectedTags(input.resolvedTarget?.value);
      if (!original || JSON.stringify(original) !== JSON.stringify(protectedTags(input.value))) {
        throw new ShopifyFieldSyncError('BLOCK_SYNC', 'Mantieni invariati i tag logistici già presenti.');
      }
    }
    return {
      operation: "productUpdate",
      variables: { product: { id: productId, [input.target.field]: input.value } },
    };
  }
  if (input.target.kind === "seo") {
    const seo = input.resolvedTarget?.seo;
    if (!seo || !Object.hasOwn(seo, "title") || !Object.hasOwn(seo, "description")) {
      throw new ShopifyFieldSyncError("BLOCK_SYNC", "Snapshot SEO live necessario prima della scrittura.");
    }
    return {
      operation: "productUpdate",
      variables: {
        product: { id: productId, seo: { ...seo, [input.target.field]: input.value } },
      },
    };
  }
  if (input.target.kind === "variant") {
    const variant = input.resolvedTarget?.variant;
    if (!variant || variant.productId !== productId) {
      throw new ShopifyFieldSyncError(
        "BLOCK_SYNC",
        "Variante Shopify non identificata in modo univoco tramite SKU.",
      );
    }
    return {
      operation: "productVariantsBulkUpdate",
      variables: {
        productId,
        variants: [{ id: variant.id, [input.target.field]: input.value }],
      },
    };
  }
  const target = input.target;
  if (isColorKey(target.key) && (target.namespace !== 'custom' || target.valueType !== 'single_line_text_field' ||
      !canonicalColor(input.value) || !input.resolvedTarget || !knownColor(input.resolvedTarget.value) ||
      (input.resolvedTarget.value !== null && !input.resolvedTarget.metafield?.compareDigest))) {
    throw new ShopifyFieldSyncError('BLOCK_SYNC', 'Colore o confronto Shopify non valido.');
  }
  if (target.key === 'faq_prodotto' && (target.namespace !== 'custom' || target.valueType !== 'json' ||
      typeof input.value !== 'string' || !faqPairs(input.value) || !input.resolvedTarget ||
      (input.resolvedTarget.value !== null && !input.resolvedTarget.metafield?.compareDigest))) {
    throw new ShopifyFieldSyncError('BLOCK_SYNC', 'FAQ o confronto Shopify non validi.');
  }
  const editorial = isEditorialList(target.key);
  if (editorial) {
    const def = input.resolvedTarget?.editorialDefinition;
    let items: unknown;
    try { items = typeof input.value === 'string' ? JSON.parse(input.value) : null; } catch { /* blocked below */ }
    if (!def || def.namespace !== target.namespace || def.key !== target.key || !['json','list.single_line_text_field','multi_line_text_field'].includes(def.type) || !Array.isArray(items) || items.length === 0 || items.length > 50 || items.some(x=>typeof x !== 'string' || !x.trim() || x.length>1000 || (def.type==='list.single_line_text_field' && /[\r\n]/.test(x)))) {
      throw new ShopifyFieldSyncError('BLOCK_SYNC', 'Caratteristiche non valide o definizione Shopify non verificata. Nessun aggiornamento eseguito.');
    }
    if (input.resolvedTarget?.metafield && !input.resolvedTarget.metafield.compareDigest) throw new ShopifyFieldSyncError('BLOCK_SYNC','Controllo concorrenza Shopify non disponibile.');
  }
  let wireValue = input.value;
  if (editorial) {
    try { wireValue = encodeEditorialList(input.value as string,input.resolvedTarget!.editorialDefinition!.type); }
    catch { throw new ShopifyFieldSyncError('BLOCK_SYNC','Le voci contengono righe vuote, spazi esterni o separatori ambigui: sincronizzazione bloccata senza modificare Shopify.'); }
  }
  const metafieldType = isSeasonalField(target.key)
    ? target.valueType
    : input.resolvedTarget?.metafield?.type ?? target.valueType;
  return {
    operation: "metafieldsSet",
    variables: {
      metafields: [{
        ownerId: productId,
        namespace: target.namespace,
        key: target.key,
        type: editorial ? input.resolvedTarget!.editorialDefinition!.type : metafieldType,
        ...(editorial || isColorKey(target.key) || isMarcoPdpField(target.key) || target.key === 'faq_prodotto' || target.key === 'short_intro' ? {compareDigest: input.resolvedTarget?.metafield?.compareDigest ?? null} : {}),
        value: wireValue,
      }],
    },
  };
}

export async function executeShopifyWritePlan(
  plan: ShopifyWritePlan,
  graphql: ShopifyGraphQL = shopifyAdminGraphQL,
): Promise<void> {
  if (plan.operation === "productUpdate") {
    const data = await graphql<{
      productUpdate: { userErrors: Array<{ message: string }> };
    }>(PRODUCT_FIELD_UPDATE, plan.variables);
    const error = userErrorMessage(data.productUpdate?.userErrors);
    if (error) throw new ShopifyFieldSyncError("SHOPIFY_WRITE_FAILED", error);
    return;
  }
  if (plan.operation === "productVariantsBulkUpdate") {
    const data = await graphql<{
      productVariantsBulkUpdate: { userErrors: Array<{ message: string }> };
    }>(VARIANT_FIELD_UPDATE, plan.variables);
    const error = userErrorMessage(data.productVariantsBulkUpdate?.userErrors);
    if (error) throw new ShopifyFieldSyncError("SHOPIFY_WRITE_FAILED", error);
    return;
  }
  const data = await graphql<{
    metafieldsSet: { userErrors: Array<{ message: string }> };
  }>(METAFIELD_UPDATE, plan.variables);
  const error = userErrorMessage(data.metafieldsSet?.userErrors);
  if (error) throw new ShopifyFieldSyncError("SHOPIFY_WRITE_FAILED", error);
}

/**
 * Esegue la sequenza read/compare/write/read usando sempre lo stesso target
 * deterministico. La funzione è separata dal persistence layer per rendere
 * verificabile che anche la lettura post-write sia esatta.
 */
export async function performVerifiedShopifyFieldWrite(input: {
  productId: string;
  sku: string;
  target: ShopifyFieldTarget;
  expected: string | string[];
  previousVerifiedAt: string | null | undefined;
  previousVerifiedValue: unknown;
  expectedRemote?: unknown;
  hasExpectedRemote?: boolean;
  expectedColorHash?: unknown;
  graphql?: ShopifyGraphQL;
  verifyBeforeWrite?: () => Promise<void>;
}): Promise<{ verifiedValue: unknown; writePerformed: boolean }> {
  const graphql = input.graphql ?? graphqlForTarget(input.target);
  const before = await readExactShopifyTarget({
    productId: input.productId,
    sku: input.sku,
    target: input.target,
    graphql,
  });

  if (input.target.kind === 'metafield' && isColorKey(input.target.key) &&
      (!input.hasExpectedRemote || !knownColor(before.value) || !canonicalColor(input.expected))) {
    throw new ShopifyFieldSyncError('BLOCK_SYNC', 'Confronto colore non verificabile.');
  }
  if (input.target.kind === 'metafield' && isColorKey(input.target.key) &&
      input.expectedColorHash !== await colorBaselineHash(input.productId, input.sku, input.target.key, before.metafield)) {
    throw new ShopifyFieldSyncError('STATE_DRIFT', 'Identità o versione del colore Shopify cambiata.');
  }
  if (input.target.kind === 'metafield' && input.target.key === 'faq_prodotto' &&
      (!input.hasExpectedRemote || !faqPairs(input.expected))) {
    throw new ShopifyFieldSyncError('BLOCK_SYNC', 'FAQ o approvazione mancanti.');
  }
  if (input.hasExpectedRemote && !sameShopifyValue(input.target, before.value, input.expectedRemote)) throw new ShopifyFieldSyncError('STATE_DRIFT','Shopify è cambiato dopo la conferma.');

  if (input.target.kind === 'metafield' && isEditorialList(input.target.key)) {
    buildShopifyWritePlan({productId:input.productId,target:input.target,value:input.expected,resolvedTarget:before});
    await input.verifyBeforeWrite?.();
  }

  // Riconcilia un retry dopo timeout/verifica interrotta soltanto se Shopify
  // espone già la rappresentazione canonica richiesta. I valori stagionali
  // legacy restano leggibili, ma devono essere riscritti nel formato scalare.
  if (matchesCanonicalShopifyRepresentation(input.target, before, input.expected)) {
    return { verifiedValue: before.value, writePerformed: false };
  }

  if (
    input.previousVerifiedAt &&
    !sameShopifyValue(input.target, before.value, input.previousVerifiedValue)
  ) {
    throw new ShopifyFieldSyncError(
      "STATE_DRIFT",
      "Il valore Shopify è cambiato dopo l’ultima verifica.",
    );
  }

  const plan = buildShopifyWritePlan({
    productId: input.productId,
    target: input.target,
    value: input.expected,
    resolvedTarget: before,
  });
  await input.verifyBeforeWrite?.();
  await executeShopifyWritePlan(plan, graphql);

  const after = await readExactShopifyTarget({
    productId: input.productId,
    sku: input.sku,
    target: input.target,
    graphql,
  });
  if (!matchesCanonicalShopifyRepresentation(input.target, after, input.expected)) {
    throw new ShopifyFieldSyncError(
      "SYNC_VERIFY_FAILED",
      "Shopify non restituisce il valore appena scritto.",
    );
  }
  if (input.target.kind === "seo") {
    const companion = input.target.field === "title" ? "description" : "title";
    const companionValue = (read: ExactShopifyTargetRead) => companion === "title"
      ? read.seo?.title || read.productTitle || null
      : read.seo?.description || null;
    if (!after.seo || companionValue(before) !== companionValue(after)) {
      throw new ShopifyFieldSyncError("SYNC_VERIFY_FAILED", "Shopify ha modificato il campo SEO adiacente.");
    }
  }
  return { verifiedValue: after.value, writePerformed: true };
}

function matchesCanonicalShopifyRepresentation(
  target: ShopifyFieldTarget,
  read: ExactShopifyTargetRead,
  expected: string | string[],
): boolean {
  if (target.kind === 'metafield' && isEditorialList(target.key)) {
    return Boolean(read.editorialDefinition && read.metafield?.type === read.editorialDefinition.type) && read.value === encodeEditorialList(expected as string,read.editorialDefinition!.type);
  }
  if (target.kind === "metafield" && isSeasonalField(target.key)) {
    return read.metafield?.type === "single_line_text_field" &&
      typeof read.value === "string" &&
      typeof expected === "string" &&
      read.value === expected;
  }
  return sameShopifyValue(target, read.value, expected);
}

export interface SyncFieldInput {
  actor: string;
  productId: string;
  fieldKey: string;
  expectedVersion: number;
  idempotencyKey: string;
}

function syncPayload(input: SyncFieldInput): Record<string, unknown> {
  return {
    action: "sync_field",
    productId: input.productId,
    fieldKey: input.fieldKey,
    expectedVersion: input.expectedVersion,
  };
}

export async function lookupSyncReplay(
  db: SupabaseClient,
  input: SyncFieldInput,
): Promise<Record<string, unknown> | null> {
  const hash = await payloadHash(syncPayload(input));
  const { data, error } = await db
    .from("product_admin_command_log")
    .select("payload_hash,result_json")
    .eq("actor", input.actor)
    .eq("idempotency_key", input.idempotencyKey)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  if (data.payload_hash !== hash) {
    return { ok: false, code: "IDEMPOTENCY_CONFLICT" };
  }
  return { ...(data.result_json as Record<string, unknown>), replayed: true };
}

export async function markSyncResult(
  db: SupabaseClient,
  input: SyncFieldInput & {
    success: boolean;
    verifiedValue?: unknown;
    errorCode?: SyncFailureCode;
    errorMessage?: string;
  },
): Promise<Record<string, unknown>> {
  const hash = await payloadHash(syncPayload(input));
  const { data, error } = await db.rpc("admin_complete_product_field_sync", {
    p_actor: input.actor,
    p_product_id: input.productId,
    p_field_key: input.fieldKey,
    p_expected_version: input.expectedVersion,
    p_idempotency_key: input.idempotencyKey,
    p_payload_hash: hash,
    p_success: input.success,
    p_verified_value: input.verifiedValue ?? null,
    p_error_code: input.errorCode ?? null,
    p_error_message: input.errorMessage ?? null,
  });
  if (error) throw error;
  return data as Record<string, unknown>;
}

export async function syncFieldToShopify(input: {
  db: SupabaseClient;
  command: SyncFieldInput;
  definition: FieldDefinition;
  row: CurrentValueRow;
  sku: string;
  shopifyProductId: string;
  expectedRemote?: unknown;
  hasExpectedRemote?: boolean;
  expectedColorHash?: unknown;
}): Promise<Record<string, unknown>> {
  const target = resolveShopifyTarget(input.definition);
  if (!target) {
    throw new ShopifyFieldSyncError("BLOCK_SYNC", "Campo non sincronizzabile.");
  }
  const expected = serializeValueForShopify(
    input.definition,
    currentValueOf(input.row),
  );
  const result = await performVerifiedShopifyFieldWrite({
    productId: input.shopifyProductId,
    sku: input.sku,
    target,
    expected,
    expectedRemote: input.expectedRemote,
    hasExpectedRemote: input.hasExpectedRemote,
    expectedColorHash: input.expectedColorHash,
    verifyBeforeWrite: async () => {
      const current = await getCurrentValue(input.db, input.command.productId, input.command.fieldKey);
      if (!current || (isColorKey(input.command.fieldKey) && !sendableColor(current)) || current.version !== input.command.expectedVersion || current.review_status !== 'approved' || current.publish_blocked || await payloadHash({value:currentValueOf(current)}) !== await payloadHash({value:currentValueOf(input.row)})) {
        throw new ShopifyFieldSyncError('STATE_DRIFT','La bozza è cambiata dopo la conferma: ricarica prima di sincronizzare.');
      }
    },
    previousVerifiedAt: input.row.shopify_verified_at,
    previousVerifiedValue: input.row.shopify_verified_value,
  });
  return await markSyncResult(input.db, {
    ...input.command,
    success: true,
    verifiedValue: result.verifiedValue,
  });
}

export function shopifySyncEnabled(): boolean {
  return (Deno.env.get("PRODUCT_ADMIN_SHOPIFY_SYNC_ENABLED") ?? "false")
    .toLowerCase() === "true";
}

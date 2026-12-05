import { isMarcoPdpField } from './marco-pdp-fields.ts';
import { isManualDraftCuriosity } from './admin-v2-field-policy.ts';
import { readDraftSummary } from './admin-draft-summary.ts';
import { comparisonDraftPlan, planDraftMetafields, requestedDraftFields, requireDraftBotanicalReview, unreadDraftMetafields, verifyAdminDraftFields, verifyDraftMetafields } from './admin-draft-metafields.ts';
import { editorialCollections } from './admin-catalog-commerce.ts';
import { shopifySyncEnabled } from './admin-v2-shopify-field-sync.ts';
import { botanicalReviewTarget, catalogAllowed, requireCatalog, CATALOG_MUTATIONS } from './admin-catalog-policy.ts';
import { canaryScope, requireCanaryProduct } from './admin-canary-service.ts';
import { requireCanaryScope, requireCanaryDraft } from './admin-canary-policy.ts';
import type { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8';
import type { AuthContext, FieldDefinition } from './admin-v2-types.ts';
import {
  approvalMatches,
  CANONICAL_HANDLES,
  canonicalMembershipAligned,
  categoryDiff,
  demand,
  DRAFT_BOTANICAL_KEYS,
  operationalAccess,
  OperationalError,
  parseOperationalApproval,
  type ProductDraft,
  UUID,
  validateDraft,
  verifyCreatedMapping,
} from './admin-operational-core.ts';
import { payloadHash, writeMode, writesEnabled } from './admin-v2-commands.ts';
import { getExactShopifyProductMapping, getFieldDefinitions } from './admin-v2-queries-deferred.ts';
import { isFieldEditable, validateValue } from './admin-v2-validation.ts';
import { shopifyAdminGraphQLAtVersion } from './shopify-admin-client.ts';

const graphql = <T>(q: string, v: Record<string, unknown> = {}) =>
  shopifyAdminGraphQLAtVersion<T>('2026-01', q, v);
export const operationalFlags = () => ({
  drafts: writesEnabled() && Deno.env.get('PRODUCT_ADMIN_DRAFTS_ENABLED') === 'true',
  shopify: writesEnabled() && Deno.env.get('PRODUCT_ADMIN_DRAFT_SHOPIFY_ENABLED') === 'true',
  approval: parseOperationalApproval(Deno.env.get('PRODUCT_ADMIN_OPERATIONAL_APPROVAL')) !== null,
});
const currentApproval = () => parseOperationalApproval(Deno.env.get('PRODUCT_ADMIN_OPERATIONAL_APPROVAL'));
// All pages read; never turn a PostgREST page limit into a catalogue count.
async function allRows(db: SupabaseClient, table: string, columns: string) {
  const rows: Record<string, unknown>[] = [];
  for (let offset = 0; offset < 100000; offset += 500) {
    const { data, error } = await db.from(table).select(columns).order('id').range(
      offset,
      offset + 499,
    );
    if (error) {
      throw new OperationalError(
        'CATALOG_UNAVAILABLE',
        'Catalogo interno non disponibile: verificare schema e autorizzazioni.',
      );
    }
    rows.push(...(data as unknown as Record<string, unknown>[]));
    if ((data ?? []).length < 500) return rows;
  }
  throw new OperationalError(
    'CATALOG_UNAVAILABLE',
    'Catalogo oltre il limite di lettura: conteggi non presentati.',
  );
}
export async function catalogCategories(db: SupabaseClient) {
  const [categories, maps, assignments, products] = await Promise.all([
    allRows(
      db,
      'product_categories',
      'id,display_name,slug,parent_id,level,is_active,visible_admin,visible_storefront',
    ),
    allRows(
      db,
      'product_category_shopify_map',
      'id,category_id,shopify_handle,shopify_collection_gid,map_status,last_checked_at',
    ),
    allRows(db, 'product_category_assignments', 'id,product_id,category_id,status'),
    allRows(db, 'products', 'id,sku,entity_type,is_active'),
  ]);
  const canonicalMaps = maps.filter((m) =>
    (CANONICAL_HANDLES as readonly unknown[]).includes(m.shopify_handle)
  );
  const categoryIds = new Set(canonicalMaps.map((m) => m.category_id));
  const families = products.filter((p) => p.entity_type !== 'variation' && p.is_active);
  const approved = assignments.filter((a) =>
    a.status === 'approved' && categoryIds.has(a.category_id)
  );
  const list = categories.filter((c) => c.visible_admin).map((c) => ({
    ...c,
    id: String(c.id),
    is_active: c.is_active === true,
    maps: canonicalMaps.filter((m) => m.category_id === c.id),
    productCount: new Set(
      approved.filter((a) => a.category_id === c.id && families.some((p) => p.id === a.product_id))
        .map((a) => a.product_id),
    ).size,
  }));
  return {
    categories: list,
    products: families.map((p) => ({
      ...p,
      id: String(p.id),
      sku: String(p.sku),
      categoryIds: approved.filter((a) => a.product_id === p.id).map((a) => a.category_id),
      unmanagedApprovedCategoryIds: assignments.filter((a) =>
        a.product_id === p.id && a.status === 'approved' && !categoryIds.has(a.category_id)
      ).map((a) => a.category_id),
    })),
    source: 'SUPABASE_INTERNAL',
    observedAt: new Date().toISOString(),
    atomicSnapshot: false,
    historicalReview: { total: 82, resolved: null, status: 'UNRECONCILED' },
    missingCanonicalHandles: CANONICAL_HANDLES.filter((h) =>
      !canonicalMaps.some((m) => m.shopify_handle === h)
    ),
    notice:
      'Conteggi interni delle assegnazioni approvate; non sono conteggi Shopify né attestazioni di pubblicazione. Lettura paginata, non snapshot transazionale.',
  };
}
function editorialKeys(draft: ProductDraft) {
  return ['title', 'description', ...(draft.tags.length ? ['tags'] : []),
    ...(draft.seoTitle ? ['seo_title'] : []), ...(draft.seoDescription ? ['seo_description'] : []),
    ...requestedDraftFields(draft).map(field => field.fieldKey)];
}

// The operational RPCs lock the same operation and advance its state atomically.
// A saved payload is immutable through the Admin API. Recheck its version after external I/O.
async function checkDraftVersion(db: SupabaseClient, op: {id:string; actor:string; payload_hash:string}, states:string[]) {
  const {data, error} = await db.from('admin_product_operations').select('id')
    .eq('id', op.id).eq('actor', op.actor).eq('payload_hash', op.payload_hash).in('state', states).single();
  if (error || !data) throw new OperationalError('NEEDS_RECONCILIATION',
    'Versione o stato della bozza cambiati. Ricarica la stessa operazione.');
}

async function hasBotanicalReceipt(db: SupabaseClient, actor: string, id: string, hash: string) {
  const { data, error } = await db.from('admin_catalog_approvals').select('id').eq('actor', actor)
    .eq('action', 'save_new_product').eq('target', botanicalReviewTarget(id)).eq('state', 'COMPLETE')
    .contains('result', { botanicalReview: { operationId: id, payloadHash: hash } }).limit(1).maybeSingle();
  demand(!error, 'Ricevuta botanica non disponibile. Rileggere la bozza.');
  return Boolean(data);
}

async function localReceipt<T extends {productId: string}>(db: SupabaseClient, result: T, fields: ReturnType<typeof validatedFields>) {
  demand(result && UUID.test(result.productId), 'Salvataggio non riletto: recuperare la stessa richiesta.');
  const { data, error } = await db.from('product_current_values')
    .select('product_id,field_key,value_text,value_json,value_number').eq('product_id', result.productId)
    .in('field_key', fields.map(field => field.key));
  if (error || !Array.isArray(data)) throw new OperationalError('NEEDS_RECONCILIATION',
    'Bozza Admin salvata. Recupera la stessa richiesta per rileggere i campi.',
    {productId: result.productId, adminFieldVerification: fields.map(field => ({fieldKey: field.key, state:'UNREAD'}))});
  try {
    return { ok: true, result, adminFieldVerification: verifyAdminDraftFields(result.productId, fields, data) };
  } catch (cause) {
    if (!(cause instanceof OperationalError)) throw cause;
    throw new OperationalError(cause.code, cause.message, {...cause.details, productId: result.productId});
  }
}

function validatedFields(draft: ProductDraft, defs: FieldDefinition[]) {
  const entries: Record<string, unknown> = {
    title: draft.title,
    description: draft.description,
    ...(draft.shortDescription ? { short_description: draft.shortDescription } : {}),
    seo_title: draft.seoTitle,
    seo_description: draft.seoDescription,
  };
  for (const [key, value] of Object.entries(draft.botanical)) {
    demand(!Object.hasOwn(entries, key), 'Campo botanico duplicato.');
    const def = defs.find((d) => d.key === key);
    demand(
      def && def.applies_to !== 'variant' && isFieldEditable(def).ok && (key === 'curiosita' ? isManualDraftCuriosity(def) : !def.manual_only) &&
        (DRAFT_BOTANICAL_KEYS as readonly string[]).includes(key),
      'Campo botanico non ammesso dal registro.',
    );
    entries[key] = value;
  }
  return Object.entries(entries).filter(([, v]) => v !== '').map(([key, value]) => {
    const def = defs.find((d) => d.key === key);
    demand(
      def && isFieldEditable(def).ok && validateValue(def, value).ok,
      `Valore non ammesso per ${def?.label ?? 'il campo'}.`,
    );
    return {
      key,
      ...(typeof value === 'number'
        ? { number: value }
        : typeof value === 'string'
        ? { text: value }
        : { json: value }),
    };
  });
}
const PRODUCT_FIELDS =
  `id handle status title shortIntro:metafield(namespace:"custom",key:"short_intro"){type value} descriptionHtml vendor productType tags seo { title description } metafield(namespace:"online_garden",key:"creation_id") { namespace key type value } collections(first:250){nodes{id} pageInfo{hasNextPage}} media(first:20){nodes{id status alt ... on MediaImage{image{url}}} pageInfo{hasNextPage}} variants(first:100) { nodes { id sku price compareAtPrice selectedOptions { name value } } pageInfo { hasNextPage } }`;
interface ShopifyDraft {
  id: string;
  handle: string;
  status: string;
  title: string;
  descriptionHtml: string;
  shortIntro?: { value: string; type: string } | null;
  vendor: string;
  productType: string;
  tags: string[];
  seo: { title: string | null; description: string | null };
  metafield: {namespace:string;key:string;type:string;value:string} | null;
  collections: { nodes: {id:string}[]; pageInfo: {hasNextPage:boolean} };
  media?: { nodes: {id:string;status:string;alt:string | null;image?:{url:string}|null}[];pageInfo:{hasNextPage:boolean} };
  variants: {
    nodes: { id: string; sku: string; price: string; compareAtPrice: string | null; selectedOptions: { name: string; value: string }[] }[];
    pageInfo: { hasNextPage: boolean };
  };
}
// validateDraft has already enforced the editor's HTML allowlist.
function draftDescriptionHtml(text: string) {
  return text.includes('<') ? text : text.replace(/\n/g, '<br>');
}

function verifyNativeDraftFields(draft: ProductDraft, product?: ShopifyDraft) {
  const values = [
    ['title', draft.title, product?.title],
    ['description', draftDescriptionHtml(draft.description).trim(), product?.descriptionHtml?.trim()],
    ['seo_title', draft.seoTitle, product?.seo?.title === null ? product?.title : product?.seo?.title],
    ['seo_description', draft.seoDescription, product?.seo?.description],
  ];
  return values.filter(([,expected]) => Boolean(expected)).map(([fieldKey,expected,actual]) => ({
    fieldKey, state: actual == null ? 'UNREAD' : expected === actual ? 'VERIFIED' : 'NOT_VERIFIED',
  }));
}

function hasDraftIdentity(product: ShopifyDraft, operationId: string) {
  const marker = product.metafield;
  return product.handle === 'og-draft-' + operationId && marker?.namespace === 'online_garden' &&
    marker.key === 'creation_id' && marker.type === 'single_line_text_field' && marker.value === operationId;
}

function verifiedLinks(draft: ProductDraft, opId: string, product: ShopifyDraft, collections: string[]) {
  demand(
    hasDraftIdentity(product, opId) &&
      !product.variants.pageInfo.hasNextPage,
    'Identità della bozza non verificata.',
  );
  demand(
    product.title === draft.title && (!draft.vendor || product.vendor === draft.vendor) &&
      (!draft.productType || product.productType === draft.productType) &&
      product.descriptionHtml.trim() === draftDescriptionHtml(draft.description).trim() &&
      (!draft.shortDescription || (product.shortIntro?.type === 'multi_line_text_field' && product.shortIntro.value === draft.shortDescription)) &&
      (!draft.seoTitle || (product.seo.title || product.title) === draft.seoTitle) &&
      (!draft.seoDescription || product.seo.description === draft.seoDescription) &&
      product.tags.length === draft.tags.length && draft.tags.every(tag => product.tags.includes(tag)) &&
      collections.every(id => product.collections.nodes.some(c => c.id === id)) &&
      product.variants.nodes.every((v) =>
        draft.variants.some((x) =>
          x.sku === v.sku && v.selectedOptions.length === 1 &&
          v.selectedOptions[0].name === 'Formato' && v.selectedOptions[0].value === x.option && Number(x.price) === Number(v.price) &&
          (x.compareAtPrice === null
            ? v.compareAtPrice === null
            : Number(x.compareAtPrice) === Number(v.compareAtPrice))
        )
      ),
    'La bozza Shopify è cambiata: riconciliazione manuale richiesta.',
  );
  if (draft.images.length) {
    const media = product.media;
    const ready = media?.nodes.filter(item => item.status === 'READY' && item.image?.url) ?? [];
    demand(media && !media.pageInfo.hasNextPage && ready.length === draft.images.length &&
      draft.images.every(image => ready.some(item => item.image?.url === image.url && item.alt === image.alt)),
      'Attendere le immagini Shopify disponibili e recuperare lo stato senza ricreare la bozza.');
  }
  return verifyCreatedMapping(draft, { ...product, variants: product.variants.nodes });
}
async function verifyShopifySkus(draft: ProductDraft, shopify: typeof graphql) {
  const skus = new Set([draft.sku, ...draft.variants.map(v => v.sku)].map(sku => sku.toLowerCase()));
  // validateDraft restricts each term to letters, digits, dots, underscores and hyphens.
  const query = [...new Set([draft.sku, ...draft.variants.map(v => v.sku)])]
    .map(sku => `sku:"${sku}"`).join(' OR ');
  let found;
  try {
    found = await shopify<{ productVariants: { nodes: { sku: string | null }[]; pageInfo: { hasNextPage: boolean } } }>(
      'query DraftSku($query:String!){productVariants(first:100,query:$query){nodes{sku} pageInfo{hasNextPage}}}', { query },
    );
  } catch {
    throw new OperationalError('CATALOG_UNAVAILABLE', 'Verifica dei codici su Shopify non disponibile. Riprova prima di salvare.');
  }
  if (found.productVariants.nodes.some(v => v.sku && skus.has(v.sku.toLowerCase()))) {
    throw new OperationalError('SKU_CONFLICT', 'Codice già utilizzato su Shopify. Genera un nuovo codice nelle opzioni avanzate.');
  }
  if (found.productVariants.pageInfo.hasNextPage) {
    throw new OperationalError('CATALOG_UNAVAILABLE', 'Verifica dei codici Shopify incompleta. Nessuna disponibilità confermata.');
  }
}

export async function handleOperational(
  db: SupabaseClient,
  auth: AuthContext,
  p: Record<string, unknown>,
  shopify: typeof graphql = graphql,
) {
  const action = String(p.action);
  const flags = operationalFlags();
  const scope = canaryScope();
  const ordinary = auth.catalogGrant?.enabled === true && auth.roles.includes('editor');
  const canary = !ordinary;
  const approval = () => ordinary && auth.catalogApproval ? {action: (action === 'apply_categories' ? 'apply_categories' : 'create_shopify_draft') as 'apply_categories'|'create_shopify_draft', target: action === 'apply_categories' ? String(p.expectedHash) : action === 'recover_shopify_draft' ? auth.catalogApproval.target.replace(/^recovery:/,'') : auth.catalogApproval.target, expiresAt: new Date(Date.now()+60000).toISOString()} : currentApproval();
  const scoped = (a: string) => !canary || Boolean(scope?.actorId === auth.userId && scope?.actions.includes(a));
  if (['save_new_product', 'create_shopify_draft', 'recover_shopify_draft', 'apply_categories'].includes(action) && canary) {
    requireCanaryScope(scope, auth.userId, auth.roles, action);
  }
  if (ordinary) {
    if (CATALOG_MUTATIONS[action]) {
      requireCatalog(auth, CATALOG_MUTATIONS[action]);
      const target = action === 'save_new_product' && typeof p.operationId === 'string' ? botanicalReviewTarget(p.operationId)
        : action === 'save_new_product' ? 'new-sku:' + String((p.draft as Record<string,unknown>)?.sku ?? '').toLowerCase()
        : action === 'recover_shopify_draft' ? 'recovery:' + String(p.operationId)
        : action === 'create_shopify_draft' ? String(p.operationId) : String(p.productId);
      demand(auth.catalogApproval?.action === action && auth.catalogApproval.target === target, 'Conferma server specifica mancante.');
    }
    if (action === 'save_new_product') demand(flags.drafts && p.confirm === true, 'Salvataggio non abilitato o conferma mancante.');
    if (action === 'create_shopify_draft') demand(flags.shopify && auth.catalogApproval?.action === action && p.confirm === true, 'Invio non approvato.');
  } else operationalAccess(action, auth.roles, flags, p.confirm === true);
  // Recovery may complete the internal mapping; the global write switch must stop it too.
  if (action === 'recover_shopify_draft' && !writesEnabled()) {
    throw new OperationalError('WRITES_DISABLED', 'Recupero della bozza non abilitato.');
  }
  if (
    action === 'save_new_product' && writeMode() === 'canary' &&
    !(catalogAllowed(auth, action.includes('categor')?'categories':'drafts') || auth.roles.some((r) => r === 'admin' || r === 'tech_admin'))
  ) throw new OperationalError('FORBIDDEN', 'Salvataggio riservato al collaudo amministratori.');
  if (action === 'catalog_categories') {
    return {
      ok: true,
      ...await catalogCategories(db),
      canAuthorDraft: flags.drafts && (ordinary ? catalogAllowed(auth,'drafts') : scoped('save_new_product') && auth.roles.some(r => ['admin','tech_admin','editor'].includes(r))),
      canManageCategories: (catalogAllowed(auth,'drafts') || auth.roles.some(r => ['admin', 'tech_admin'].includes(r))),
      canRecoverDraft: ordinary ? writesEnabled() && catalogAllowed(auth,'drafts') : writesEnabled() && scoped('recover_shopify_draft') && approval()?.action === 'create_shopify_draft' && (catalogAllowed(auth,'drafts') || auth.roles.some(r => ['admin', 'tech_admin'].includes(r))),
      ordinaryCatalog: ordinary,
      canaryRequestKey: canary && scope?.actorId === auth.userId ? scope.requestKey : null,
      canSaveDraft: ordinary ? flags.drafts && catalogAllowed(auth,'drafts') : flags.drafts && scoped('save_new_product') &&
        auth.roles.some((r) =>
          r === 'admin' || r === 'tech_admin' || (r === 'editor' && writeMode() === 'full')
        ),
      canSendDraft: ordinary ? flags.shopify && catalogAllowed(auth,'drafts') : flags.shopify && flags.approval && scoped('create_shopify_draft') &&
        approval()?.action === 'create_shopify_draft' &&
        (catalogAllowed(auth, action.includes('categor')?'categories':'drafts') || auth.roles.some((r) => r === 'admin' || r === 'tech_admin')),
      approvedOperationId: approval()?.action === 'create_shopify_draft'
        ? approval()?.target : null,
      canAssign: writesEnabled() && scoped('apply_categories') && Deno.env.get('PRODUCT_ADMIN_CATEGORIES_ENABLED') === 'true' &&
        approval()?.action === 'apply_categories' &&
        (catalogAllowed(auth, action.includes('categor')?'categories':'drafts') || auth.roles.some((r) => r === 'admin' || r === 'tech_admin')),
    };
  }
  if (action === 'preview_categories' || action === 'apply_categories') {
    demand(
      typeof p.productId === 'string' && UUID.test(p.productId) && Array.isArray(p.categoryIds) &&
        p.categoryIds.every((x) => typeof x === 'string'),
      'Prodotto o categorie non validi.',
    );
    const catalog = await catalogCategories(db);
    const product = catalog.products.find((x) => x.id === p.productId);
    demand(product, 'Prodotto non disponibile.');
    demand(!product.unmanagedApprovedCategoryIds.length,
      'Assegnazioni non canoniche presenti: riconciliazione tecnica prima di modificare Shopify.');
    const eligible = catalog.categories.filter((c) =>
      c.is_active && c.maps.length > 0 &&
      c.maps.every((m) => m.map_status === 'verified' && m.shopify_collection_gid)
    );
    const allowed = eligible.map((c) => c.id);
    const diff = categoryDiff(product.categoryIds as string[], p.categoryIds as string[], allowed);
    // Preview remains read-only; application is scoped to this exact DRAFT in canary.
    if (action === 'apply_categories' && canary) await requireCanaryProduct(db, auth, product, action);
    const mapping = await getExactShopifyProductMapping(db, product.sku);
    if (!mapping?.shopify_product_id) {
      demand(action === 'preview_categories', 'Mapping Shopify assente.');
      return {
        ok: true,
        diff,
        executable: false,
        reason: 'Anteprima interna: mapping Shopify assente, nessuna scrittura possibile.',
      };
    }
    const read = async () => {
      const result = await shopify<
        {
          product: {
            id: string;
            collections: {
              nodes: { id: string; handle: string; ruleSet: unknown }[];
              pageInfo: { hasNextPage: boolean };
            };
          } | null;
        }
      >(
        'query CategoryMemberships($id:ID!){product(id:$id){id collections(first:250){nodes{id handle ruleSet{appliedDisjunctively}} pageInfo{hasNextPage}}}}',
        { id: mapping.shopify_product_id },
      );
      demand(
        result.product && !result.product.collections.pageInfo.hasNextPage,
        'Membership Shopify non completamente leggibili.',
      );
      return result.product.collections.nodes;
    };
    let before: Awaited<ReturnType<typeof read>>;
    try {
      before = await read();
    } catch (error) {
      if (action === 'apply_categories') throw error;
      return {
        ok: true,
        diff,
        executable: false,
        reason:
          'Anteprima interna: Shopify non disponibile per verificare le associazioni effettive.',
      };
    }
    const approvedGids = eligible.flatMap((c) =>
      c.maps.map((m) => String(m.shopify_collection_gid))
    );
    const desiredGids = [
      ...new Set(
        eligible.filter((c) => (p.categoryIds as string[]).includes(c.id)).flatMap((c) =>
          c.maps.map((m) => String(m.shopify_collection_gid))
        ),
      ),
    ].sort();
    const beforeGids = before.map((c) => c.id).sort();
    const internalGids = eligible.filter((c) =>
      (product.categoryIds as string[]).includes(c.id)
    ).flatMap((c) => c.maps.map((m) => String(m.shopify_collection_gid)));
    if (!canonicalMembershipAligned(internalGids, beforeGids, approvedGids)) {
      if (action === 'apply_categories') {
        throw new OperationalError('NEEDS_RECONCILIATION',
          'Le collezioni Shopify e le categorie interne non coincidono: nessuna scrittura eseguita.');
      }
      return {
        ok: true,
        diff,
        executable: false,
        reason: 'Le collezioni Shopify e le categorie interne non coincidono: riconciliazione tecnica necessaria.',
      };
    }
    const add = desiredGids.filter((id) => !beforeGids.includes(id));
    const remove = beforeGids.filter((id) =>
      approvedGids.includes(id) && !desiredGids.includes(id)
    );
    const hash = await payloadHash({
      productId: p.productId,
      categoryIds: [...p.categoryIds].sort(),
      beforeGids,
      desiredGids,
    });
    let enabled = scoped('apply_categories') && (!canary || product.id === scope?.productId) && writesEnabled() && Deno.env.get('PRODUCT_ADMIN_CATEGORIES_ENABLED') === 'true' &&
      approvalMatches(approval(), 'apply_categories', hash) &&
      (catalogAllowed(auth, action.includes('categor')?'categories':'drafts') || auth.roles.some((r) => r === 'admin' || r === 'tech_admin'));
    if (action === 'preview_categories') {
      if (enabled && canary) {
        try { await requireCanaryProduct(db, auth, product, 'apply_categories'); }
        catch { enabled = false; }
      }
      return {
        ok: true,
        diff,
        shopifyDiff: { add: add.length, remove: remove.length },
        expectedHash: hash,
        executable: enabled,
        reason: enabled
          ? 'Conferma esplicitamente per applicare questa proposta verificata.'
          : 'Lettura Shopify verificata; scrittura non ancora abilitata.',
      };
    }
    if (!enabled || p.confirm !== true) {
      throw new OperationalError(
        'WRITES_DISABLED',
        'Assegnazione non abilitata o conferma mancante.',
      );
    }
    demand(
      typeof p.idempotencyKey === 'string' && UUID.test(p.idempotencyKey) &&
        p.expectedHash === hash,
      'La proposta è cambiata. Rileggere e verificare nuovamente.',
    );
    // Validate each exact collection ID/handle and reject automatic collections.
    for (const id of [...add, ...remove]) {
      const r = await shopify<
        { collection: { id: string; handle: string; ruleSet: unknown } | null }
      >(
        'query AssignmentCollection($id:ID!){collection(id:$id){id handle ruleSet{appliedDisjunctively}}}',
        { id },
      );
      demand(
        r.collection && r.collection.ruleSet === null &&
          eligible.some((c) =>
            c.maps.some((m) =>
              m.shopify_collection_gid === id && m.shopify_handle === r.collection?.handle
            )
          ),
        'Collezione automatica o mapping cambiato.',
      );
    }
    if (canary) await requireCanaryProduct(db, auth, product, action);
    demand(approvalMatches(approval(), 'apply_categories', hash), 'Approvazione categorie scaduta prima dell’applicazione.');
    const { data: operation, error: reserveError } = await db.from('admin_category_operations')
      .insert({
        actor: auth.userId,
        request_key: p.idempotencyKey,
        product_id: p.productId,
        payload_hash: hash,
        payload: { categoryIds: p.categoryIds, beforeGids, desiredGids },
      }).select('id').single();
    demand(!reserveError && operation, 'Operazione già avviata o da riconciliare: non reinviare.');
    try {
      // Re-read immediately before the first write; external Shopify edits cannot be locked by Supabase.
      demand(
        JSON.stringify((await read()).map((c) => c.id).sort()) === JSON.stringify(beforeGids),
        'Associazioni cambiate esternamente.',
      );
      for (const id of add) {
        const r = await shopify<{ collectionAddProducts: { userErrors: unknown[] } }>(
          'mutation AssignCollection($id:ID!,$products:[ID!]!){collectionAddProducts(id:$id,productIds:$products){userErrors{field message}}}',
          { id, products: [mapping.shopify_product_id] },
        );
        demand(!r.collectionAddProducts.userErrors.length, 'Assegnazione Shopify rifiutata.');
      }
      for (const id of remove) {
        const r = await shopify<{ collectionRemoveProducts: {
          job: { id: string; done: boolean } | null; userErrors: unknown[];
        } }>(
          'mutation UnassignCollection($id:ID!,$products:[ID!]!){collectionRemoveProducts(id:$id,productIds:$products){job{id done} userErrors{message}}}',
          { id, products: [mapping.shopify_product_id] },
        );
        demand(
          !r.collectionRemoveProducts.userErrors.length,
          'Rimozione associazione Shopify rifiutata.',
        );
        const job = r.collectionRemoveProducts.job;
        demand(job?.id, 'Rimozione Shopify priva di conferma: riconciliazione necessaria.');
        let done = job.done;
        for (let attempt = 0; !done && attempt < 5; attempt++) {
          await new Promise((resolve) => setTimeout(resolve, 500));
          const status = await shopify<{ job: { id: string; done: boolean } | null }>(
            'query RemovalJob($id:ID!){job(id:$id){id done}}', { id: job.id },
          );
          demand(status.job?.id === job.id, 'Job Shopify non verificabile.');
          done = status.job.done;
        }
        demand(done, 'Rimozione Shopify ancora in corso: riconciliazione necessaria.');
      }
      const after = (await read()).map((c) => c.id).sort();
      const expected = [...new Set([...beforeGids.filter((id) => !remove.includes(id)), ...add])]
        .sort();
      demand(
        JSON.stringify(after) === JSON.stringify(expected),
        'Stato Shopify non ancora verificato: riconciliazione necessaria.',
      );
      const { error: finishError } = await db.rpc('admin_finish_categories', {
        p_actor: auth.userId,
        p_id: operation.id,
        p_allowed: allowed,
      });
      demand(!finishError, 'Assegnazioni Shopify verificate, catalogo interno da riconciliare.');
      return {
        ok: true,
        state: 'VERIFIED',
        reason: 'Associazioni Shopify rilette e catalogo interno aggiornato.',
      };
    } catch {
      await db.from('admin_category_operations').update({ state: 'NEEDS_RECONCILIATION' }).eq(
        'id',
        operation.id,
      );
      throw new OperationalError(
        'NEEDS_RECONCILIATION',
        'Operazione registrata: serve riconciliazione tecnica, senza ripetere le scritture.',
      );
    }
  }
  if (action === 'save_new_product' && p.operationId !== undefined) {
    demand(ordinary && flags.drafts && p.confirm === true && typeof p.operationId === 'string' && UUID.test(p.operationId),
      'Conferma locale non disponibile.');
    const {data: op, error} = await db.from('admin_product_operations').select('id,payload,payload_hash,state')
      .eq('actor', auth.userId).eq('id', p.operationId).single();
    demand(!error && op?.state === 'LOCAL_DRAFT' && op.payload_hash === p.expectedHash, 'Versione della bozza cambiata.');
    const draft = validateDraft({...op.payload, botanicalConfirmedKeys: p.botanicalConfirmedKeys});
    requireDraftBotanicalReview(draft);
    for (const key of Object.keys(draft.botanical)) requireCatalog(auth, 'edit', key);
    validatedFields(draft, await getFieldDefinitions(db));
    // withCatalogApproval persists this receipt in the existing journal. The save payload is immutable.
    return {ok: true, botanicalReview: {operationId: op.id, payloadHash: op.payload_hash}};
  }
  if (action === 'preview_new_product' || action === 'save_new_product') {
    const draft = validateDraft(p.draft);
    requireDraftBotanicalReview(draft);
    if (action === 'save_new_product' && canary) {
      requireCanaryDraft(requireCanaryScope(scope, auth.userId, auth.roles, action), draft, p.idempotencyKey);
    }
    for (const key of Object.keys(draft.botanical).filter(isMarcoPdpField)) requireCatalog(auth, 'edit', key);
    if (ordinary) for (const key of editorialKeys(draft)) requireCatalog(auth, 'edit', key);
    if (auth.catalogApproval?.recoverSavedDraft) {
      const { data: op, error } = await db.from('admin_product_operations')
        .select('id,product_id,state,payload_hash').eq('actor', auth.userId).eq('request_key', p.idempotencyKey).maybeSingle();
      demand(!error && op && op.payload_hash === await payloadHash({...draft}),
        'Salvataggio ancora non attestato. Verifica la stessa richiesta senza ricreare la bozza.');
      return localReceipt(db, {operationId: op.id, productId: op.product_id, state: op.state, replayed: true},
        validatedFields(draft, await getFieldDefinitions(db)));
    }
    if (ordinary && draft.images.length) {
      const {data: media,error: mediaError}=await db.from('admin_catalog_media').select('cdn_url').eq('actor',auth.userId).eq('state','READY').in('cdn_url',draft.images.map(i=>i.url));
      demand(!mediaError && draft.images.every(i=>media?.some(m=>m.cdn_url===i.url)), 'Attendere il completamento delle immagini caricate dal tuo account.');
    }
    demand(!draft.tags.some(t=>/^og(?:qa)?shipping/i.test(t)), 'I tag logistici non sono modificabili da questo flusso.');
    if(ordinary && (draft.collectionIds?.length || draft.categoryIds.length)) { requireCatalog(auth,'categories'); demand(Deno.env.get('PRODUCT_ADMIN_CATEGORIES_ENABLED') === 'true', 'Categorie disabilitate: puoi salvare la bozza senza assegnazioni.'); }
    if(draft.collectionIds?.length){const eligible=await editorialCollections();demand(draft.collectionIds.every(id=>eligible.some(c=>c.id===id)),'Collezione editoriale non verificata.');}
    const defs = await getFieldDefinitions(db);
    if (draft.shortDescription) requireCatalog(auth, 'edit', 'short_description');
    for (const key of ['key_features','key_benefits','special_bullets']) {
      if (Object.hasOwn(draft.botanical,key)) requireCatalog(auth,'edit',key);
    }
    const fields = validatedFields(draft, defs);
    const catalog = await catalogCategories(db);
    demand(
      draft.categoryIds.every((id) => catalog.categories.some((c) => c.id === id && c.is_active && c.maps.length > 0 && c.maps.every(m => m.map_status === 'verified' && m.shopify_collection_gid))),
      'Categoria non disponibile.',
    );
    const skus = [draft.sku, ...draft.variants.map((v) => v.sku)].map((s) => s.toLowerCase());
    // Retry is reconciled by the atomic RPC, before its SKU unique constraints.
    if (action === 'preview_new_product') {
      const { data, error } = await db.from('products').select('sku').in('sku_norm', [
        ...new Set(skus),
      ]);
      if (error) throw new OperationalError('CATALOG_UNAVAILABLE', 'Verifica SKU non disponibile.');
      if (data?.length) throw new OperationalError('SKU_CONFLICT', 'Codice già utilizzato nel catalogo o in una bozza. Genera un nuovo codice nelle opzioni avanzate.');
      await verifyShopifySkus(draft, shopify);
      return {
        ok: true,
        draft,
        canSave: flags.drafts && (ordinary ? catalogAllowed(auth, 'drafts') : scoped('save_new_product') && (!canary || draft.sku === scope?.sku)),
        shopifySkuVerified: true,
        warnings: [
          'Codici verificati nel catalogo interno e su Shopify.',
          ...(!draft.images.length ? ['Per pubblicare servirà una foto pronta con testo alternativo.'] : []),
          ...(!draft.categoryIds.length && !draft.collectionIds?.length ? ['Assegna una categoria editoriale prima della pubblicazione.'] : []),
          ...(draft.variants.some(v => Number(v.price) <= 0) ? ['Verifica i prezzi prima della pubblicazione.'] : []),
          'Inventario e pubblicazione non vengono modificati.',
        ],
      };
    }
    demand(
      typeof p.idempotencyKey === 'string' && UUID.test(p.idempotencyKey) && p.confirm === true,
      'Conferma o identificativo richiesta mancante.',
    );
    if (canary) requireCanaryDraft(requireCanaryScope(canaryScope(), auth.userId, auth.roles, action), draft, p.idempotencyKey);
    // A completed request must remain replayable even after its product reaches Shopify.
    const previous = await db.from('admin_product_operations').select('id')
      .eq('actor', auth.userId).eq('request_key', p.idempotencyKey).maybeSingle();
    if (previous.error) throw new OperationalError('CATALOG_UNAVAILABLE', 'Impossibile verificare lo stato della bozza.');
    if (!previous.data) await verifyShopifySkus(draft, shopify);
    const { data, error } = await db.rpc('admin_save_new_draft', {
      p_actor: auth.userId,
      p_key: p.idempotencyKey,
      p_hash: await payloadHash({ ...draft }),
      p_payload: draft,
      p_fields: fields,
    });
    if (error) {
      throw new OperationalError(
        error.code === '23505' ? 'SKU_CONFLICT' : 'SAVE_FAILED',
        'Bozza non salvata: verificare SKU e riprovare con la stessa richiesta.',
      );
    }
    return localReceipt(db, data, fields);
  }
  if (action === 'get_product_operations') {
    demand(typeof p.productId === 'string' && UUID.test(p.productId), 'Prodotto non valido.');
    const canManageDraft = catalogAllowed(auth, 'drafts') || auth.roles.some(r => ['admin', 'tech_admin'].includes(r));
    const columns = 'id,product_id,state,created_at,updated_at,admin_operation_events(state,created_at)';
    const { data, error } = await db.from('admin_product_operations')
      .select(canManageDraft ? columns + ',payload,actor,payload_hash' : columns)
      .eq('product_id', p.productId).order('created_at', { ascending: false });
    if (error) throw new OperationalError('CATALOG_UNAVAILABLE', 'Storico operazioni non disponibile.');
    const operations = await Promise.all((data ?? []).map(async row => {
      const { id, state, product_id, created_at, updated_at, admin_operation_events, payload, actor } = row as unknown as {
        id: string; state: string; product_id: string; created_at: string; updated_at: string;
        admin_operation_events: { state: string; created_at: string }[]; payload?: unknown; actor?: string;
      };
      let botanicalReview;
      if (ordinary && actor === auth.userId && state === 'LOCAL_DRAFT' && payload && typeof payload === 'object') {
        const raw = payload as Partial<ProductDraft>;
        const entries = Object.entries(raw.botanical ?? {});
        if (entries.some(([key]) => !raw.botanicalConfirmedKeys?.includes(key))) {
          const hash = (row as unknown as {payload_hash:string}).payload_hash;
          const completed = await hasBotanicalReceipt(db, auth.userId, id, hash);
          botanicalReview = { hash, entries, completed,
            canConfirm: flags.drafts && catalogAllowed(auth,'drafts') && entries.every(([key]) => catalogAllowed(auth,'edit',key)) };
        }
      }
      return { id, state, botanicalReview, product_id, created_at, updated_at, admin_operation_events, canOperate: !ordinary || actor === auth.userId,
        ...(canManageDraft ? { summary: await readDraftSummary(db, payload, shopify) } : {}) };
    }));
    return {
      ok: true,
      operations,
      canSendDraft: ordinary ? flags.shopify && catalogAllowed(auth,'drafts') : flags.shopify && scoped('create_shopify_draft') && (!canary || p.productId === scope?.productId) && operations.some((op) =>
        approvalMatches(approval(), 'create_shopify_draft', op.id)
      ) &&
        (catalogAllowed(auth, action.includes('categor')?'categories':'drafts') || auth.roles.some((r) => r === 'admin' || r === 'tech_admin')),
      approvedOperationId: approval()?.action === 'create_shopify_draft'
        ? approval()?.target : null,
      canManageDraft,
      ordinaryCatalog: ordinary,
      canRecover: ordinary ? writesEnabled() && catalogAllowed(auth,'drafts') : approval()?.action === 'create_shopify_draft' && writesEnabled() && scoped('recover_shopify_draft') && (!canary || p.productId === scope?.productId) &&
        (catalogAllowed(auth, action.includes('categor')?'categories':'drafts') || auth.roles.some((r) => r === 'admin' || r === 'tech_admin')),
    };
  }
  demand(typeof p.operationId === 'string' && UUID.test(p.operationId), 'Operazione non valida.');
  const { data: op, error } = await db.from('admin_product_operations').select('*').eq(
    'id',
    p.operationId,
  ).single();
  if (error || !op) throw new OperationalError('NOT_FOUND', 'Operazione non disponibile.');
  if (ordinary && op.actor !== auth.userId) throw new OperationalError('FORBIDDEN', 'Questa operazione appartiene a un altro operatore.');
  const draft = validateDraft(op.payload);
  if (action === 'create_shopify_draft') {
    for (const key of Object.keys(draft.botanical).filter(isMarcoPdpField)) requireCatalog(auth, 'sync', key);
  }
  if (draft.shortDescription && action === 'create_shopify_draft') requireCatalog(auth, 'sync', 'short_description');
  if (canary) {
    requireCanaryDraft(requireCanaryScope(scope, auth.userId, auth.roles, action), draft, op.request_key);
    if ((scope?.productId && scope.productId !== op.product_id) || op.actor !== auth.userId) {
      throw new OperationalError('FORBIDDEN', 'Operazione diversa dalla bozza approvata.');
    }
  }
  if (!approvalMatches(approval(), 'create_shopify_draft', op.id)) {
    throw new OperationalError('FORBIDDEN', 'Approvazione operativa assente o scaduta per questa bozza.');
  }
  if (op.state === 'VERIFIED_DRAFT') {
    return { ok: true, result: { state: op.state, productId: op.product_id } };
  }
  // Preflight every requested field before claim/create; completed historical records remain untouched.
  if (action === 'create_shopify_draft') {
    if (ordinary) for (const key of editorialKeys(draft)) requireCatalog(auth, 'sync', key);
    if (requestedDraftFields(draft).length) demand(shopifySyncEnabled(), 'Invio dei metafield Shopify disabilitato.');
    const keys = Object.keys(draft.botanical);
    if (ordinary && keys.some(key => !draft.botanicalConfirmedKeys?.includes(key)) &&
        await hasBotanicalReceipt(db, auth.userId, op.id, op.payload_hash)) draft.botanicalConfirmedKeys = keys;
  }
  const registry = requestedDraftFields(draft).length ? await getFieldDefinitions(db) : [];
  const comparison = action === 'recover_shopify_draft' ? comparisonDraftPlan(draft, registry) : undefined;
  const metafieldPlan = comparison?.fields ?? await planDraftMetafields(draft, registry, shopify);
  let product: ShopifyDraft;
  let collections = [...(draft.collectionIds ?? [])];
  if (draft.categoryIds.length) {
    const catalog = await catalogCategories(db);
    const selected = catalog.categories.filter(c => draft.categoryIds.includes(String(c.id)));
    demand(selected.length === draft.categoryIds.length && selected.every(c =>
      c.is_active && c.maps.length && c.maps.every(m => m.map_status === 'verified' && m.shopify_collection_gid)
    ), 'Mapping categorie non verificato.');
    collections = [...new Set([...collections, ...selected.flatMap(c => c.maps.map(m => String(m.shopify_collection_gid)))])];
  }
  if (action === 'recover_shopify_draft') {
    demand(
      ['IN_FLIGHT', 'NEEDS_RECONCILIATION'].includes(op.state),
      'Nessun invio da riconciliare.',
    );
    // READ ONLY Shopify. Absence never authorizes another create.
    const found = await shopify<{ products: { nodes: ShopifyDraft[] } }>(
      `query RecoverDraft($query:String!){products(first:2,query:$query){nodes{${PRODUCT_FIELDS}}}}`,
      { query: `handle:og-draft-${op.id}` },
    ).catch(() => null);
    if (found?.products?.nodes?.length !== 1) throw new OperationalError('NEEDS_RECONCILIATION',
      'Bozza non individuata univocamente: attendere o verificare manualmente, senza reinviare.',
      {nativeVerification: verifyNativeDraftFields(draft), metafieldVerification: [...unreadDraftMetafields(metafieldPlan), ...(comparison?.blocked ?? [])]});
    product = found.products.nodes[0];
  } else {
    demand(
      action === 'create_shopify_draft' && op.state === 'LOCAL_DRAFT',
      'Invio già iniziato: usare Recupera stato, senza creare un altro prodotto.',
    );
    if (canary && scope?.shopifyProductId !== null) {
      throw new OperationalError('FORBIDDEN', 'Un Product GID già approvato non autorizza una nuova creazione.');
    }
    demand(approvalMatches(approval(), 'create_shopify_draft', op.id),
      'Approvazione operativa non valida per questa specifica bozza.');
    // The saved request is immutable; refuse later editorial edits rather than silently overwriting them.
    const { data: values, error: valuesError } = await db.from('product_current_values').select(
      'updated_at',
    ).eq('product_id', op.product_id).gt('updated_at', op.created_at);
    demand(
      !valuesError && !values?.length,
      'Contenuti modificati dopo il salvataggio: revisione tecnica necessaria prima dell’invio.',
    );
    const shop = await shopify<{ shop: { currencyCode: string } }>(
      'query DraftCurrency{shop{currencyCode}}',
    );
    demand(shop.shop.currencyCode === draft.currency, 'Valuta diversa dalla valuta base Shopify.');
    await verifyShopifySkus(draft, shopify);
    if(draft.categoryIds.length || draft.collectionIds?.length) demand(Deno.env.get('PRODUCT_ADMIN_CATEGORIES_ENABLED') === 'true', 'Assegnazioni categorie disabilitate.');
    // Verify manual collections before allowing a mutation.
    for (const id of collections) {
      const read = await shopify<{ collection: { id: string; ruleSet: unknown } | null }>(
        'query DraftCollection($id:ID!){collection(id:$id){id ruleSet{appliedDisjunctively}}}',
        { id },
      );
      demand(
        read.collection && read.collection.ruleSet === null,
        'Collezione mancante o automatica: assegnazione manuale non consentita.',
      );
    }
    const attachedFiles: {id:string}[]=[];
    if(draft.images.length){
      const {data: ready,error: mediaError}=await db.from('admin_catalog_media').select('cdn_url,shopify_file_gid,alt').eq('actor',auth.userId).eq('state','READY').in('cdn_url',draft.images.map(i=>i.url));
      demand(!mediaError&&draft.images.every(i=>ready?.some(m=>m.cdn_url===i.url&&/^gid:\/\/shopify\/MediaImage\/\d+$/.test(m.shopify_file_gid))), 'Le immagini della bozza devono essere disponibili nella tua libreria.');
      demand(draft.images.every(i => ready?.some(m => m.cdn_url === i.url && m.alt === i.alt)),
        'Per riutilizzare una foto su Shopify il testo alternativo deve corrispondere a quello della libreria.');
      draft.images.forEach(i=>attachedFiles.push({id:ready!.find(m=>m.cdn_url===i.url)!.shopify_file_gid}));
    }
    if (canary) requireCanaryDraft(requireCanaryScope(canaryScope(), auth.userId, auth.roles, action), draft, op.request_key);
    demand(approvalMatches(approval(), 'create_shopify_draft', op.id), 'Approvazione scaduta prima dell’invio.');
    await checkDraftVersion(db, op, ['LOCAL_DRAFT']);
    const { data: claimed, error: claimError } = await db.rpc('admin_claim_draft', {
      p_actor: auth.userId,
      p_id: op.id,
    });
    demand(!claimError && claimed === true, 'Invio già iniziato: recuperare lo stato.');
    const input = {
      title: draft.title,
      status: 'DRAFT',
      handle: `og-draft-${op.id}`,
      descriptionHtml: draftDescriptionHtml(draft.description),
      // An empty optional vendor leaves Shopify's own default untouched.
      ...(draft.vendor ? { vendor: draft.vendor } : {}),
      ...(draft.productType ? { productType: draft.productType } : {}),
      tags: draft.tags,
      seo: { title: draft.seoTitle, description: draft.seoDescription },
      collections,
      productOptions: [{
        name: 'Formato',
        position: 1,
        values: draft.variants.map((v) => ({ name: v.option })),
      }],
      variants: draft.variants.map((v) => ({
        sku: v.sku,
        inventoryPolicy: 'DENY',
        inventoryItem: {tracked:true,requiresShipping:true},
        price: v.price,
        compareAtPrice: v.compareAtPrice,
        optionValues: [{ optionName: 'Formato', name: v.option }],
      })),
      files: attachedFiles,
      metafields: [{
        namespace: 'online_garden',
        key: 'creation_id',
        type: 'single_line_text_field',
        value: op.id,
      }, ...metafieldPlan.map(({ namespace, key, type, value }) => ({ namespace, key, type, value }))],
    };
    try {
      const created = await shopify<
        { productSet: { product: ShopifyDraft | null; userErrors: { message: string; field?: string[] }[] } }
      >(
        `mutation AdminCreateDraft($input:ProductSetInput!){productSet(input:$input,synchronous:true){product{${PRODUCT_FIELDS}} userErrors{field message}}}`,
        { input },
      );
      if (created.productSet.userErrors.length) {
        // Position zero is the creation marker. Shopify can also reject the input as a whole.
        const rejected = created.productSet.userErrors.map(error => error.field ?? [])
          .filter(path => path[0] === 'input' && path[1] === 'metafields' && /^\d+$/.test(path[2]))
          .map(path => Number(path[2]) - 1);
        const rows = unreadDraftMetafields(metafieldPlan).map((row, index) => ({
          ...row, state: rejected.includes(index) ? 'REJECTED' : row.state,
        }));
        throw new OperationalError('NEEDS_RECONCILIATION', 'Shopify ha rifiutato la creazione. Verifica lo stato della stessa operazione.', {nativeVerification: verifyNativeDraftFields(draft), metafieldVerification: rows});
      }
      demand(
        created.productSet.product,
        'Shopify non ha confermato la bozza: recuperare lo stato.',
      );
      const read = await shopify<{ product: ShopifyDraft | null }>(
        `query VerifyDraft($id:ID!){product(id:$id){${PRODUCT_FIELDS}}}`,
        { id: created.productSet.product.id },
      );
      demand(read.product && read.product.id === created.productSet.product.id, 'Identità della rilettura Shopify non verificata.');
      product = read.product;
    } catch (cause) {
      await db.from('admin_product_operations').update({ state: 'NEEDS_RECONCILIATION' }).eq(
        'id',
        op.id,
      ).eq('state', 'IN_FLIGHT').eq('payload_hash', op.payload_hash);
      if (cause instanceof OperationalError && cause.details) throw cause;
      throw new OperationalError('NEEDS_RECONCILIATION',
        'Esito Shopify incerto. Usare Recupera stato; non creare una nuova richiesta.',
        {nativeVerification: verifyNativeDraftFields(draft), metafieldVerification: unreadDraftMetafields(metafieldPlan)});
    }
  }
  if (canary && scope?.shopifyProductId && product.id !== scope.shopifyProductId) {
    throw new OperationalError('FORBIDDEN', 'Product GID diverso da quello approvato per il canary.');
  }
  let nativeVerification = verifyNativeDraftFields(draft);
  let links: ReturnType<typeof verifiedLinks>;
  let metafieldVerification: Awaited<ReturnType<typeof verifyDraftMetafields>> | undefined;
  try {
    demand(hasDraftIdentity(product, op.id), 'Identità Shopify da riconciliare.');
    nativeVerification = verifyNativeDraftFields(draft, product);
    metafieldVerification = await verifyDraftMetafields(product.id, metafieldPlan, shopify, Boolean(comparison), comparison?.blocked);
    demand(nativeVerification.every(field=>field.state === 'VERIFIED'), 'Valori nativi Shopify diversi o incompleti.');
    links = verifiedLinks(draft, op.id, product, collections);
  } catch (error) {
    // IN_FLIGHT is a one-way claim. A completed operation must never be reopened.
    await db.from('admin_product_operations').update({ state: 'NEEDS_RECONCILIATION' })
      .eq('id', op.id).eq('state', 'IN_FLIGHT').eq('payload_hash', op.payload_hash);
    throw new OperationalError('NEEDS_RECONCILIATION',
      error instanceof OperationalError ? error.message : 'Campi Shopify non verificati: riconciliare senza ricreare.',
      {nativeVerification, metafieldVerification: metafieldVerification ?? [...unreadDraftMetafields(metafieldPlan), ...(comparison?.blocked ?? [])], ...(error instanceof OperationalError ? error.details : {})});
  }
  await checkDraftVersion(db, op, ['IN_FLIGHT', 'NEEDS_RECONCILIATION', 'VERIFIED_DRAFT']);
  const { data: result, error: completeError } = await db.rpc('admin_complete_draft', {
    p_actor: auth.userId,
    p_id: op.id,
    p_gid: product.id,
    p_links: links,
  });
  if (completeError) {
    throw new OperationalError(
      'NEEDS_RECONCILIATION',
      'Bozza Shopify individuata; mapping interno da recuperare con la stessa operazione.',
      {nativeVerification, metafieldVerification},
    );
  }
  return { ok: true, result, nativeVerification, metafieldVerification };
}

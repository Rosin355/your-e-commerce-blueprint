import { notifyOperation } from './operationFeedback';
import type { EditorialSection, Heading } from '../../../supabase/functions/_shared/admin-ai-sections';
import type { FactOutcome } from '../../../supabase/functions/_shared/admin-ai-evidence';
import type { DescriptionIssue, GenerationAudit } from '../../../supabase/functions/_shared/admin-ai-description';
import type { EditorialKey, EditorialProposal } from '../../../supabase/functions/_shared/admin-draft-editorial';
// F6 — Unico canale dati dell'Admin: la Edge Function product-admin-api.
// Il browser non interroga mai direttamente le tabelle del catalogo.
import { supabase } from '@/integrations/supabase/client';
import { AdminApiError } from './AdminApiError';
import { ADMIN_READ_ONLY_RELEASE, readOnlyRequest, READ_ONLY_RELEASE_NOTICE } from './readOnlyRelease';
import { MARCO_EDITOR_ENABLED } from './flags';
export { AdminApiError } from './AdminApiError';

export type EntityType = 'simple' | 'variable' | 'variation';

export interface AdminContext {
  roles: string[];
  ordinaryCatalog?: boolean;
  lifecycleActions?: string[];
  supportsDistinctDescriptions?: boolean;
  supportsSheetEvidence?: boolean;
  supportsMarcoPdpFields?: boolean;
  supportsDraftSpecialBullets?: boolean;
  supportsManualDraftCuriosity?: boolean;
  supportsCatalogSourceAndProductType?: boolean;
  canUseAi?: boolean;
  canUploadImages?: boolean;
  canManagePrices?: boolean;
  canManageGallery?: boolean;
  canRenameFormats?: boolean;
  canPublish?: boolean;
  writesEnabled: boolean;
  writeMode?: 'canary' | 'full';
  canWrite: boolean;
  canSync: boolean;
  shopifySyncEnabled: boolean;
  allowedActions?: string[];
  editableFieldKeys?: string[];
  canaryManualOnly?: boolean;
  backendVersion?: string;
  canaryConfigured?: boolean;
  operationalCapabilities?: { drafts: boolean; draftShopify: boolean; categories: boolean; approvalConfigured: boolean };
  readOnlyReason: string;
}

/** F7 — comandi ammessi in fase di collaudo. */
export type FieldCommandAction = 'update_field' | 'confirm_legacy_value' | 'reject_legacy_value';

export interface DashboardStats {
  products: { total: number; simple: number; variable: number; variation: number };
  values: { toReview: number; publishBlocked: number };
  quality: { toClassify: number; incomplete: number; errors: number };
  lastBaseline: {
    label: string;
    status: string;
    rows: number;
    createdAt: string;
    appliedAt: string | null;
  } | null;
}

export interface ProductSummary {
  variants?: { productId: string; sku: string; format: string | null; price: number | string | null }[];
  productId: string;
  sku: string;
  title: string | null;
  entityType: EntityType;
  parentProductId: string | null;
  parentSku: string | null;
  mainImage: string | null;
  categoryEffective: string | null;
  reviewPendingCount: number;
  blockedCount: number;
  contentStatus: string;
  shopifyStatus: string;
  publicationState?: 'local_draft' | 'shopify_draft' | 'published' | 'unlisted' | 'off_channel' | 'archived' | null;
  updatedAt: string;
}

export interface AdminField {
  key: string;
  label: string;
  group: string;
  editorType: string;
  dataType: string;
  value: unknown;
  baselineValue: unknown;
  sourceState: 'linked_snapshot' | 'unlinked_baseline' | 'original_absent';
  sourceSnapshotId: string | null;
  origin: string | null;
  reviewStatus: string | null;
  publishBlocked: boolean;
  protectedOnReimport: boolean;
  aiAllowed: boolean;
  manualOnly: boolean;
  required: boolean;
  appliesTo: 'product' | 'variant' | 'both';
  validationRules: Record<string, unknown>;
  publishable: boolean;
  shopifySyncSupported: boolean;
  shopifyDestination?: string | null;
  shopifySyncAllowed?: boolean;
  shopifySyncBlockReason?: string;
  syncState: 'INTERNAL_ONLY' | 'PENDING_SYNC' | 'SYNCED' | 'SYNC_ERROR';
  syncErrorCode: string | null;
  syncErrorMessage: string | null;
  shopifyVerifiedAt: string | null;
  shopifyLiveValue: unknown;
  shopifyBaselineHash?: string;
  storefrontPlacement: string;
  formatHint: string;
  editable: boolean;
  locked: boolean;
  version: number | null;
  expectedUpdateVersion?: number | null;
  helpText: string | null;
  capabilities: FieldCapabilities;
}

export type FieldCapabilityReason =
  | 'allowed'
  | 'writes_disabled'
  | 'role_forbidden'
  | 'not_applicable'
  | 'definition_readonly'
  | 'canary_field_not_allowed'
  | 'current_value_missing'
  | 'current_value_locked'
  | 'legacy_review_not_required'
  | 'phase_2c'
  | 'ai_not_allowed'
  | 'manual_only'
  | 'structural_field'
  | 'unsupported_ai_strategy'
  | 'empty_or_unsupported_value';

export interface FieldCapabilities {
  definitionEditable: boolean;
  manualOnly: boolean;
  isLocked: boolean;
  protectedOnReimport: boolean;
  aiAllowed: boolean;
  appliesTo: 'product' | 'variant' | 'both';
  applicable: boolean;
  currentValueExists: boolean;
  canUpdate: boolean;
  canConfirmLegacy: boolean;
  canRejectLegacy: boolean;
  canSuggestAi: boolean;
  updateBlockReason: FieldCapabilityReason;
  confirmLegacyBlockReason: FieldCapabilityReason;
  rejectLegacyBlockReason: FieldCapabilityReason;
  aiBlockReason: FieldCapabilityReason;
}

export interface AdminSection {
  key: string;
  label: string;
  fields: AdminField[];
}

export interface ProductDetail {
  product: {
    productId: string;
    sku: string;
    entityType: EntityType;
    parentProductId: string | null;
    parentSku: string | null;
    isActive: boolean;
    updatedAt: string;
  };
  sections: AdminSection[];
  shopifyLive: {
    available: boolean;
    mapped: boolean;
    productId: string | null;
    handle?: string | null;
    siteVisible?: boolean | null;
    siteAvailability?: boolean | null;
    publicationStatus?: string | null;
    syncStatus?: string | null;
    price?: string | number | null;
    compareAtPrice?: string | number | null;
    identityVerified?: boolean;
    mappingSource?: string;
    error?: string | null;
  };
  history: HistoryEntry[];
}

export interface HistoryEntry {
  id: string;
  field_key: string;
  change_type: string;
  actor_label: string | null;
  created_at: string;
}

export interface AdminAiSuggestion {
  id: string;
  productId: string;
  fieldKey: string;
  suggestedValue: unknown;
  baseVersion: number;
  promptVersion: string;
  model: string | null;
  status: 'pending' | 'accepted' | 'rejected' | 'stale';
  createdAt: string;
}

const MESSAGES: Record<string, string> = {
  UNAUTHENTICATED: 'Sessione scaduta. Effettua di nuovo l’accesso.',
  FORBIDDEN: 'Il tuo account non ha accesso a questa sezione.',
  NOT_FOUND: 'Elemento non trovato.',
  WRITES_DISABLED: 'Le modifiche non sono ancora abilitate.',
  VERSION_CONFLICT:
    'Questo campo è stato modificato altrove nel frattempo. Ricarica la pagina e riprova.',
  IDEMPOTENCY_CONFLICT: 'Richiesta duplicata con contenuto diverso. Ricarica la pagina e riprova.',
  FIELD_NOT_EDITABLE: 'Questo campo non è modificabile.',
  REVIEW_STATE_INVALID: 'Il valore non è più in attesa di verifica.',
  AI_NOT_ALLOWED: 'Questo campo non è abilitato a una proposta AI sicura.',
  SUGGESTION_STALE: 'Il prodotto è stato modificato dopo la creazione della proposta.',
  SUGGESTION_RESOLVED: 'La proposta AI è già stata risolta.',
  RATE_LIMITED: 'Sono state richieste troppe proposte in poco tempo. Attendi e riprova.',
  AI_NOT_CONFIGURED: 'Il servizio AI non è configurato.',
  AI_TIMEOUT: 'Il servizio AI non ha risposto in tempo.',
  AI_PROVIDER_ERROR: 'Il servizio AI non è disponibile. Riprova più tardi.',
  INVALID_CONFIRMED_FACTS: 'Controlla le informazioni inserite. Usa da 1 a 12 righe confermate di 12–500 caratteri, senza link, email o HTML.',
  INVALID_MODEL_PROPOSAL: 'Il modello ha restituito una proposta inutilizzabile. Le informazioni inserite sono conservate. Puoi riprovare.',
  INVALID_FIELD_VALUE: 'Il testo non rispetta il formato o i limiti del campo. Rivedi le righe confermate e riprova.',
  AI_CONNECTION_ERROR: 'Connessione al servizio AI interrotta. Controlla la rete e riprova.',
  MALFORMED_AI_OUTPUT: 'La proposta ricevuta non è in un formato sicuro.',
  INTERNAL_ERROR: 'Si è verificato un problema. Riprova tra qualche istante.',
  BLOCK_SYNC: 'Questo campo non può essere sincronizzato: verifica la mappatura e lo stato di approvazione.',
  STATE_DRIFT: 'Il valore Shopify è cambiato esternamente. Ricarica e confronta prima di riprovare.',
  SYNC_VERIFY_FAILED: 'Shopify non ha confermato il valore inviato. Il campo è stato marcato come errore.',
  SHOPIFY_WRITE_FAILED: 'Shopify ha rifiutato o non ha completato la sincronizzazione.',
};

async function invokeWithAdminSession<T>(
  functionName: 'product-admin-api' | 'product-admin-ai',
  body: Record<string, unknown>,
  signal?: AbortSignal,
): Promise<T> {
  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;
  if (!token) throw new AdminApiError('UNAUTHENTICATED', MESSAGES.UNAUTHENTICATED);

  const { data, error } = await supabase.functions.invoke(functionName, {
    body,
    signal,
    headers: { Authorization: `Bearer ${token}` },
  });

  if (signal?.aborted) throw new DOMException('Richiesta annullata', 'AbortError');
  if (error) {
    if (functionName === 'product-admin-ai' && error.name === 'FunctionsFetchError') {
      throw new AdminApiError('AI_CONNECTION_ERROR', MESSAGES.AI_CONNECTION_ERROR);
    }
    const ctx = (error as { context?: Response }).context;
    if (ctx && typeof ctx.json === 'function') {
      try {
        const payload = await ctx.json();
        const code = payload?.error?.code ?? (functionName === 'product-admin-ai' && ctx.status === 401 ? 'UNAUTHENTICATED' : 'INTERNAL_ERROR');
        throw new AdminApiError(
          code,
          functionName === 'product-admin-ai' && ['INVALID_MODEL_PROPOSAL','INVALID_FIELD_VALUE','AI_PROVIDER_ERROR'].includes(code) ? payload?.error?.message ?? MESSAGES[code] : MESSAGES[code] ?? payload?.error?.message ?? MESSAGES.INTERNAL_ERROR,
          payload?.error?.details,
        );
      } catch (parsed) {
        if (parsed instanceof AdminApiError) throw parsed;
      }
    }
    throw new AdminApiError('INTERNAL_ERROR', MESSAGES.INTERNAL_ERROR);
  }
  if (data && (data as { ok?: boolean }).ok === false) {
    const code = (data as { error?: { code?: string } }).error?.code ?? 'INTERNAL_ERROR';
    const details = (data as { error?: { details?: Record<string, unknown> } }).error?.details;
    throw new AdminApiError(code, MESSAGES[code] ?? MESSAGES.INTERNAL_ERROR, details);
  }
  return data as T;
}

export async function callAdminApi<T = unknown>(
  body: Record<string, unknown>,
  signal?: AbortSignal,
  feedback: {inline?:boolean} = {},
): Promise<T> {
  if (body.action === 'upload_catalog_image') return invokeAdminApi<T>(body,signal);
  return notifyOperation(body,() => invokeAdminApi<T>(body,signal), feedback);
}

function invokeAdminApi<T>(body: Record<string,unknown>, signal?: AbortSignal) {
  const payload = ADMIN_READ_ONLY_RELEASE ? readOnlyRequest(body) : body;
  return invokeWithAdminSession<T>('product-admin-api',payload,signal);
}

/** An uncertain retry reuses the same server request, rather than issuing a new write. */
const catalogRequests = new Map<string, string>();
export async function callCatalogCommand<T = unknown>(
  body: Record<string, unknown>,
  options: {reviewed?:boolean; sourceDraftId?:string; inline?:boolean; verifyReadback?:()=>Promise<void>} = {},
): Promise<T> {
  // Keep the operation pending until the workspace has checked the remote value.
  return notifyOperation(body, async () => {
    const result = await executeCatalogCommand<T>(body, options);
    await options.verifyReadback?.();
    return result;
  }, {inline: options.inline});
}

async function executeCatalogCommand<T>(body: Record<string,unknown>, options: {reviewed?:boolean; sourceDraftId?:string}) {
  const { idempotencyKey: supplied, ...identity } = body;
  const fingerprint = JSON.stringify(options.sourceDraftId ? [options.sourceDraftId, identity] : identity);
  let key = catalogRequests.get(fingerprint);
  if (!key) {
    key = typeof supplied === 'string' ? supplied : crypto.randomUUID();
    const oldest = catalogRequests.keys().next().value;
    if (catalogRequests.size >= 100 && oldest !== undefined) catalogRequests.delete(oldest);
    catalogRequests.set(fingerprint, key);
  }
  const command = { ...body, idempotencyKey: key };
  const context = await callAdminApi<AdminContext>({ action: 'get_admin_context' });
  if (options.reviewed && !context.ordinaryCatalog) throw new AdminApiError('FORBIDDEN','La sessione editoriale è cambiata. Riapri il riepilogo.');
  if (!context.ordinaryCatalog) return invokeAdminApi<T>({ ...command, confirm: true });
  if (!options.reviewed && !window.confirm('Confermi questa operazione sui dati visualizzati? Il server registrerà la conferma e controllerà che i dati non siano cambiati.')) {
    throw new AdminApiError('CANCELLED', 'Operazione annullata. Nessun dato modificato.');
  }
  try {
    const approval = await callAdminApi<{ approvalId: string }>({ action: 'prepare_catalog_approval', command, confirm: true });
    return await invokeAdminApi<T>({ ...command, approvalId: approval.approvalId, confirm: true });
  } catch (error) {
    // Recovery never creates remotely and may need a fresh confirmation after expiry.
    if (body.action === 'recover_shopify_draft' || (body.action === 'save_new_product' && body.operationId)) catalogRequests.delete(fingerprint);
    throw error;
  }
}

export async function callAdminAiApi<T = unknown>(body: Record<string, unknown>, feedback: {inline?:boolean} = {}): Promise<T> {
  if (ADMIN_READ_ONLY_RELEASE) throw new AdminApiError('WRITES_DISABLED', READ_ONLY_RELEASE_NOTICE);
  if (MARCO_EDITOR_ENABLED && body.action === 'suggest_confirmed_field') {
    const url = new URL(window.location.href);
    const workspaceId = url.pathname.match(/^\/admin\/products\/([0-9a-f-]{36})$/i)?.[1] ?? url.searchParams.get('bozza');
    if (workspaceId) body = {...body,workspaceId};
  }
  const invoke = () => invokeWithAdminSession<T>('product-admin-ai',body);
  if (body.action === 'marco_generate' || body.action === 'suggest_confirmed_field') return invoke();
  return notifyOperation(body,invoke,feedback);
}

export async function getAiSuggestions(productId: string) {
  return callAdminAiApi<{ ok: true; suggestions: AdminAiSuggestion[] }>({
    action: 'get_ai_suggestions',
    productId,
  });
}

export async function generateAiSuggestion(input: { productId: string; fieldKey: string; baseVersion: number }) {
  return callAdminAiApi<{ ok: true; suggestion: AdminAiSuggestion; replayed: boolean }>({
    action: 'generate_ai_suggestion',
    ...input,
  });
}

export async function rejectAiSuggestion(suggestionId: string) {
  return callAdminAiApi<{ ok: true; suggestion: AdminAiSuggestion }>({
    action: 'reject_ai_suggestion',
    suggestionId,
  });
}

export async function acceptAiSuggestion(input: {
  suggestionId: string;
  value: unknown;
  expectedVersion: number;
  idempotencyKey: string;
}) {
  return callAdminAiApi<{
    ok: true;
    result: Record<string, unknown>;
    suggestion: AdminAiSuggestion;
  }>({ action: 'accept_ai_suggestion', ...input });
}

/** F7 — invio di un singolo comando campo; la chiave rende l'invio ripetibile senza duplicati. */
export async function sendFieldCommand(input: {
  action: FieldCommandAction;
  productId: string;
  fieldKey: string;
  value?: unknown;
  expectedVersion: number;
  expectedShopifyHash?: string;
}): Promise<{ ok: boolean; code?: string; result?: Record<string, unknown> }> {
  return callCatalogCommand({
    action: input.action,
    productId: input.productId,
    fieldKey: input.fieldKey,
    value: input.value ?? null,
    expectedShopifyHash: input.expectedShopifyHash,
    expectedVersion: input.expectedVersion,
    idempotencyKey: crypto.randomUUID(),
  });
}

export async function sendFieldSyncCommand(input: {
  productId: string;
  fieldKey: string;
  expectedVersion: number;
  idempotencyKey?: string;
  expectedShopifyHash?: string;
}): Promise<{ ok: boolean; result?: Record<string, unknown> }> {
  return callCatalogCommand({
    action: 'sync_field',
    expectedShopifyHash: input.expectedShopifyHash,
    productId: input.productId,
    fieldKey: input.fieldKey,
    expectedVersion: input.expectedVersion,
    idempotencyKey: input.idempotencyKey ?? crypto.randomUUID(),
  });
}

interface EditorialReviewResponse {
  sections?: EditorialSection[];
  coverage?: FactOutcome[];
  promptVersion?: string;
  sectionAudit?: {received: number; accepted: number; rejected: number; derived: number};
  generationAudit?: GenerationAudit;
  descriptionIssues?: DescriptionIssue[];
  missingInformation?: string[];
}
function hasDescriptionResult(result: EditorialReviewResponse & {source?: string; value?: unknown}) {
  return result.source === 'model' || (result.source === 'source_review' && result.value === '' &&
    result.sections?.length === 0 && Boolean(result.coverage?.length));
}
type ArticleOptions = {article?: true; revision?: import("../../../supabase/functions/_shared/admin-ai-revision").EditorialRevision};
export async function suggestConfirmedField(input: ArticleOptions & { productName?: string; section?: Heading; fieldKey: string; facts: string[]; confirmed: boolean; requestKey: string }) {
  return notifyOperation({action:'suggest_confirmed_field',...input},async () => {
    const result = await callAdminAiApi<EditorialReviewResponse & {ok:true;value:unknown;source?: 'model' | 'confirmed_facts' | 'source_review'}>({
      action: 'suggest_confirmed_field', ...input,
    });
    if (!result?.ok || result.value == null || !hasDescriptionResult(result)) {
      throw new AdminApiError('INVALID_MODEL_PROPOSAL', MESSAGES.INVALID_MODEL_PROPOSAL);
    }
    return result;
  });
}

export async function suggestDraftEditorial(input: ArticleOptions & {draftTitle: string; facts: string[]; requestKey: string}) {
  return notifyOperation({action:'suggest_confirmed_field',...input},async () => {
    const result = await callAdminAiApi<EditorialReviewResponse & {
      ok: boolean; value?: unknown; source?: 'model' | 'confirmed_facts' | 'source_review';
      descriptionError?: {code: string; message: string};
      editorial?: Partial<Record<EditorialKey, EditorialProposal>>;
    }>({action: 'suggest_confirmed_field', fieldKey: 'description', confirmed: true, ...input});
    if (!result?.ok || (!result.descriptionError && (typeof result.value !== 'string' || !hasDescriptionResult(result))))
      throw new AdminApiError('INVALID_MODEL_PROPOSAL', MESSAGES.INVALID_MODEL_PROPOSAL);
    return result;
  });
}

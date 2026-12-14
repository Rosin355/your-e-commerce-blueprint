import { marcoOwnerId } from '../_shared/marco-owner.ts';
import type { serviceClient } from '../_shared/admin-v2-auth.ts';
import { currentValueOf } from '../_shared/admin-v2-validation.ts';
import type { AuthContext } from '../_shared/admin-v2-types.ts';
import { catalogAllowed } from '../_shared/admin-catalog-policy.ts';
import { payloadHash, writesEnabled } from '../_shared/admin-v2-commands.ts';
import { authorizeConfirmedAi } from '../_shared/admin-ai-confirmed.ts';
import { factsFromText } from '../_shared/admin-ai-facts.ts';
import { speciesName, isMarcoDocument, isMarcoHeading, type MarcoState } from '../_shared/marco-sheet.ts';
import type { AiRepository } from './service.ts';
import { generateMarcoSheet, marcoPromptRevision } from './marco-sheet.ts';
import { callMarcoProvider, configuredModel, type MeterReceipt, type ProviderMeter } from './provider.ts';

const configuredVariant = () => Deno.env.get('MARCO_EDITOR_PROMPT') === 'C' ? 'C' : 'B';

export class WorkspaceError extends Error {
  constructor(public code: string, message: string, public status: number) {
    super(message);
  }
}
const deny = (): never => {
  throw new WorkspaceError('FORBIDDEN', 'Operazione non disponibile per questo account.', 403);
};
const invalid = (message = 'Rileggi la bozza e verifica i dati inseriti.'): never => {
  throw new WorkspaceError('MARCO_INPUT', message, 422);
};
const conflict = (): never => {
  throw new WorkspaceError('MARCO_CONFLICT', 'La bozza è cambiata. Riaprila prima di salvare.', 409);
};
// SHA-256 of the canonical { facts } payload for the 28 reference rows from Phase 4.
const yuccaTrialFactsHash = 'b0d5449342e1e6809ae4237df7f4a1b99d05b1c4a8b1d063c64c1b67461f8f88';
const uuid = (v: unknown): v is string =>
  typeof v === 'string' && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(v);
function dataOf<T>(result: { data: T; error: { code?: string } | null }): T {
  if (result.error?.code === '40001') conflict();
  if (result.error?.code === '42501') deny();
  if (result.error) {
    throw new WorkspaceError(
      'MARCO_STORAGE',
      'Servizio bozze non disponibile. Conserva aperta questa pagina.',
      503,
    );
  }
  return result.data;
}
export function verifiedSession(req: Request, actor: string) {
  // Called exclusively after authenticate() verifies this same bearer with Supabase Auth.
  try {
    const segment = (req.headers.get('Authorization') ?? '').split('.')[1];
    const claims = JSON.parse(atob(segment.replaceAll('-', '+').replaceAll('_', '/')));
    if (claims.sub === actor && uuid(claims.session_id)) return claims.session_id as string;
  } catch { /* no client-provided fallback */ }
  return deny();
}
type Db = ReturnType<typeof serviceClient>;
export async function marcoWorkspace(
  req: Request,
  auth: AuthContext,
  p: Record<string, unknown>,
  db: Db,
  repo: AiRepository,
) {
  const action = p.action;
  if (['marco_costs','marco_suspend','marco_budget','marco_limits'].includes(String(action))) {
    if (auth.userId !== marcoOwnerId || !auth.roles.includes('admin')) return deny();
    if (action === 'marco_costs') {
      const now = new Date();
      const cutoff = p.cutoff === undefined ? now : new Date(String(p.cutoff));
      const day = p.day ?? now.toISOString().slice(0,10);
      const offset = p.offset ?? 0;
      if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day) || !Number.isFinite(Date.parse(day)) ||
        !Number.isFinite(cutoff.getTime()) || cutoff > now || !Number.isSafeInteger(offset) || Number(offset)<0) return invalid();
      const report = dataOf(await db.rpc('marco_ai_cost_report',{p_day:day,p_cutoff:cutoff.toISOString(),p_offset:offset}));
      return {report,cutoff:cutoff.toISOString()};
    }
    if (action === 'marco_suspend') {
      if (!writesEnabled() || p.confirm !== true || typeof p.suspended !== 'boolean') return invalid();
      return {policy:dataOf(await db.from('marco_editor_budget').update({ai_suspended:p.suspended})
        .eq('id',true).select('ai_suspended').single())};
    }
  }
  if (!writesEnabled() || !catalogAllowed(auth, 'edit', 'description')) deny();
  if (action === 'marco_budget' || action === 'marco_limits') {
    if (!auth.roles.includes('admin')) deny();
    if (action === 'marco_limits') {
      const keys = [
        'day_calls',
        'month_calls',
        'day_tokens',
        'month_tokens',
        'product_generations',
        'session_rewrites',
        'output_tokens',
      ];
      const limits = p.limits;
      if (
        p.confirm !== true || !limits || typeof limits !== 'object' ||
        Object.keys(limits).length !== keys.length ||
        !keys.every((k) => Number.isSafeInteger((limits as Record<string, unknown>)[k]))
      ) return invalid();
      const result = await db.from('marco_editor_budget').update(limits).eq('id', true).select('id').single();
      if (result.error?.code === '23514') return invalid('Uno dei limiti è fuori intervallo.');
      dataOf(result);
    }
    return { summary: dataOf(await db.rpc('marco_editor_summary')) };
  }
  if (action === 'marco_list') {
    let query = db.from('marco_editor_drafts').select('id,product_id,state,name:document->>name,revision')
      .order('updated_at', { ascending: false });
    const offset = typeof p.offset === 'number' && Number.isSafeInteger(p.offset) && p.offset >= 0
      ? p.offset
      : 0;
    query = catalogAllowed(auth, 'drafts')
      ? query.or('product_id.not.is.null,created_by.eq.' + auth.userId)
      : query.not('product_id', 'is', null);
    return { items: dataOf(await query.range(offset, offset + 29)) };
  }
  if (!uuid(p.id) || !(p.productId === null || (uuid(p.productId) && p.productId === p.id))) return invalid();
  const id = p.id, productId = p.productId;
  if (
    !productId && (!catalogAllowed(auth, 'drafts') || Deno.env.get('PRODUCT_ADMIN_DRAFTS_ENABLED') !== 'true')
  ) deny();
  const product = await repo.getProduct(id);
  if (!productId && product) deny();
  if (productId) {
    if (!product || !product.is_active || product.entity_type === 'variation') deny();
  }
  const row = dataOf(await db.from('marco_editor_drafts').select('*').eq('id', id).maybeSingle());
  if (row && (row.product_id !== productId || (!productId && row.created_by !== auth.userId))) deny();
  let original = row?.original_description ?? '';
  let botanicalName = '';
  if (!row && productId && (action === 'marco_open' || action === 'marco_save')) {
    const fields = await repo.getContextValues(productId);
    const description = fields.find((f) => f.field_key === 'description');
    const name = fields.find((f) => f.field_key === 'nome_botanico');
    const local = description ? currentValueOf(description) : null;
    const historical = local ?? description?.shopify_verified_value ??
      await repo.getOriginal(productId, 'description', description?.source_snapshot_id ?? null);
    if (typeof historical === 'string') original = historical;
    if (name && typeof currentValueOf(name) === 'string') botanicalName = String(currentValueOf(name));
  }
  if (action === 'marco_open') {
    const linkedOperation = p.catalogTransfer === true && !productId && row?.state === 'ready'
      ? dataOf(await db.from('admin_product_operations').select('product_id')
        .eq('actor', auth.userId).eq('request_key', id).maybeSingle()) : null;
    const history = row
      ? dataOf(
        await db.from('marco_editor_versions').select('revision,saved_at,state')
          .eq('draft_id', id).order('revision', { ascending: false }).limit(30),
      )
      : [];
    const previous = p.revision === undefined ? null : dataOf(
      await db.from('marco_editor_versions').select('document')
        .eq('draft_id', id).eq('revision', p.revision).single(),
    );
    return {
      // Authenticated preflight only. Never return the grant, secrets or arbitrary env values.
      editorRuntime: {
        prompt: Deno.env.get('MARCO_C_UAT') !== undefined ? 'UAT' :
          configuredVariant() === 'C' ? marcoPromptRevision : 'B',
        geminiFlash: configuredModel() === 'google/gemini-3-flash-preview',
      },
      row: row ? { revision: row.revision, state: row.state, document: row.document } : null,
      original,
      ...(p.catalogTransfer === true ? {catalogProductId: linkedOperation?.product_id ?? null} : {}),
      botanicalName,
      history,
      previous: previous?.document,
    };
  }
  if (!isMarcoDocument(p.document) || !Number.isSafeInteger(p.version) || Number(p.version) < 0) {
    return invalid();
  }
  const doc = p.document, version = Number(p.version);
  if (action === 'marco_save') {
    let state: MarcoState = !Object.values(doc.texts).some((t) => t?.trim())
      ? 'incomplete'
      : doc.promptVersion
      ? 'ai'
      : 'review';
    if (p.intent === 'review' || p.intent === 'ready') {
      if (p.confirm !== true || !Object.values(doc.texts).some((t) => t?.trim())) return invalid();
      if (
        p.intent === 'ready' &&
        (!row || !['reviewed', 'ready'].includes(row.state) || version !== row.revision ||
          !equalJson(doc, row.document))
      ) return conflict();
      state = p.intent === 'review' ? 'reviewed' : 'ready';
    } else if (p.intent === 'edit') {
      if (!equalJson(doc.texts, doc.generated) || Object.values(doc.warnings).some(Boolean)) {
        state = state === 'incomplete' ? state : 'review';
      }
      // A review annotation alone preserves the previously approved content and workflow state.
      if (row && doc.sourceWarningResolutions?.length) {
        const {sourceWarningResolutions: _incoming, ...content} = doc;
        const {sourceWarningResolutions: _previous, ...savedContent} = row.document;
        if (equalJson(content, savedContent)) state = row.state;
      }
    } else return invalid();
    const revision = dataOf(
      await db.rpc('marco_editor_save', {
        p_id: id,
        p_product: productId,
        p_actor: auth.userId,
        p_version: version,
        p_doc: doc,
        p_state: state,
        p_original: original,
      }),
    );
    const saved = dataOf(
      await db.from('marco_editor_drafts').select('revision,state,document').eq('id', id).single(),
    );
    if (!saved || saved.revision !== revision || !equalJson(saved.document, doc)) return conflict();
    return { revision, state: saved.state };
  }
  if (action !== 'marco_generate') return invalid();
  if ((row?.revision ?? 0) !== version) return conflict();
  const browserKey = p.requestKey;
  if (!uuid(browserKey) || (p.target !== undefined && !isMarcoHeading(p.target))) return invalid();
  const target = isMarcoHeading(p.target) ? p.target : undefined;
  try {
    authorizeConfirmedAi(auth, await repo.getDefinition('description'), 'suggest_confirmed_field');
  } catch {
    return deny();
  }
  let facts: string[];
  try {
    facts = factsFromText(doc.notes, true, 64);
  } catch (e) {
    return invalid((e as Error).message);
  }
  const botanicalNameForPrompt = speciesName(doc).trim();
  if (!botanicalNameForPrompt) return invalid();
  const includeSeo = !target && p.includeSeo === true;
  const session = verifiedSession(req, auth.userId);
  let key = browserKey;
  const trial = Deno.env.get('MARCO_C_UAT');
  let variant: 'B' | 'C' = configuredVariant();
  if (trial !== undefined) {
    // This hostname belongs exclusively to the isolated local UAT stack.
    if (Deno.env.get('SUPABASE_URL') !== 'http://supabase_kong_marco-c-uat:8000') return deny();
    let grant;
    try {
      grant = JSON.parse(trial);
    } catch {
      return deny();
    }
    if (!grant || grant.actor !== auth.userId || grant.session !== session ||
        grant.draft !== id || grant.revision !== version || !uuid(grant.requestKey) ||
        !Number.isSafeInteger(grant.expiresAt) || grant.expiresAt <= Date.now()) return deny();
    if (!row || productId !== null || target || doc.name !== 'Yucca filamentosa' || botanicalNameForPrompt !== 'Yucca filamentosa' ||
        configuredModel() !== 'google/gemini-3-flash-preview' ||
        await payloadHash({ facts }) !== yuccaTrialFactsHash) return deny();
    // Use the existing atomic reservation, even when the browser supplies a fresh UUID.
    key = grant.requestKey;
    variant = 'C';
  }
  let metered = false;
  const meter = workspaceMeter(
    db,
    auth.userId,
    id,
    session,
    target ? 'botanical_rewrite' : 'botanical_sheet',
    key,
    await payloadHash({
      id,
      target,
      version,
      name: botanicalNameForPrompt,
      ...(includeSeo ? { includeSeo } : {}),
      notes: doc.notes,
      current: target ? doc.texts[target] : null,
    }),
  );
  try {
    const result = await generateMarcoSheet(
      botanicalNameForPrompt,
      facts,
      target,
      target ? doc.texts[target] : '',
      (prompt, h) =>
        callMarcoProvider(prompt, h, {
          includeSeo,
          meter: (bound, model, call) =>
            meter(bound, model, async (max, receive) => {
              metered = true;
              return call(max, receive);
            }),
        }),
      variant,
      includeSeo,
    );
    dataOf(
      await db.from('marco_editor_usage').update({ outcome: 'ok' }).eq('request_id', key).select('request_id')
        .single(),
    );
    return trial !== undefined ? { trialPreview: result } : { proposal: result };
  } catch (e) {
    if (metered) {
      dataOf(await db.from('marco_editor_usage').update({ outcome: 'error' }).eq('request_id', key));
    }
    throw e;
  }
}
export function workspaceMeter(
  db: Db,
  actor: string,
  id: string,
  session: string,
  operation: 'sheet' | 'rewrite' | 'catalog_field' | 'botanical_sheet' | 'botanical_rewrite',
  firstKey: string,
  contextHash: string | null = null,
): ProviderMeter {
  let key = firstKey;
  return async (bound, model, call) => {
    const requestKey = key;
    key = crypto.randomUUID(); // A legacy action may explicitly include a second provider tool.
    const limit = dataOf(
      await db.rpc('marco_editor_reserve', {
        p_key: requestKey,
        p_actor: actor,
        p_target: id,
        p_session: session,
        p_op: operation,
        p_input_bound: bound,
        p_model: model,
        p_context_hash: contextHash,
      }),
    );
    if (!Number.isSafeInteger(limit) || limit <= 0) {
      throw new WorkspaceError(
        'MARCO_QUOTA',
        'Generazione non disponibile per questa richiesta. Puoi continuare a modificare e salvare la bozza.',
        429,
      );
    }
    let receipt: MeterReceipt | undefined;
    let outcome = 'error';
    try {
      dataOf(
        await db.from('marco_editor_usage').update({ sent: true, outcome: 'dispatched' }).eq(
          'request_id',
          requestKey,
        ).select('request_id').single(),
      );
      const result = await call(limit, (r) => {
        receipt = r;
      });
      outcome = 'response';
      return result;
    } finally {
      dataOf(
        await db.from('marco_editor_usage').update({ ...receipt, outcome }).eq('request_id', requestKey)
          .select('request_id').single(),
      );
    }
  };
}
function equalJson(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) {
    return false;
  }
  const left = Object.entries(a);
  return left.length === Object.keys(b).length &&
    left.every(([key, value]) =>
      Object.hasOwn(b, key) && equalJson(value, (b as Record<string, unknown>)[key])
    );
}

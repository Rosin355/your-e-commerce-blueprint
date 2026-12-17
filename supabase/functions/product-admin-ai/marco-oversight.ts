// P0 — Admin-only, read-only oversight of private botanical drafts across authors.
// This module never writes, never calls Shopify or a model, and never trusts a client-supplied identity.
import type { serviceClient } from '../_shared/admin-v2-auth.ts';
import type { AuthContext } from '../_shared/admin-v2-types.ts';
import { WorkspaceError } from './marco-workspace.ts';

type Db = ReturnType<typeof serviceClient>;
export const OVERSIGHT_ACTIONS = ['marco_admin_list', 'marco_admin_open'];
const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const PAGE = 30;
const NATIVE: Record<string, string> = {
  title: 'title',
  description: 'description',
  shortDescription: 'short_description',
  seoTitle: 'seo_title',
  seoDescription: 'seo_description',
};

const fail = (code: string, message: string, status: number): never => {
  throw new WorkspaceError(code, message, status);
};
function read<T>(result: { data: T | null; error: unknown }): T | null {
  if (result.error) fail('MARCO_STORAGE', 'Servizio bozze non disponibile. Riprova tra poco.', 503);
  return result.data;
}
type DraftRow = {
  id: string; state: string; revision: number; updated_at: string; created_by: string; product_id?: string | null;
  name?: string | null; document?: unknown;
};
type OperationRow = {
  id: string; actor: string; request_key: string; product_id: string; state: string;
  shopify_product_gid: string | null; created_at?: string; updated_at?: string; payload?: unknown;
};

async function authorLabels(db: Db, ids: string[]) {
  const unique = [...new Set(ids)];
  const profiles = unique.length
    ? read(await db.from('profiles').select('id,first_name,last_name').in('id', unique)) ?? []
    : [];
  return (id: string) => {
    const profile = (profiles as { id: string; first_name: string | null; last_name: string | null }[])
      .find((row) => row.id === id);
    return [profile?.first_name, profile?.last_name].filter(Boolean).join(' ').trim() || 'Editor';
  };
}
// The creating operation is the only link: same author and the draft identity as request key.
function linkOf(draft: DraftRow, operations: OperationRow[]) {
  const sameKey = operations.filter((op) => op.request_key === draft.id);
  const own = sameKey.filter((op) => op.actor === draft.created_by);
  return { operation: own.length === 1 && sameKey.length === 1 ? own[0] : null, ambiguous: sameKey.length > own.length || own.length > 1 };
}
function transferredKeys(payload: unknown) {
  if (!payload || typeof payload !== 'object') return [];
  const draft = payload as Record<string, unknown>;
  const native = Object.entries(NATIVE).flatMap(([field, key]) =>
    typeof draft[field] === 'string' && (draft[field] as string).trim() ? [key] : []
  );
  const botanical = draft.botanical && typeof draft.botanical === 'object' ? Object.keys(draft.botanical) : [];
  return [...new Set([...native, ...botanical])];
}
function receiptStates(list: unknown, stage: 'admin' | 'shopify', at: string | null) {
  return Array.isArray(list)
    ? list.flatMap((entry) =>
      entry && typeof entry === 'object' && typeof entry.fieldKey === 'string' && typeof entry.state === 'string'
        ? [{ fieldKey: entry.fieldKey as string, stage, state: entry.state as string, at }]
        : []
    )
    : [];
}

export async function marcoOversight(auth: AuthContext, p: Record<string, unknown>, db: Db) {
  // Role rows are loaded server-side from the verified bearer; nothing here reads an identity from the body.
  if (!auth.roles.includes('admin')) fail('FORBIDDEN', 'Consultazione riservata agli amministratori.', 403);
  const list = p.action === 'marco_admin_list';
  if (!list && p.action !== 'marco_admin_open') fail('MARCO_INPUT', 'Richiesta non valida.', 422);
  if (Object.keys(p).some((key) => !(list ? ['action', 'offset'] : ['action', 'id']).includes(key))) {
    fail('MARCO_INPUT', 'Richiesta non valida.', 422);
  }
  if (list) {
    const offset = p.offset === undefined ? 0 : p.offset;
    if (typeof offset !== 'number' || !Number.isSafeInteger(offset) || offset < 0) {
      return fail('MARCO_INPUT', 'Richiesta non valida.', 422);
    }
    const drafts = (read(
      await db.from('marco_editor_drafts')
        .select('id,state,revision,updated_at,created_by,name:document->>name')
        .is('product_id', null).neq('created_by', auth.userId)
        .order('updated_at', { ascending: false }).order('id', { ascending: true })
        .range(offset, offset + PAGE - 1),
    ) ?? []) as DraftRow[];
    const label = await authorLabels(db, drafts.map((d) => d.created_by));
    const operations = (drafts.length
      ? read(
        await db.from('admin_product_operations')
          .select('id,actor,request_key,product_id,state,shopify_product_gid')
          .in('request_key', drafts.map((d) => d.id)),
      ) ?? []
      : []) as OperationRow[];
    return {
      readOnly: true,
      items: drafts.map((d) => {
        const { operation, ambiguous } = linkOf(d, operations);
        return {
          id: d.id, name: d.name ?? '', state: d.state, revision: d.revision, updatedAt: d.updated_at,
          author: label(d.created_by), ambiguous,
          linked: operation
            ? { productId: operation.product_id, state: operation.state, shopifyProductGid: operation.shopify_product_gid }
            : null,
        };
      }),
    };
  }
  const id = p.id;
  if (typeof id !== 'string' || !UUID.test(id)) return fail('MARCO_INPUT', 'Richiesta non valida.', 422);
  const draft = read(await db.from('marco_editor_drafts').select('*').eq('id', id).maybeSingle()) as DraftRow | null;
  // Product revisions already follow the catalog permissions of their product page.
  if (!draft || draft.product_id !== null) return fail('NOT_FOUND', 'Bozza privata non trovata.', 404);
  const label = await authorLabels(db, [draft.created_by]);
  const history = read(
    await db.from('marco_editor_versions').select('revision,saved_at,state')
      .eq('draft_id', id).order('revision', { ascending: false }).limit(PAGE),
  ) ?? [];
  const operations = (read(
    await db.from('admin_product_operations')
      .select('id,actor,request_key,product_id,state,shopify_product_gid,created_at,updated_at,payload')
      .eq('request_key', id),
  ) ?? []) as OperationRow[];
  const { operation, ambiguous } = linkOf(draft, operations);
  let link = null;
  if (operation) {
    const approvals = (read(
      await db.from('admin_catalog_approvals').select('action,finished_at,result')
        .eq('actor', draft.created_by).eq('state', 'COMPLETE')
        .in('action', ['save_new_product', 'create_shopify_draft'])
        .or('request_key.eq.' + id + ',target.eq.' + operation.id),
    ) ?? []) as { action: string; finished_at: string | null; result: Record<string, unknown> | null }[];
    const values = read(
      await db.from('product_current_values')
        .select('field_key,review_status,publish_state,publish_blocked,shopify_verified_at,shopify_sync_error_code,version,updated_at')
        .eq('product_id', operation.product_id),
    ) ?? [];
    link = {
      operationId: operation.id,
      productId: operation.product_id,
      state: operation.state,
      shopifyProductGid: operation.shopify_product_gid,
      createdAt: operation.created_at,
      updatedAt: operation.updated_at,
      transferredKeys: transferredKeys(operation.payload),
      readback: approvals.flatMap((a) => [
        ...receiptStates(a.result?.adminFieldVerification, 'admin', a.finished_at),
        ...receiptStates(a.result?.nativeVerification, 'shopify', a.finished_at),
        ...receiptStates(a.result?.metafieldVerification, 'shopify', a.finished_at),
      ]),
      values,
    };
  }
  return {
    readOnly: true,
    draft: {
      id: draft.id, state: draft.state, revision: draft.revision, updatedAt: draft.updated_at,
      author: label(draft.created_by), own: draft.created_by === auth.userId, document: draft.document,
    },
    history,
    ambiguous,
    link,
  };
}

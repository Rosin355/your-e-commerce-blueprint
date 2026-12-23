import { isPlantColor, readColors } from '../../lib/plantColors';
import { hashKey } from '@tanstack/react-query';
import { isMarcoPdpField } from '../../../supabase/functions/_shared/marco-pdp-fields';
import {
  deserializeMonthsFromShopify, isSeasonalField, validateConstrainedFieldValue,
} from '../../../supabase/functions/_shared/admin-v2-field-policy';
import { sanitizeEditorialHtml } from '../../../supabase/functions/_shared/vendor/editorial-html.mjs';
import type { AdminContext, AdminField } from './adminApi';
import type { DraftRow } from '../components/MarcoBotanicalEditor';
import type { ReviewItem } from '../components/ProductReview';
import { fieldWriteVersion } from './fieldWriteVersion';
import { parseFaqValue, isEditorValueSupported, normalizeEditorValue } from './fieldValueCodecs';
import { marcoCatalogFields } from './marcoCatalog';
import { combineDestination } from './marcoWorkspace';

// JSON objects can be returned with reordered keys by the database.
export function sameValue(a: unknown, b: unknown) {
  return hashKey([a]) === hashKey([b]);
}

export function validColorTarget(f:AdminField) {
  return isPlantColor(f.key) && f.manualOnly && !f.aiAllowed && f.dataType==='text' && f.editorType==='text' &&
    f.shopifyDestination==='custom.'+f.key && f.shopifySyncSupported && f.appliesTo!=='variant';
}

export function eligibleField(f: AdminField) {
  if (isPlantColor(f.key) && (f.origin !== 'manual' || !validColorTarget(f) || readColors(f.value).unknown.length ||
    readColors(f.shopifyLiveValue).unknown.length)) return false;
  return fieldWriteVersion(f) !== null && !f.locked && !f.capabilities.isLocked &&
    !f.publishBlocked && f.publishable !== false && f.shopifySyncAllowed === true &&
    f.shopifySyncSupported === true && !!f.shopifyDestination && !!f.shopifyBaselineHash &&
    !f.shopifySyncBlockReason && f.syncState !== 'SYNC_ERROR' &&
    isEditorValueSupported(f, f.value) && isEditorValueSupported(f, f.shopifyLiveValue);
}

export function matchesLive(f: AdminField, value: unknown) {
  if (f.shopifyLiveValue == null || (Array.isArray(f.shopifyLiveValue) && !f.shopifyLiveValue.length)) return false;
  const live = isSeasonalField(f.key) ? deserializeMonthsFromShopify(f.shopifyLiveValue) : f.shopifyLiveValue;
  const normalized = normalizeEditorValue(f, live);
  return sameValue(normalized.ok ? normalized.value : live, value);
}

function normalizedChange(f: AdminField, candidate: unknown) {
  try {
    const result = normalizeEditorValue(f, candidate);
    if (!result.ok) return;
    const value = validateConstrainedFieldValue(f.key, result.value);
    if (Array.isArray(value) && !value.length) return;
    if (f.editorType === 'richtext' && (typeof value !== 'string' ||
      sanitizeEditorialHtml(value) !== value || !value.replace(/<[^>]*>|&nbsp;/g, '').trim())) return;
    if (!matchesLive(f, value)) return value;
  } catch {
    // An unsupported legacy value must not prevent other valid fields from being reviewed.
    return;
  }
}

export function marcoSyncItems(
  fields: AdminField[], context: AdminContext, saved: ReviewItem[], row: DraftRow,
): ReviewItem[] {
  if (!context.ordinaryCatalog || !context.canWrite || !context.canSync || context.shopifySyncEnabled === false) return [];
  const { document, revision } = row;
  const projected = new Map(revision > 0 && Object.values(document.texts).some(t => t?.trim())
    ? marcoCatalogFields(document) : []);
  const items: ReviewItem[] = [];
  for (const field of fields) {
    const key = field.key;
    if (!eligibleField(field) || !context.editableFieldKeys?.includes(key) ||
      (isMarcoPdpField(key) && !context.supportsMarcoPdpFields)) continue;

    // Keep an explicit pending catalog edit ahead of a competing botanical projection.
    const manual = saved.find(item => item.field.key === key);
    if (manual) {
      if (!field.capabilities.currentValueExists || field.reviewStatus !== 'approved' ||
        (field.syncState !== 'PENDING_SYNC' && !(field.syncState === 'INTERNAL_ONLY' && field.origin === 'manual'))) continue;
      const value = normalizedChange(field, field.value);
      if (value !== undefined && sameValue(value, field.value)) items.push(manual);
      continue;
    }
    if (isPlantColor(key)) continue;
    if (field.syncState === 'PENDING_SYNC' || (field.origin === 'ai' && field.reviewStatus !== 'approved')) continue;
    const proposal = projected.get(key);
    if (!proposal || isSeasonalField(key) || key.startsWith('periodo_') || field.manualOnly ||
      field.capabilities.manualOnly || field.editorType === 'month_multiselect') continue;
    let current = field.value ?? field.shopifyLiveValue;
    if (key === 'faq' && field.value != null && field.shopifyLiveValue != null) {
      // Do not automatically project over a different remote set, even if a stale
      // catalog status says it is synchronized. Manual review remains available.
      const local = parseFaqValue(field.value), live = parseFaqValue(field.shopifyLiveValue);
      if (live.kind !== 'supported' || local.kind !== 'supported' ||
          (live.items.length && local.items.length && !sameValue(local.items, live.items))) continue;
      if (!local.items.length) current = field.shopifyLiveValue;
    }
    const value = normalizedChange(field, combineDestination(key, current, proposal));
    if (value === undefined || sameValue(value, field.value)) continue;
    items.push({ field, send: true, botanical: true,
      change: { value, version: fieldWriteVersion(field), hash: field.shopifyBaselineHash, revision } });
  }
  return items;
}

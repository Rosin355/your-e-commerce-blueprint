import { normalizeMonths, SEASONAL_FIELD_KEYS } from '../../../supabase/functions/_shared/admin-v2-field-policy';
import type { ProductDraft } from '../../../supabase/functions/_shared/admin-operational-core';

// Only manual month selections survive a reload in this tab. Never cache texts, sources or acknowledgements.
export function readCalendar(key: string) {
  const values: ProductDraft['botanical'] = {};
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) ?? '{}');
    for (const field of SEASONAL_FIELD_KEYS) {
      if (Array.isArray(saved?.[field]) && saved[field].length) values[field] = normalizeMonths(saved[field]);
    }
  } catch { /* Storage may be unavailable in private browsing. */ }
  return values;
}

export function storeCalendar(key: string, values: ProductDraft['botanical']) {
  const months = SEASONAL_FIELD_KEYS.filter(k => Array.isArray(values[k])).map(k => [k, values[k]]);
  try {
    if (months.length) sessionStorage.setItem(key, JSON.stringify(Object.fromEntries(months)));
    else sessionStorage.removeItem(key);
    return true;
  } catch { return false; }
}

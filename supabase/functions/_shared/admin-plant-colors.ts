import type { AuthContext, CurrentValueRow, FieldDefinition } from './admin-v2-types.ts';

export const COLOR_KEYS = ['colore_fiore', 'colore_foglia'] as const;
export const COLOR_PALETTE = [
  'Bianco', 'Rosa', 'Rosso', 'Viola', 'Blu', 'Giallo',
  'Arancione', 'Verde', 'Bordeaux', 'Argento', 'Crema',
] as const;

export function isColorKey(key: unknown): key is typeof COLOR_KEYS[number] {
  return key === 'colore_fiore' || key === 'colore_foglia';
}

// SHA-256 of verified Auth UUIDs. A match never replaces the field grant.
const OWNER = '38802cf87d1aed18ef1c2df1d45f34721c83d6014dddad63ce3232f679c19a3e';
const EDITOR = '662530142e1193312bbc0ede6c314b9adb3c8acc4fb82561f4df359342c7a3de';

export async function namedColorEditor(auth: AuthContext) {
  if (!auth.roles.includes('editor')) return false;
  const bytes = new TextEncoder().encode(auth.userId);
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const pin = [...digest].map(b => b.toString(16).padStart(2, '0')).join('');
  return pin === EDITOR || (pin === OWNER && auth.roles.includes('admin'));
}

export function manualColorDefinition(def: FieldDefinition) {
  const mapping = def.shopify_mapping;
  return isColorKey(def.key) && def.field_group === 'botanical' &&
    def.manual_only === true && def.ai_allowed === false &&
    def.visible && def.editable && def.publishable && def.applies_to === 'both' &&
    def.data_type === 'text' && def.editor_type === 'text' &&
    mapping?.type === 'metafield' && mapping.namespace === 'custom' && mapping.key === def.key;
}

// New values must already be canonical. Never silently reorder an operator's payload.
export function canonicalColor(value: unknown): value is string {
  if (typeof value !== 'string' || !value || value.length > 128) return false;
  const parts = value.split(', ');
  return COLOR_PALETTE.filter(name => parts.includes(name)).join(', ') === value;
}

// Only an explicit edit may replace known names stored with legacy casing or separators.
export function knownColor(value: unknown) {
  return value === null || (typeof value === 'string' && value.split(/[,;|]/).every(part =>
    COLOR_PALETTE.some(name => name.toLowerCase() === part.trim().toLowerCase())));
}

export function editableColorRow(row: CurrentValueRow) {
  return !row.is_locked && !row.publish_blocked && row.value_json == null &&
    row.value_number == null && knownColor(row.value_text);
}

export function sendableColor(row: CurrentValueRow) {
  return editableColorRow(row) && row.value_origin === 'manual' &&
    row.review_status === 'approved' && canonicalColor(row.value_text);
}

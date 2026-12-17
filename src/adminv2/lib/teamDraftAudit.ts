// P0 — Read-only comparison between a private botanical draft, the Admin catalog and Shopify.
// Pure: every Shopify status comes from a read-back supplied by the caller, never from an assumption.
import { PDP_LABELS } from '../../../supabase/functions/_shared/marco-pdp-fields';

export type ShopifyAudit = 'not_sent' | 'pending' | 'verified' | 'created_verified' | 'mismatch' | 'error' | 'unknown';
export interface AuditValue {
  field_key: string;
  review_status: string | null;
  shopify_verified_at: string | null;
  shopify_sync_error_code: string | null;
}
export interface AuditReadback { fieldKey: string; stage: 'admin' | 'shopify'; state: string }
export interface AuditLiveField {
  key: string;
  label?: string;
  value: unknown;
  shopifyLiveValue: unknown;
  syncState?: string;
}
export interface AuditRow {
  key: string;
  label: string;
  inDraft: boolean;
  saved: boolean;
  approved: boolean;
  shopify: ShopifyAudit;
  /** null when the draft has no projection for this field or the saved value is not readable. */
  matchesDraft: boolean | null;
}

export const AUDIT_LABELS: Record<string, string> = {
  title: 'Titolo',
  description: 'Descrizione estesa e sezioni botaniche',
  short_description: 'Descrizione breve',
  nome_botanico: 'Nome botanico',
  ...PDP_LABELS,
  key_features: 'Caratteristiche',
  key_benefits: 'Benefici',
  special_bullets: 'Cosa lo rende speciale',
  difficolta_di_coltivazione: 'Difficoltà di coltivazione',
  periodo_di_fioritura: 'Calendario · Fioritura',
  periodo_ottimale_di_potatura: 'Calendario · Potatura',
  periodo_di_messa_a_dimora: 'Calendario · Messa a dimora',
  periodo_di_raccolta: 'Calendario · Raccolta',
  faq: 'Domande frequenti',
  seo_title: 'Titolo SEO',
  seo_description: 'Meta description',
};
export const SHOPIFY_AUDIT_LABELS: Record<ShopifyAudit, string> = {
  not_sent: 'Solo nella bozza privata · mai inviato',
  pending: 'In attesa di sincronizzazione',
  verified: 'Verificato su Shopify',
  created_verified: 'Verificato alla creazione · rilettura attuale non disponibile',
  mismatch: 'Diverso da Shopify · da controllare',
  error: 'Errore di sincronizzazione',
  unknown: 'Stato Shopify non verificabile',
};

const empty = (value: unknown) => value == null || value === '' || (Array.isArray(value) && !value.length);

export function auditRows(input: {
  projected: [string, unknown][];
  transferredKeys: string[];
  values: AuditValue[];
  readback: AuditReadback[];
  /** Fields of the linked product, only when Shopify was read and its identity verified. */
  live?: AuditLiveField[];
  matchesLive: (field: AuditLiveField) => boolean;
  same: (a: unknown, b: unknown) => boolean;
}): AuditRow[] {
  const projected = new Map(input.projected);
  const keys = [...new Set([
    ...input.transferredKeys.filter((key) => key === 'title'),
    ...projected.keys(),
    ...input.transferredKeys,
    ...input.values.map((value) => value.field_key),
  ])];
  return keys.map((key) => {
    const value = input.values.find((row) => row.field_key === key);
    const field = input.live?.find((row) => row.key === key);
    const created = input.readback.some((row) => row.fieldKey === key && row.stage === 'shopify' && row.state === 'VERIFIED');
    let shopify: ShopifyAudit;
    if (!value) shopify = 'not_sent';
    else if (value.shopify_sync_error_code || field?.syncState === 'SYNC_ERROR') shopify = 'error';
    else if (field) {
      shopify = empty(field.shopifyLiveValue) ? 'pending' : input.matchesLive(field) ? 'verified' : 'mismatch';
    } else shopify = created || value.shopify_verified_at ? 'created_verified' : 'unknown';
    return {
      key,
      label: AUDIT_LABELS[key] ?? field?.label ?? key,
      inDraft: projected.has(key),
      saved: !!value,
      approved: value?.review_status === 'approved',
      shopify,
      matchesDraft: projected.has(key) && value && field && !empty(field.value)
        ? input.same(projected.get(key), field.value)
        : null,
    };
  });
}

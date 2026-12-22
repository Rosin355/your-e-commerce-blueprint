import { attributeRows } from '../../../supabase/functions/_shared/marco-pdp-fields';
import { hasSpecValue } from '../../lib/plantSpecification';

// Display only. Never include a reminder in a draft or a Shopify payload.
export function plantReminder(key: string, value: unknown) {
  if (key === 'difficolta_di_coltivazione' && !hasSpecValue(value)) return 'Difficoltà di coltivazione';
  if (key !== 'attributi_prodotto') return null;
  const rows = attributeRows(value ?? []);
  if (!rows) return null;
  return rows.some(row => /^utilizzo:?$/iu.test(row.key.trim()) && hasSpecValue(row.value)) ? null : 'Utilizzo';
}

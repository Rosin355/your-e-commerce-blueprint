export const MARCO_PDP_FIELDS = [
  'attributi_prodotto', 'origini_e_habitat', 'conosci_meglio_la_tua_pianta',
  'come_prendersene_cura', 'care_info', 'curiosita',
] as const;

export const PDP_LABELS: Record<typeof MARCO_PDP_FIELDS[number],string> = {
  attributi_prodotto: 'Specifiche rapide',
  origini_e_habitat: 'Origini e habitat',
  conosci_meglio_la_tua_pianta: 'Conosci meglio la tua pianta',
  come_prendersene_cura: 'Come prendersene cura',
  care_info: 'Cura e utilizzo',
  curiosita: 'Curiosità',
};

export const isMarcoPdpField = (key: string) => MARCO_PDP_FIELDS.some(field => field === key);

export interface ProductAttribute { key: string; value: string }
export function attributeRows(value: unknown): ProductAttribute[] | null {
  if (typeof value === 'string') {
    try { value = JSON.parse(value); } catch { return null; }
  }
  if (!Array.isArray(value) || !value.every(row => row && typeof row === 'object' &&
    Object.keys(row).length === 2 && typeof row.key === 'string' && typeof row.value === 'string')) return null;
  return value.map(({key,value}) => ({key,value}));
}

// The two existing Shopify product metafields are single-line strings, not variants.
export const plantColorLabels = {
  colore_fiore: 'Colore della fioritura',
  colore_foglia: 'Colore del fogliame',
} as const;
export type PlantColorKey = keyof typeof plantColorLabels;
export const colorKeys = Object.keys(plantColorLabels) as PlantColorKey[];
export function isPlantColor(key:string): key is PlantColorKey {
  return colorKeys.some(k=>k===key);
}

export const palette = {
  Bianco:'#ffffff', Rosa:'#efa3b8', Rosso:'#bd3439', Viola:'#8055a0',
  Blu:'#3562a6', Giallo:'#f6ce35', Arancione:'#ef8732', Verde:'#45834b',
  Bordeaux:'#80243d', Argento:'#bfc6ce', Crema:'#f6e5ba',
} as const;
export type PlantColor = keyof typeof palette;
export const colors = Object.keys(palette) as PlantColor[];

export function readColors(raw: unknown) {
  const values = new Set<PlantColor>();
  const unknown: string[] = [];
  if (typeof raw === 'string') {
    for (const token of raw.split(/[,;|]/).map(v=>v.trim()).filter(Boolean)) {
      const match = colors.find(name=>name.toLowerCase()===token.toLowerCase());
      if (match) values.add(match);
      else unknown.push(token);
    }
  } else if (raw != null) unknown.push('Formato non riconosciuto');
  return { selected: colors.filter(name=>values.has(name)), unknown };
}

export function serializeColors(selected: readonly PlantColor[]) {
  return colors.filter(name=>selected.includes(name)).join(', ');
}

type ColorValue = { value:string; type?:string } | null;
type Card = { node: { flowerColor?:ColorValue; leafColor?:ColorValue } };
export function productColors({node}: Card) {
  return new Set([node.flowerColor,node.leafColor].flatMap(field =>
    field && (!field.type || field.type==='single_line_text_field') ? readColors(field.value).selected : []));
}

export function matchesColors(product:Card, selected:readonly PlantColor[]) {
  if (!selected.length) return true;
  const assigned = productColors(product);
  return selected.some(value=>assigned.has(value));
}

export function colorCounts(products: readonly Card[]) {
  const counts = new Map<PlantColor,number>();
  for (const product of products) {
    for (const color of productColors(product)) counts.set(color,(counts.get(color) ?? 0)+1);
  }
  return counts;
}

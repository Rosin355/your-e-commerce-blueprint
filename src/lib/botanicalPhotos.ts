// The caption remains a readable description in Shopify and in screen readers.
// Only an explicit, complete caption qualifies. Never guess from image order.
export const detailSubjects = {
  leaf: 'Dettaglio della foglia',
  flower: 'Dettaglio del fiore',
} as const;
export type DetailSubject = keyof typeof detailSubjects;
export function detailCaption(subject: DetailSubject | '', description: string) {
  const clean = description.trim();
  return subject && clean ? detailSubjects[subject] + ' — ' + clean : clean;
}
export function detailPhoto(images: {node: {url: string; altText: string | null}}[], subject: DetailSubject) {
  const prefix = detailSubjects[subject] + ' — ';
  const matches = images.filter(({node}) => node.url && node.altText?.startsWith(prefix)
    && node.altText.slice(prefix.length).trim());
  return matches.length === 1 ? matches[0].node : undefined;
}

// Editing a product must not accidentally assign two photos to the same slot.
export function detailConflict(alt: string, remaining: {alt: string | null}[]) {
  return Object.values(detailSubjects).find(subject => {
    const prefix = subject + ' — ';
    return alt.startsWith(prefix) && remaining.some(image => image.alt?.startsWith(prefix));
  });
}

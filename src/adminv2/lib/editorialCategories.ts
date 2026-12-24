// Pure selection logic for the editorial categories box; no network and no React.
export type EditorialCollection = { id: string; title: string; handle: string };

const plain = (text: string) =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/** Search by title or handle, ignoring case and accents. */
export function matchCategories(collections: EditorialCollection[], search: string) {
  const needle = plain(search);
  if (!needle) return collections;
  return collections.filter((c) => plain(c.title).includes(needle) || plain(c.handle).includes(needle));
}

/**
 * What a confirmation would change. Only collections on the allowed list are ever sent;
 * every other association of the product stays untouched and is only counted.
 */
export function categoryChanges(collections: EditorialCollection[], current: string[], chosen: string[]) {
  const allowed = new Set(collections.map((c) => c.id));
  const before = new Set(current.filter((id) => allowed.has(id)));
  const after = new Set(chosen.filter((id) => allowed.has(id)));
  return {
    ids: collections.filter((c) => after.has(c.id)).map((c) => c.id),
    selected: collections.filter((c) => before.has(c.id)),
    added: collections.filter((c) => after.has(c.id) && !before.has(c.id)),
    removed: collections.filter((c) => before.has(c.id) && !after.has(c.id)),
    preserved: current.filter((id) => !allowed.has(id)).length,
  };
}

export function toggleCategory(chosen: string[], id: string, checked: boolean) {
  const rest = chosen.filter((item) => item !== id);
  return checked ? [...rest, id] : rest;
}

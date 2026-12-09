// Run with node --import tsx. The JSON on stdout is input for collection-assortment.spec.ts.
import { readFileSync } from 'node:fs';
import { storefrontApiRequest } from '../../src/lib/shopify';
type Card = { handle: string; children?: Card[] };
const groups: Card[] = JSON.parse(readFileSync(new URL('../../src/config/navigationCategories.json', import.meta.url), 'utf8'));
const collections = [];
for (const { handle } of groups.flatMap(group => [group, ...(group.children ?? [])])) {
  const products = [];
  let after: string | null = null;
  let title: string;
  do {
    const response = await storefrontApiRequest(`query AuditCollection($handle: String!, $after: String) {
      collection(handle: $handle) { handle title products(first: 100, after: $after) {
        nodes { id title handle } pageInfo { hasNextPage endCursor }
      } }
    }`, { handle, after });
    const collection = response.data.collection;
    if (collection?.handle !== handle) throw new Error('Collezione inattesa: ' + handle);
    products.push(...collection.products.nodes);
    title = collection.title;
    const {hasNextPage, endCursor} = collection.products.pageInfo;
    if (hasNextPage && (!endCursor || endCursor === after)) throw new Error('Cursore non valido: ' + handle);
    after = hasNextPage ? endCursor : null;
  } while (after);
  collections.push({ handle, title, products });
}
console.log(JSON.stringify({ collections }));

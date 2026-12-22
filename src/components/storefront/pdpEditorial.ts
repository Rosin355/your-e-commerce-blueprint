import type { ShopifyProduct } from '@/lib/shopify';
import { parseKeyBenefits, parseMultilineMetafield, parseProductAttributes } from './pdpMetafields';
import { sanitizeProductDescription } from './productDescription';

type EditorialFields = Pick<ShopifyProduct['node'], 'descriptionHtml' | 'productAttributes' |
  'specialBullets' | 'keyFeatures' | 'keyBenefits' | 'plantKnowledge' | 'originsHabitat' | 'careGuide' | 'careInfo'>;

const compact = (value: string) => value.replace(/\s+/g, ' ').trim();
const labelled = (key: string, value: string) => compact(key) + ': ' + compact(value);

// One generated value may occupy multiple Shopify lines (height and width).
// Consume complete lines only. Never remove a substring of a longer note.
function omitCopies(lines: string[], known: Set<string>) {
  const result: string[] = [];
  let longest = 0;
  for (const text of known) longest = Math.max(longest, text.length);
  for (let i = 0; i < lines.length;) {
    let end = i;
    let candidate = '';
    for (let j = i; j < lines.length; j++) {
      candidate += (j === i ? '' : ' ') + compact(lines[j]);
      if (known.has(candidate)) end = j + 1;
      if (candidate.length >= longest) break;
    }
    if (end === i) result.push(lines[i++]);
    else i = end;
  }
  return result;
}

export function projectPdpEditorial(node: EditorialFields) {
  const attributes = parseProductAttributes(node.productAttributes);
  const specs = new Set(attributes.map(({ key, value }) => labelled(key, value)));
  const visible = new Set(specs);
  const html = sanitizeProductDescription(node.descriptionHtml);
  const root = document.createElement('div');
  root.innerHTML = html;

  // Only fold plain editor sections. Preserve links, lists, emphasis and free-form HTML.
  for (const heading of root.querySelectorAll(':scope > h3')) {
    if (!heading.firstElementChild?.matches('strong,b') ||
        heading.firstElementChild.childElementCount || heading.childNodes.length !== 1) continue;
    const paragraphs: Element[] = [];
    let next = heading.nextSibling;
    while (next && !(next instanceof Element && next.matches('h1,h2,h3,h4,h5,h6'))) {
      if (next instanceof Element && next.matches('p') && !next.childElementCount) paragraphs.push(next);
      else if (next instanceof Element || next.textContent?.trim()) {
        paragraphs.length = 0;
        break;
      }
      next = next.nextSibling;
    }
    const value = paragraphs.map(p => p.textContent).join(' ').trim();
    if (!value) continue;
    const fact = labelled(heading.textContent ?? '', value);
    visible.add(fact);
    if (specs.has(fact)) {
      heading.remove();
      for (const paragraph of paragraphs) paragraph.remove();
    }
  }

  // Some stored introductions contain the two literal escape sequences.
  for (const paragraph of root.querySelectorAll(':scope > p')) {
    if (paragraph.childElementCount || !paragraph.textContent?.includes('\\n\\n')) continue;
    paragraph.replaceWith(...paragraph.textContent.split(/(?:\\n){2,}/).filter(Boolean).map(part => {
      const p = document.createElement('p');
      p.textContent = part;
      return p;
    }));
  }

  function unique(lines: string[]) {
    const kept = omitCopies(lines, visible);
    for (const line of kept) visible.add(compact(line));
    return kept;
  }

  const knowledge = unique(parseMultilineMetafield(node.plantKnowledge));
  const care = unique(parseMultilineMetafield(node.careGuide));
  const special = unique(parseMultilineMetafield(node.specialBullets));
  const features = unique(parseMultilineMetafield(node.keyFeatures));
  const origins = parseMultilineMetafield(node.originsHabitat);
  const maintenance = parseMultilineMetafield(node.careInfo);
  return {
    descriptionHtml: root.textContent?.trim() ? root.innerHTML.trim() : '',
    hadHtml: !!html,
    attributes, knowledge, care, special, features,
    benefits: unique(parseKeyBenefits(node.keyBenefits)),
    origins: visible.has(labelled('Origine e habitat', origins.join(' '))) ? [] : origins,
    showMaintenance: maintenance.length > 0 && !visible.has(labelled('Cura e manutenzione', maintenance.join(' '))),
  };
}

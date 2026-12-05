import DOMPurify from 'dompurify';

export function sanitizeProductDescription(html?: string | null): string {
  if (!html?.trim()) return '';
  const content = DOMPurify.sanitize(html, {
    RETURN_DOM_FRAGMENT: true,
    ALLOWED_TAGS: ['div', 'p', 'br', 'strong', 'b', 'em', 'i', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'a', 'blockquote'],
    ALLOWED_ATTR: ['href', 'title', 'start'],
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false,
  });
  if (!content.textContent?.trim()) return '';

  for (const link of content.querySelectorAll('a[href]')) {
    try {
      const url = new URL(link.getAttribute('href')!, document.baseURI);
      if (['https:', 'http:', 'mailto:', 'tel:'].includes(url.protocol)) continue;
    } catch { /* Keep the label if the URL is malformed. */ }
    link.removeAttribute('href');
  }

  // The botanical editor encodes a section heading as a paragraph containing only bold text.
  for (const paragraph of content.querySelectorAll('p')) {
    const nodes = [...paragraph.childNodes].filter(node => node.textContent?.trim() || node.nodeType === Node.ELEMENT_NODE);
    if (nodes.length !== 1 || !(nodes[0] instanceof Element) || !nodes[0].matches('strong,b')) continue;
    const heading = document.createElement('h3');
    heading.append(...paragraph.childNodes);
    paragraph.replaceWith(heading);
  }

  const wrapper = document.createElement('div');
  wrapper.append(content);
  return wrapper.innerHTML;
}

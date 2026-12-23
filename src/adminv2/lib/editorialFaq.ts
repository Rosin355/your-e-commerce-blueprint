import type { MarcoDocument } from '../../../supabase/functions/_shared/marco-sheet';
import { parseFaqValue, type FaqItem } from './fieldValueCodecs';

export const faqHeading = 'Domande frequenti (Q&A)';

type Result = { items: FaqItem[]; issue?: string };

function check(items: FaqItem[]): Result {
  const seen = new Set<string>();
  if (!items.length)
    return {
      items: [],
      issue: 'Aggiungi almeno una domanda con la sua risposta.',
    };
  for (const pair of items) {
    const key = pair.question.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!key || !pair.answer.trim())
      return { items: [], issue: 'Completa ogni domanda e risposta.' };
    if (seen.has(key))
      return {
        items: [],
        issue:
          'La stessa domanda compare più volte. Controlla entrambe le risposte.',
      };
    seen.add(key);
  }
  return { items };
}

// Normalize only the projection. Never rewrite the saved text, citations or AI original.
export function readEditorialFaq(doc: MarcoDocument): Result {
  const raw = doc.texts[faqHeading]?.trim();
  if (!raw) return { items: [] };
  if (
    doc.generated[faqHeading]?.trim() === raw &&
    (!doc.citations?.[faqHeading]?.length ||
      !doc.evidence?.[faqHeading]?.some((s) => s.trim()))
  ) {
    return {
      items: [],
      issue: 'Verifica le fonti della proposta prima di trasferire le FAQ.',
    };
  }
  if (raw.startsWith('[') || raw.startsWith('{')) {
    const parsed = parseFaqValue(raw);
    return parsed.kind === 'supported'
      ? check(parsed.items)
      : { items: [], issue: parsed.reason };
  }
  const normalized = raw
    .replace(/\r\n?/g, '\n')
    .replace(/\\r\\n|\\n/g, '\n')
    .trim();
  const items: FaqItem[] = [];
  // Only an empty line or a clearly numbered next question starts another pair.
  const blocks = normalized.split(
    /\n[ \t]*\n\s*|\n(?=[ \t]*\d{1,2}[.)][ \t]+[^\n?]+\?)/u,
  );
  for (const block of blocks) {
    const pair = /^([^?\n]+\?)\s+([^?]+)$/u.exec(block.trim());
    if (!pair) {
      return {
        items: [],
        issue:
          'Controlla il blocco ' +
          (items.length + 1) +
          '. Scrivi la domanda con il punto interrogativo, poi la risposta. Lascia una riga vuota prima della domanda successiva.',
      };
    }
    const question = pair[1]
      .replace(/^\d{1,2}[.)][ \t]+/, '')
      .replace(/^(?:Domanda|D|Q):\s*/i, '')
      .trim();
    const answer = pair[2].replace(/^(?:Risposta|R|A):\s*/i, '').trim();
    if (question === '?' || !answer || /^(?:Domanda|D|Q):/im.test(answer)) {
      return {
        items: [],
        issue:
          'Controlla domanda e risposta nel blocco ' + (items.length + 1) + '.',
      };
    }
    items.push({ question, answer });
  }
  return check(items);
}

export function containsEditorialFaq(value: unknown, items: FaqItem[]) {
  const saved = parseFaqValue(value);
  return (
    saved.kind === 'supported' &&
    items.every((item) =>
      saved.items.some(
        (other) =>
          other.question === item.question && other.answer === item.answer,
      ),
    )
  );
}

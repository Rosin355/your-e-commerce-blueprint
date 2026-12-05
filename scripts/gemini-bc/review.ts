import type { Attempt } from './pair.ts';
import { facts, requireThat } from './contract.ts';

export const axes = [
  'Qualità dell’italiano',
  'Accuratezza botanica',
  'Approfondimento',
  'Leggibilità',
  'Utilità commerciale',
  'Assenza di ripetizioni',
  'Completezza delle sezioni',
] as const;
interface Decision {
  kind: 'SUPPORTED' | 'UNSUPPORTED' | 'UNCERTAIN' | 'NO_CLAIM';
  factIds: string[];
  note: string;
}
function sentences(text: string) {
  return text.split(/(?<=[.!?;])\s+|\n+/u).map((s) => s.trim()).filter(Boolean);
}
export function blankReview(r: Attempt) {
  return {
    scores: Object.fromEntries(axes.map((axis) => [axis, null as number | null])),
    comment: '',
    sections: r.sections.map((s) => ({
      heading: s.heading,
      sentences: sentences(s.kept).map((text) => ({
        text,
        decisions: null as Decision[] | null,
      })),
    })),
  };
}
export function tally(r: Attempt, review: ReturnType<typeof blankReview>) {
  requireThat(
    typeof review.comment === 'string' && review.comment.trim() &&
      axes.every((axis) =>
        Number.isInteger(review.scores[axis]) && review.scores[axis]! >= 1 && review.scores[axis]! <= 5
      ),
    'SCORES',
  );
  requireThat(review.sections.length === r.sections.length, 'REVIEW_STRUCTURE');
  const used = new Set<string>();
  let unsupported = 0, uncertain = 0;
  const bySection = r.sections.map((s, i) => {
    const marked = review.sections[i];
    requireThat(
      s.heading === marked.heading &&
        JSON.stringify(sentences(s.kept)) === JSON.stringify(marked.sentences.map((v) => v.text)),
      'REVIEW_STRUCTURE',
    );
    const ids = new Set<string>();
    let bad = 0, open = 0;
    for (const sentence of marked.sentences) {
      requireThat(Array.isArray(sentence.decisions) && sentence.decisions.length, 'UNREVIEWED_SENTENCE');
      for (const d of sentence.decisions) {
        requireThat(
          ['SUPPORTED', 'UNSUPPORTED', 'UNCERTAIN', 'NO_CLAIM'].includes(d.kind) &&
            Array.isArray(d.factIds) && d.factIds.every((id) => facts.some((f) => f.id === id)),
          'DECISION',
        );
        if (d.kind === 'SUPPORTED') {
          requireThat(d.factIds.length > 0, 'MISSING_EVIDENCE');
          for (const id of d.factIds) {
            ids.add(id);
            used.add(id);
          }
        } else {
          requireThat(!d.factIds.length && typeof d.note === 'string' && d.note.trim(), 'REVIEW_NOTE');
          if (d.kind === 'UNSUPPORTED') bad++;
          if (d.kind === 'UNCERTAIN') open++;
        }
      }
    }
    unsupported += bad;
    uncertain += open;
    return { heading: s.heading, usedFactIds: [...ids], unsupported: bad, uncertain: open };
  });
  return {
    scores: review.scores,
    documentedFactsUsed: used.size,
    availableFacts: facts.length,
    unusedFactIds: facts.filter((f) => !used.has(f.id)).map((f) => f.id),
    unsupportedClaims: unsupported,
    uncertainClaims: uncertain,
    bySection,
  };
}

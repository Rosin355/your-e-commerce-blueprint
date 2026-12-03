import {
  duplicated,
  firstDraft,
  paragraphs,
  previewAccepted,
  propose,
  type Run,
  simulate,
  words,
} from './experiment.ts';
import { long, marcoHeadings } from './responses.ts';
import { sectionMetrics } from './metrics.ts';
import { facts } from './yucca.ts';
import type { MarcoDocument } from './release/supabase/functions/_shared/marco-sheet.ts';

export function sameOthers(a: MarcoDocument, b: MarcoDocument) {
  return marcoHeadings.filter((h) => h !== long).every((h) =>
    (['texts', 'generated', 'warnings', 'citations', 'evidence'] as const).every((k) =>
      JSON.stringify(a[k]?.[h]) === JSON.stringify(b[k]?.[h])
    )
  );
}
export async function compare() {
  const limited = facts.filter((f) => f.limited);
  const a = await simulate(limited);
  const b = await simulate(facts);
  const c = await simulate(facts, { extended: true });
  const base = { id: 'fixture', revision: 1, doc: firstDraft(b, facts) };
  base.doc.texts['Origine e habitat'] = 'Nota manuale sintetica conservata.';
  base.doc.seo.title = 'Titolo manuale di prova';
  const original = structuredClone(base);
  const second = await propose(b, facts, base, true);
  if (!second) throw Error('Manca la proposta');
  const accepted = previewAccepted(second, base, true);
  const summarize = async (scenario: string, first: Run, target?: Run) => {
    const sections = await Promise.all(
      marcoHeadings.map((h) => sectionMetrics(h, target && h === long ? target : first)),
    );
    const parts = marcoHeadings.flatMap((h) =>
      paragraphs((target && h === long ? target : first).sheet.texts[h] ?? '')
    );
    const used = new Set(sections.flatMap((s) => s.usedFactIds));
    const received = sections.reduce((n, s) => n + s.modelWords, 0);
    const kept = sections.reduce((n, s) => n + s.keptWords, 0);
    const availableTexts = new Set(first.sources.map((s) => s.text));
    const available = facts.filter((f) => availableTexts.has(f.text));
    return {
      scenario,
      method: 'DETERMINISTIC_FIXTURE',
      simulatedCalls: first.calls + (target?.calls ?? 0),
      coverage: sections.filter((s) => s.keptWords > 0).length,
      longWords: words((target ?? first).sheet.texts[long]),
      modelWords: received,
      keptWords: kept,
      removedWords: received - kept,
      totalModelWordsAcrossPasses: received + (target ? words(first.raw[long]?.text) : 0),
      available: available.length,
      unusedFactIds: available.filter((f) => !used.has(f.id)).map((f) => f.id),
      used: used.size,
      missingKeys: sections.filter((s) => s.providerStatus === 'MISSING_KEY').length,
      empty: sections.filter((s) => s.providerStatus === 'EMPTY_TEXT').length,
      fullRemoval: sections.filter((s) => s.removedScope === 'FULL').length,
      partialRemoval: sections.filter((s) => s.removedScope === 'PARTIAL').length,
      unsupported:
        sections.flatMap((s) => s.issues).filter((i) => i.code === 'UNSUPPORTED_BY_FIXTURE').length,
      unsupportedKept:
        sections.flatMap((s) => s.issues).filter((i) =>
          i.code === 'UNSUPPORTED_BY_FIXTURE' && !i.removed
        ).length,
      repeatedParagraphs: duplicated(parts),
      otherSectionsUnchanged: target ? sameOthers(base.doc, accepted.doc) : 'NOT_MEASURED',
      manualEditsPreserved: target
        ? accepted.doc.texts['Origine e habitat'] === original.doc.texts['Origine e habitat'] &&
          JSON.stringify(accepted.doc.seo) === JSON.stringify(original.doc.seo)
        : 'NOT_MEASURED',
      providerLatency: 'NOT_MEASURED',
      tokenUsage: 'NOT_MEASURED',
      lovableCredits: 'NOT_MEASURED',
      sections,
    };
  };
  return await Promise.all([
    summarize('A', a),
    summarize('B', b),
    summarize('C', c),
    summarize('D', b, second.run),
  ]);
}
if (import.meta.main) console.log(JSON.stringify(await compare(), null, 2));

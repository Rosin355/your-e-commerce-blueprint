import type { MarcoHeading } from './release/supabase/functions/_shared/marco-sheet.ts';
import { generateMarcoSheet, type Run, sentences, words } from './experiment.ts';
import { approved, stressNumber, stressSafety } from './responses.ts';
import { facts, topics } from './yucca.ts';

export async function sectionMetrics(h: MarcoHeading, run: Run) {
  const item = run.raw[h], raw = item?.text.trim() ?? '', kept = run.sheet.texts[h] ?? '';
  const inputWords = words(raw), keptWords = words(kept);
  const detected = new Set(run.sources.map((s) => s.text));
  const documented = facts.filter((f) => detected.has(f.text));
  const available = topics[h].filter((id) => documented.some((f) => f.id === id));
  const cited = new Set(run.sheet.evidence[h] ?? []);
  const citedIds = documented.filter((f) => cited.has(f.text)).map((f) => f.id);
  const used = new Set<string>();
  const issues: { sentence: number; code: string; removed: boolean }[] = [];
  let previousWords = 0;
  let index = 0;
  // Replay *prefixes* with an in-memory value (no gateway) to catch dependent
  // sentences and repeated phrases. Counts come from the full, actual validator.
  const check = async (text: string) =>
    await generateMarcoSheet('Yucca filamentosa', run.rows, h, '', async () => ({
      value: { [h]: { text, atoms: item?.atoms ?? [] } },
      provider: 'lovable',
      model: 'fixture',
      usageTokens: null,
    }));
  for (const match of raw.matchAll(/[^\n]+?(?:[.!?;](?=\s|$)|(?=\n|$))/gu)) {
    const sentence = match[0].trim();
    if (!sentence) continue;
    index++;
    const prefix = raw.slice(0, match.index! + match[0].length);
    const cumulative = await check(prefix);
    const nextWords = words(cumulative.texts[h]);
    const removed = nextWords === previousWords;
    if (!removed && nextWords - previousWords !== words(sentence)) {
      throw Error('Disallineamento nel replay');
    }
    previousWords = nextWords;
    const known = approved.get(sentence);
    const unsupported = sentence === stressNumber || sentence === stressSafety ||
      (known && known.some((id) => !documented.some((f) => f.id === id)));
    if (unsupported) issues.push({ sentence: index, code: 'UNSUPPORTED_BY_FIXTURE', removed });
    else if (!known) issues.push({ sentence: index, code: 'NOT_MEASURED', removed });
    if (known && !unsupported && !removed) { for (const id of known) used.add(id); }
    const single = await check(sentence);
    if (removed || single.warnings[h]) {
      // Only validator-owned messages and sentence positions. Never log the input.
      const reason = removed && single.texts[h]
        ? 'Dipendenza dalla frase precedente esclusa.'
        : single.warnings[h];
      if (reason) issues.push({ sentence: index, code: reason, removed });
    }
  }
  if (previousWords !== keptWords || index !== sentences(raw).length) {
    throw Error('Conteggi incompatibili con il validatore');
  }
  return {
    heading: h,
    state: !raw ? 'MODEL_OMITTED' : keptWords < inputWords ? 'VALIDATOR_REMOVED' : 'CONTENT_PRESERVED',
    providerStatus: !item ? 'MISSING_KEY' : !raw ? 'EMPTY_TEXT' : 'NONEMPTY',
    removedScope: !inputWords || keptWords === inputWords ? 'NONE' : keptWords ? 'PARTIAL' : 'FULL',
    modelWords: inputWords,
    keptWords,
    removedWords: inputWords - keptWords,
    availableFacts: available.length,
    citedFacts: citedIds.length,
    usedFacts: used.size,
    invalidCitations:
      new Set((item?.atoms ?? []).filter((i) => !run.sources.some((s) => s.index === i))).size,
    usedFactIds: [...used],
    omittedRelevantFacts: available.filter((id) => !used.has(id)).length,
    issues,
  };
}

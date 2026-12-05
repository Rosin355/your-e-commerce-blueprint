import { articleVersion } from './admin-ai-revision.ts';
import type { FieldDefinition } from './admin-v2-types.ts';
import { strategyForField, validateSuggestedValue } from './admin-ai-core.ts';
import { missingTopics, PROMPT_VERSION } from './admin-ai-editorial-contract.ts';
import {
  descriptionHeadings,
  type EditorialSection,
  type Heading,
  isHeading,
  renderSections,
} from './admin-ai-sections.ts';
import { analyzeFacts, countEditorialWords, factCoverage, normalize, supportedSentences, unsupportedSection, type SourceFact } from './admin-ai-evidence.ts';

export interface DescriptionIssue {
  section: string;
  code:
    | 'UNSUPPORTED_FACT'
    | 'INCOMPLETE_RESPONSE'
    | 'FORMAT_ERROR'
    | 'EXTRACTIVE_COPY';
  message: string;
  sentence?: number;
}
export interface GenerationAudit {
  words: { generated: number | null; accepted: number; derived: number; final: number };
  partialSections: number;
  // Positions in the returned coverage array, one entry per distinct usable fact.
  filteredFacts: number[];
  unmatchedFacts: number[];
  /** Subset of unmatchedFacts that no raw section cited at all: an omission by the provider, not by the validator. */
  uncitedFacts?: number[];
  citationMode?: 'atom' | 'row';
}

export interface DescriptionRequest {
  productName?: string;
  section?: Heading;
  article?: boolean;
  revision?: import('./admin-ai-revision.ts').EditorialRevision;
  review?: boolean;
}

function copiedFromSource(text: string, facts: string[]) {
  const source = normalize(facts.join(' '));
  const proposal = normalize(text);
  if (source.includes(proposal)) return true;
  const words = proposal.split(/\s+/);
  if (words.length < 25) return false;
  // Adding a heading or a short lead to a pasted paragraph is still extractive.
  const spans = words.slice(0, -5).map((_, i) => words.slice(i, i + 6).join(' '));
  return spans.filter((span) => source.includes(span)).length > spans.length * 0.8;
}

// Only complete positive constructions are eligible. Never salvage a rejected provider section silently.
function completeSupportedHeadings(sections: EditorialSection[], analysis: SourceFact[], title: string) {
  const atoms = analysis.filter(f => !f.exclusion);
  const canAdd = (heading: Heading) => !sections.some(s => s.heading === heading);
  const add = (heading: Heading, text: string, fact: SourceFact) => {
    if (canAdd(heading) && !unsupportedSection(text, [fact])) {
      sections.push({ heading, text, factIndices: [fact.row], ...(fact.atom !== undefined ? { atomIndices: [fact.atom] } : {}), origin: 'derived' });
    }
  };
  if (!title || title.length > 120 || !/^[\p{L}\p{M} ’'-]+$/u.test(title)) return;
  // Cross-sentence restrictions must be reviewed together.
  if (atoms.some(f => /\b(?:non|solo|soltanto|salvo|eccetto|tranne|tuttavia|purché|rettifica|invece)\b/iu.test(f.text))) return;
  for (const fact of atoms) {
    const value = fact.text.replace(/[.;]$/, '').trim();
    if (/^(?:arbusto|albero) (?:sempreverde|caducifoglio)$/iu.test(value)) {
      add('Introduzione', title + ' è un ' + value.toLocaleLowerCase('it') + '.', fact);
    }
    // "<titolo> è una pianta sempreverde da fiore[, originaria …]" or the bare noun phrase.
    const escaped = title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const habit = new RegExp('^(?:(?:la |il )?' + escaped + ' è )?(?:una? )?(pianta (?:sempreverde|perenne)(?: da fiore)?)(?:,? (originari[oa] de(?:gli|i|l|lla|lle) [\\p{L} -]+))?$', 'iu').exec(value);
    if (habit) {
      // Keep identity and provenance in their own headings when both are missing.
      const split = habit[2] && canAdd('Introduzione') && canAdd('Descrizione botanica');
      add('Introduzione', title + ' è una ' + habit[1].toLocaleLowerCase('it') + (habit[2] && !split ? ', ' + habit[2] : '') + '.', fact);
      if (split) add('Descrizione botanica', 'La specie è ' + habit[2] + '.', fact);
    }
    const place = /^originari[oa] (de(?:gli|i|l|lla|lle) [\p{L} -]+)$/iu.exec(value);
    if (place) add('Descrizione botanica', 'La specie è originaria ' + place[1] + '.', fact);
    const soil = /^(?:predilige|preferisce) (un (?:terreno|substrato|suolo) [\p{L} -]+)$/iu.exec(value);
    if (soil) add('Coltivazione e manutenzione', 'Per la coltivazione, ' + title + ' preferisce ' + soil[1] + '.', fact);
  }
}

export function validateEditorialDescription(
  def: FieldDefinition,
  facts: string[],
  raw: unknown,
  request: DescriptionRequest = {},
) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Proposta editoriale strutturata mancante.');
  }
  const data = raw as Record<string, unknown>;
  if (
    !Array.isArray(data.sections) || data.sections.length > descriptionHeadings.length ||
    !Array.isArray(data.missingInformation) ||
    data.missingInformation.some((v) => !(missingTopics as readonly unknown[]).includes(v))
  ) throw new Error('Formato delle sezioni o delle informazioni mancanti non valido.');
  if (request.section && (data.sections.length !== 1 || data.sections[0]?.heading !== request.section)) {
    throw new Error('La risposta non corrisponde alla singola sezione richiesta.');
  }
  const analysis = analyzeFacts(facts);
  const issues: DescriptionIssue[] = [];
  const sections: EditorialSection[] = [];
  const rawSentences: EditorialSection[] = [];
  let generatedWords: number | null = 0;
  let partialSections = 0;
  let citationMode: 'atom' | 'row' = 'row';
  const seen = new Set<Heading>();
  for (const item of data.sections) {
    const { heading, text, factIndices } = item ?? {};
    if (request.article && generatedWords !== null) {
      generatedWords = typeof text === 'string' ? generatedWords + countEditorialWords(text) : null;
    }
    const atomIndices = (item as {atomIndices?: unknown})?.atomIndices;
    // Atom mode (V3 prompt): the provider cites stable atom ids; rows are derived, never trusted.
    const atomMode = request.article && atomIndices !== undefined;
    const validAtoms = atomMode && Array.isArray(atomIndices) && atomIndices.length > 0 &&
      atomIndices.every(i => Number.isInteger(i) && i >= 0 && i < analysis.length);
    const validIndices = atomMode ? validAtoms : Array.isArray(factIndices) && factIndices.length > 0 &&
      factIndices.every(i => Number.isInteger(i) && i >= 0 && i < facts.length);
    if (atomMode) citationMode = 'atom';
    const atoms = validAtoms ? [...new Set(atomIndices as number[])] : undefined;
    const rows = atoms ? [...new Set(atoms.map(i => analysis[i].row))] : factIndices as number[];
    if (request.article && validIndices && isHeading(heading) && typeof text === 'string') {
      for (const sentence of text.split(/(?<=[.!?;])\s+|\n+/).filter(Boolean)) {
        rawSentences.push({heading, text: sentence, factIndices: rows, ...(atoms ? {atomIndices: atoms} : {})});
      }
    }
    if (
      !isHeading(heading) || seen.has(heading) || typeof text !== 'string' || !text.trim() ||
      /[<>]|https?:\/\/|\S+@\S+/i.test(text) || !validIndices
    ) {
      issues.push({
        section: isHeading(heading) ? heading : 'Descrizione',
        code: 'FORMAT_ERROR',
        message: 'Formato non sicuro, titolo duplicato o fonti mancanti.',
      });
      continue;
    }
    if (!request.article) seen.add(heading);
    const cited = atoms ? atoms.map(i => analysis[i]).filter(a => !a.exclusion)
      : analysis.filter((a) => rows.includes(a.row) && (!request.article || !a.exclusion));
    const unsupported = unsupportedSection(text, cited);
    let acceptedText = text.trim();
    if (unsupported) {
      // Full-sheet V3 review: keep each sentence that stands on the cited atoms; a targeted
      // section regeneration stays all-or-nothing because the operator asked for that text.
      const {kept, dropped} = request.article && request.review && !request.section
        ? supportedSentences(text, cited) : {kept: [], dropped: []};
      if (!kept.length) {
        issues.push({section: heading, code: 'UNSUPPORTED_FACT', message: unsupported});
        continue;
      }
      issues.push(...dropped.map(d => ({section: heading, code: 'UNSUPPORTED_FACT' as const, message: d.reason, sentence: d.index + 1})));
      acceptedText = kept.join(' ');
    }
    if (copiedFromSource(acceptedText, facts)) {
      issues.push({
        section: heading,
        code: 'EXTRACTIVE_COPY',
        message: 'Testo copiato integralmente. Rielabora la sezione.',
      });
      continue;
    }
    if (unsupported) partialSections++;
    seen.add(heading);
    sections.push({ heading, text: acceptedText, factIndices: [...new Set<number>(rows)], ...(atoms ? {atomIndices: atoms} : {}) });
  }
  if (!sections.length && (!request.review || request.section)) {
    throw new Error('Nessuna sezione verificabile. ' + issues.map((i) => i.message).join(' '));
  }
  const acceptedCount = sections.length;
  const acceptedWords = sections.reduce((sum, s) => sum + countEditorialWords(s.text), 0);
  if (request.article && request.review && !request.section && sections.length) {
    completeSupportedHeadings(sections, analysis, request.productName ?? '');
    sections.sort((a,b) => descriptionHeadings.indexOf(a.heading) - descriptionHeadings.indexOf(b.heading));
  }
  const coverage = factCoverage(analysis, sections);
  let generationAudit: GenerationAudit | undefined;
  if (request.article) {
    // Raw audit: what the provider wrote and cited, BEFORE the validator. Validation here
    // would move validator rejections into "provider omissions" and inflate them.
    const before = factCoverage(analysis, rawSentences, {validate: false});
    const derivedWords = sections.filter(s => s.origin === 'derived').reduce((n, s) => n + countEditorialWords(s.text), 0);
    const audit: GenerationAudit = {partialSections, words: {generated: generatedWords, accepted: acceptedWords,
      derived: derivedWords, final: acceptedWords + derivedWords}, filteredFacts: [], unmatchedFacts: [], uncitedFacts: [], citationMode};
    const citedByRaw = (f: SourceFact) => rawSentences.some(s => s.atomIndices
      ? f.atom !== undefined && s.atomIndices.includes(f.atom) : s.factIndices.includes(f.row));
    coverage.forEach((f, index) => {
      if (f.status !== 'uncovered' || f.duplicateOf !== undefined) return;
      const recognized = before[index].status === 'included' || before[index].status === 'equivalent';
      (recognized ? audit.filteredFacts : audit.unmatchedFacts).push(index);
      if (!recognized && !citedByRaw(analysis[index])) audit.uncitedFacts!.push(index);
    });
    generationAudit = audit;
  }
  if (!request.section) {
    const omitted = coverage.filter((f) => f.status === 'uncovered');
    if (omitted.length) {
      issues.push({
        section: 'Descrizione',
        code: 'INCOMPLETE_RESPONSE',
        message: omitted.length + ' informazioni da recuperare. Consulta la copertura dei fatti.',
      });
    }
  }
  const strategy = strategyForField(def.key);
  const value = renderSections(sections, def.editor_type === 'richtext');
  if (!strategy || (sections.length && !validateSuggestedValue(def, strategy, value).ok)) {
    throw new Error('Proposta oltre i limiti o incompatibile con il campo.');
  }
  return {
    value,
    ...(generationAudit ? {generationAudit} : {}),
    ...(request.article ? { sectionAudit: {
      received: data.sections.length, accepted: acceptedCount, rejected: data.sections.length - acceptedCount,
      derived: sections.length - acceptedCount,
    }} : {}),
    source: 'model' as const,
    sections,
    coverage,
    promptVersion: request.article ? articleVersion : PROMPT_VERSION,
    descriptionIssues: issues,
    missingInformation: [...new Set(data.missingInformation)] as string[],
  };
}

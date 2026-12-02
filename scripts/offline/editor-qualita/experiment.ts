import { generateMarcoSheet } from './release/supabase/functions/product-admin-ai/marco-sheet.ts';
import { callMarcoProvider } from './release/supabase/functions/product-admin-ai/provider.ts';
import { factsFromText } from './release/supabase/functions/_shared/admin-ai-facts.ts';
import {
  emptyMarcoDocument,
  type MarcoDocument,
  type MarcoHeading,
  suggestMarcoSeo,
} from './release/supabase/functions/_shared/marco-sheet.ts';
import {
  approved,
  fixtureResponse,
  long,
  marcoHeadings,
  type Prompt,
  type Raw,
  type UserInput,
  variant,
} from './responses.ts';
import { type Fact, facts } from './yucca.ts';

export const words = (s = '') => s.trim().split(/\s+/u).filter(Boolean).length;
export const sentences = (s: string) =>
  s.split(/(?<=[.!?;])\s+|\n+/u).map((x) => x.trim()).filter(Boolean);
const normal = (s: string) =>
  s.toLocaleLowerCase('it').normalize('NFC').replace(/[.,;:!?]/gu, ' ').replace(/\s+/gu, ' ').trim();
export const paragraphs = (s: string) => s.split(/\n+/u).map(normal).filter(Boolean);
export function duplicated(items: string[]) {
  return items.length - new Set(items).size;
}
export type Sheet = Awaited<ReturnType<typeof generateMarcoSheet>>;
type SourceInput = UserInput['fonti'];
interface Settings {
  extended?: boolean;
  initial?: Sheet;
  respond?: (p: Prompt) => Raw;
  finish?: string;
}
// Only the transport is replaced. Request building, tool decoding, length error
// and semantic validation execute the pinned release implementation.
export async function simulate(notes: Fact[], settings: Settings = {}) {
  const name = 'Yucca filamentosa';
  const rows = factsFromText(notes.map((f) => f.text).join('\n'), true, 64);
  const target = settings.initial ? long : undefined;
  let raw: Raw = {}, sources: SourceInput = [], calls = 0;
  const sheet = await generateMarcoSheet(
    name,
    rows,
    target,
    settings.initial?.texts[long] ?? '',
    async (base, h) => {
      const data: UserInput = JSON.parse(base.user);
      sources = data.fonti;
      if (settings.initial) data.primaScheda = structuredClone(settings.initial.texts);
      const system = [
        base.system,
        settings.extended || settings.initial ? variant : '',
        settings.initial
          ? 'La prima scheda è contesto. Approfondisci soltanto la descrizione lunga, senza duplicare gli altri paragrafi.'
          : '',
      ].filter(Boolean).join('\n\n');
      return await callMarcoProvider({ system, user: JSON.stringify(data) }, h, {
        apiKey: 'offline-fixture',
        model: 'google/gemini-3-flash-preview',
        timeoutMs: 12000,
        fetchImpl: async (_url, init) => {
          calls++;
          const body = JSON.parse(String(init?.body));
          if (
            body.temperature !== 0.2 || body.max_tokens !== 2000 ||
            body.tool_choice.function.name !== 'propose_marco_sheet' ||
            JSON.stringify(body.tools[0].function.parameters.properties.suggested_value.required) !==
              JSON.stringify(h ? [h] : marcoHeadings)
          ) {
            throw Error('Contratto del gateway inatteso');
          }
          raw = (settings.respond ?? fixtureResponse)({
            system: body.messages[0].content,
            user: body.messages[1].content,
          });
          return Response.json({
            model: body.model,
            choices: [{
              finish_reason: settings.finish ?? 'tool_calls',
              message: {
                tool_calls: [{
                  function: {
                    name: 'propose_marco_sheet',
                    arguments: JSON.stringify({ suggested_value: raw }),
                  },
                }],
              },
            }],
          });
        },
      });
    },
  );
  return { sheet, raw, sources, rows, calls };
}
export type Run = Awaited<ReturnType<typeof simulate>>;

export function firstDraft(run: Run, notes: Fact[]): MarcoDocument {
  const doc = emptyMarcoDocument('Yucca filamentosa', notes.map((f) => f.text).join('\n'));
  return { ...doc, ...structuredClone(run.sheet), seo: suggestMarcoSeo(doc.name, run.sheet.texts) };
}

export interface Draft {
  id: string;
  revision: number;
  doc: MarcoDocument;
}
interface Proposal {
  base: Draft;
  run: Run;
}
// The caller must pass the first run, never silently regenerate it. A modified
// long section is protected even when the change predates the request.
export async function propose(
  initial: Run,
  notes: Fact[],
  draft: Draft,
  enabled: boolean,
  respond = fixtureResponse,
): Promise<Proposal | undefined> {
  if (!enabled) return;
  if (
    draft.doc.name !== 'Yucca filamentosa' || draft.doc.notes !== notes.map((f) => f.text).join('\n') ||
    draft.doc.texts[long] !== initial.sheet.texts[long]
  ) throw Error('BASE_CHANGED');
  if (JSON.stringify(factsFromText(draft.doc.notes, true, 64)) !== JSON.stringify(initial.rows)) {
    throw Error('SOURCES_CHANGED');
  }
  const base = structuredClone(draft);
  const run = await simulate(notes, { initial: initial.sheet, respond });
  if (JSON.stringify(run.sources) !== JSON.stringify(initial.sources)) throw Error('SOURCES_CHANGED');
  return { base, run };
}

// Closed fixture oracle: approve only pre-annotated sentences whose individual
// facts are documented AND cited. It makes no claim to judge real model prose.
export function previewAccepted(proposal: Proposal, current: Draft, confirmed: boolean): Draft {
  if (!confirmed) return current;
  const { base, run } = proposal;
  if (JSON.stringify(base) !== JSON.stringify(current)) throw Error('DRAFT_CHANGED');
  const h: MarcoHeading = long;
  const revised = run.sheet.texts[h] ?? '';
  if (
    !revised.trim() || words(revised) !== words(run.raw[h]?.text) ||
    Object.keys(run.raw).some((k) => k !== h)
  ) throw Error('PARTIAL_OR_INVALID');
  const citations = new Set(run.sheet.evidence[h] ?? []);
  const citedIndexes = new Set(run.sheet.citations[h] ?? []);
  if (!run.raw[h]?.atoms.every((id) => citedIndexes.has(id))) throw Error('INVALID_CITATIONS');
  const availableFacts = new Set(facts.filter((f) => citations.has(f.text)).map((f) => f.id));
  for (const sentence of sentences(revised)) {
    const ids = approved.get(sentence);
    if (!ids?.length || ids.some((id) => !availableFacts.has(id))) throw Error('UNSUPPORTED_CLAIM');
  }
  const next = paragraphs(revised);
  const other = new Set(
    marcoHeadings.filter((k) => k !== h).flatMap((k) => paragraphs(current.doc.texts[k] ?? '')),
  );
  if (duplicated(next) || duplicated(sentences(revised).map(normal)) || next.some((p) => other.has(p))) {
    throw Error('DUPLICATE');
  }
  const result = structuredClone(current);
  for (const key of ['texts', 'generated', 'warnings'] as const) {
    delete result.doc[key][h];
    if (run.sheet[key][h] !== undefined) result.doc[key][h] = run.sheet[key][h];
  }
  result.doc.citations = { ...result.doc.citations, [h]: run.sheet.citations[h] };
  result.doc.evidence = { ...result.doc.evidence, [h]: run.sheet.evidence[h] };
  // This is an in-memory preview. The saved version and SEO stay untouched.
  return result;
}

export { generateMarcoSheet };

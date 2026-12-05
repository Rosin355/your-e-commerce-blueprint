import { facts } from './yucca.ts';
import { fixtureResponse, marcoHeadings, type UserInput, variant } from './responses.ts';
import { factsFromText } from './release/supabase/functions/_shared/admin-ai-facts.ts';
import { generateMarcoSheet } from './release/supabase/functions/product-admin-ai/marco-sheet.ts';
import { callMarcoProvider } from './release/supabase/functions/product-admin-ai/provider.ts';

export const model = 'google/gemini-3-flash-preview';
export const endpoint = 'https://ai.gateway.lovable.dev/v1/chat/completions';
export const base = '62680d61134d816e195525f5d3222dd681e4c07d';
export const arms = ['B', 'C'] as const;
export type Arm = typeof arms[number];
export const name = 'Yucca filamentosa';
export const rows = factsFromText(facts.map((f) => f.text).join('\n'), true, 64);
export const timeoutMs = 12000;
export const options = { model, maxOutput: 2000, timeoutMs, apiKey: 'offline-transport' };
export const encode = JSON.stringify;
export async function digest(value: string | Uint8Array<ArrayBuffer>) {
  const bytes = typeof value === 'string' ? new TextEncoder().encode(value) : value;
  return Array.from(
    new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)),
    (b) => b.toString(16).padStart(2, '0'),
  ).join('');
}
export function requireThat(value: unknown, code: string): asserts value {
  if (!value) throw Error(code);
}
export function mockEnvelope(value: unknown) {
  return {
    model,
    choices: [{
      finish_reason: 'tool_calls',
      message: {
        tool_calls: [{
          function: {
            name: 'propose_marco_sheet',
            arguments: encode({ suggested_value: value }),
          },
        }],
      },
    }],
  };
}
async function capture(arm: Arm) {
  let serialized = '';
  await generateMarcoSheet(name, rows, undefined, '', async (prompt, target) => {
    const system = arm === 'C' ? prompt.system + '\n\n' + variant : prompt.system;
    return await callMarcoProvider({ ...prompt, system }, target, {
      ...options,
      fetchImpl: async (url, init) => {
        requireThat(url === endpoint && typeof init?.body === 'string', 'REQUEST_CONTRACT');
        serialized = init.body;
        return Response.json(mockEnvelope(fixtureResponse({ ...prompt, system })));
      },
    });
  });
  return serialized;
}
export async function plan() {
  const B = await capture('B'), C = await capture('C');
  const b = JSON.parse(B), c = JSON.parse(C);
  requireThat(
    b.model === model && b.max_tokens === 2000 && b.temperature === 0.2 && b.messages.length === 2,
    'PARAMETERS',
  );
  requireThat(
    b.messages[0].role === 'system' && b.messages[1].role === 'user' &&
      b.tool_choice.function.name === 'propose_marco_sheet',
    'CONTRACT',
  );
  const input: UserInput = JSON.parse(b.messages[1].content);
  requireThat(
    input.fonti.length === 28 && input.fonti.every((s, i) => s.text === facts[i].text) &&
      encode(input.sezioni) === encode(marcoHeadings) && input.versionePrecedente === '',
    'SOURCES_OR_HEADINGS',
  );
  b.messages[0].content += '\n\n' + variant;
  requireThat(encode(b) === encode(c), 'UNEXPECTED_BC_DIFFERENCE');
  const manifest = {
    base,
    model,
    datasetSha256: await digest(encode(facts)),
    B: await digest(B),
    C: await digest(C),
  };
  return { bodies: { B, C }, manifest };
}
export type Plan = Awaited<ReturnType<typeof plan>>;
export { callMarcoProvider, facts, generateMarcoSheet, marcoHeadings };

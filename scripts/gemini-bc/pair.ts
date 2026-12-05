import {
  type Arm,
  arms,
  callMarcoProvider,
  endpoint,
  facts,
  generateMarcoSheet,
  marcoHeadings,
  model,
  name,
  options,
  type Plan,
  requireThat,
  rows,
  timeoutMs,
} from './contract.ts';

const words = (s = '') => s.trim().split(/\s+/u).filter(Boolean).length;
export type Transport = (body: string, key: string, signal: AbortSignal) => Promise<Response>;
export const gateway: Transport = (body, key, signal) =>
  fetch(endpoint, {
    method: 'POST',
    redirect: 'error',
    signal,
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body,
  });

export async function attempt(body: string, key: string, send: Transport, deadline = timeoutMs) {
  const started = performance.now(), signal = AbortSignal.timeout(deadline);
  const data = {
    status: 'INCONCLUSIVE',
    rawGatewayBody: null as string | null,
    httpStatus: null as number | null,
    receipt: {
      startedUtc: new Date().toISOString(),
      latencyMs: 0,
      requestId: null as string | null,
      reportedModel: null as string | null,
      finishReason: null as string | null,
      inputTokens: null as number | null,
      outputTokens: null as number | null,
      actualLovableCredits: null as number | null,
    },
    totals: null as {
      rawWords: number;
      keptWords: number;
      removedWords: number;
      missingKeys: number;
      emptyAtProvider: number;
      emptyAfterValidation: number;
    } | null,
    sections: [] as {
      heading: string;
      presence: string;
      raw: string;
      kept: string;
      rawWords: number;
      keptWords: number;
      removedWords: number;
      citedFactIds: string[];
      warning: string | null;
    }[],
  };
  let response: Response;
  try {
    response = await send(body, key, signal);
    data.httpStatus = response.status;
    data.receipt.requestId = response.headers.get('x-request-id');
    data.rawGatewayBody = await response.text();
  } catch {
    data.status = signal.aborted ? 'TIMEOUT' : 'TRANSPORT_ERROR';
    return data;
  } finally {
    data.receipt.latencyMs = Math.round(performance.now() - started);
  }
  let payload;
  try {
    payload = JSON.parse(data.rawGatewayBody);
  } catch {
    data.status = response.ok ? 'INVALID_JSON' : 'HTTP_ERROR';
    return data;
  }
  const val = (v: unknown) => typeof v === 'string' ? v : null;
  const tokens = (v: unknown) => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 ? v : null;
  const choice = payload?.choices?.[0];
  Object.assign(data.receipt, {
    requestId: data.receipt.requestId ?? val(payload?.id),
    reportedModel: val(payload?.model),
    finishReason: val(choice?.finish_reason),
    inputTokens: tokens(payload?.usage?.prompt_tokens),
    outputTokens: tokens(payload?.usage?.completion_tokens),
  });
  if (!response.ok) {
    data.status = 'HTTP_ERROR';
    return data;
  }
  if (data.receipt.finishReason === 'length') {
    data.status = 'TRUNCATED';
    return data;
  }
  if (
    !['tool_calls', 'stop'].includes(data.receipt.finishReason ?? '') || payload?.choices?.length !== 1
  ) {
    data.status = 'INVALID_COMPLETION';
    return data;
  }
  if (data.receipt.reportedModel !== model) {
    data.status = 'MODEL_UNVERIFIED';
    return data;
  }
  try {
    const input = JSON.parse(JSON.parse(body).messages[1].content);
    const args = JSON.parse(choice.message.tool_calls[0].function.arguments);
    requireThat(
      Object.keys(args).length === 1 && args.suggested_value && typeof args.suggested_value === 'object',
      'TOOL',
    );
    const raw = args.suggested_value;
    const sheet = await generateMarcoSheet(
      name,
      rows,
      undefined,
      '',
      async (prompt, h) =>
        await callMarcoProvider(prompt, h, {
          ...options,
          fetchImpl: () => Promise.resolve(Response.json(payload)),
        }),
    );
    let complete = true;
    for (const heading of marcoHeadings) {
      const row = raw[heading],
        received = sheet.generated[heading] ?? '',
        kept = sheet.texts[heading] ?? '';
      if (
        !row || !Array.isArray(row.atoms) || !row.atoms.every((x: unknown) =>
          Number.isInteger(x) &&
          input.fonti.some((f: { index: number }) => f.index === x)
        )
      ) complete = false;
      const evidence = new Set(sheet.evidence[heading] ?? []);
      data.sections.push({
        heading,
        presence: !Object.hasOwn(raw, heading)
          ? 'MISSING_KEY'
          : !row
          ? 'INVALID_SECTION'
          : !received
          ? 'EMPTY_TEXT'
          : 'NONEMPTY',
        raw: received,
        kept,
        rawWords: words(received),
        keptWords: words(kept),
        removedWords: words(received) - words(kept),
        citedFactIds: facts.filter((f) => evidence.has(f.text)).map((f) => f.id),
        warning: sheet.warnings[heading] ?? null,
      });
    }
    const rawWords = data.sections.reduce((sum, s) => sum + s.rawWords, 0);
    const keptWords = data.sections.reduce((sum, s) => sum + s.keptWords, 0);
    data.totals = {
      rawWords,
      keptWords,
      removedWords: rawWords - keptWords,
      missingKeys: data.sections.filter((s) => s.presence === 'MISSING_KEY').length,
      emptyAtProvider: data.sections.filter((s) => s.presence === 'EMPTY_TEXT').length,
      emptyAfterValidation: data.sections.filter((s) => !s.keptWords).length,
    };
    data.status = complete ? 'OK' : 'PARTIAL_OR_INVALID_SCHEMA';
  } catch {
    data.status = 'INVALID_PROPOSAL';
  }
  return data;
}
export type Attempt = Awaited<ReturnType<typeof attempt>>;

// Persist reservation *before* dispatch. Any uncertainty consumes the attempt.
export async function runPair(
  plan: Plan,
  key: string,
  send: Transport,
  validUntil: number,
  reserve: (arm: Arm) => Promise<void>,
  save: (arm: Arm, result: Attempt) => Promise<void>,
) {
  const results: Partial<Record<Arm, Attempt>> = {};
  for (const arm of arms) {
    requireThat(Date.now() + timeoutMs < validUntil, 'EXPIRED');
    await reserve(arm);
    const result = await attempt(plan.bodies[arm], key, send);
    await save(arm, result);
    results[arm] = result;
    if (result.status !== 'OK') break;
  }
  return results;
}

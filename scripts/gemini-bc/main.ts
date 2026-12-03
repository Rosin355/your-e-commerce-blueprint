import { sources } from './yucca.ts';
import { type Arm, arms, digest, facts, type Plan, plan, requireThat } from './contract.ts';
import { checkGate, template } from './gate.ts';
import { type Attempt, gateway, runPair, type Transport } from './pair.ts';
import { blankReview, tally } from './review.ts';

const fresh = (path: string, value: unknown) =>
  Deno.writeTextFile(path, JSON.stringify(value, null, 2) + '\n', { createNew: true, mode: 0o600 });
async function regular(file: string) {
  const stat = await Deno.lstat(file);
  requireThat(
    stat.isFile && !stat.isSymlink && stat.mode !== null && (stat.mode & 0o077) === 0,
    'PRIVATE_FILE',
  );
  return await Deno.readFile(file);
}
const read = async (file: string) => new TextDecoder().decode(await regular(file));
const json = async (file: string) => JSON.parse(await read(file));

async function privateDir(path: string) {
  const stat = await Deno.lstat(path);
  requireThat(
    stat.isDirectory && !stat.isSymlink && stat.mode !== null && (stat.mode & 0o077) === 0,
    'PRIVATE_DIRECTORY',
  );
}
async function initialize(dir: string, p: Plan) {
  try {
    await Deno.mkdir(dir, { mode: 0o700 });
  } catch (e) {
    if (!(e instanceof Deno.errors.AlreadyExists)) throw e;
  }
  await privateDir(dir);
  await fresh(dir + '/approval.json', template(p));
}
async function unused(run: string) {
  try {
    await Deno.lstat(run);
  } catch (e) {
    if (e instanceof Deno.errors.NotFound) return;
    throw e;
  }
  throw Error('PAIR_ALREADY_RESERVED');
}
async function blindPacket(run: string) {
  const B: Attempt = await json(run + '/B.json'), C: Attempt = await json(run + '/C.json');
  requireThat(B.status === 'OK' && C.status === 'OK', 'INCONCLUSIVE_NO_RETRY');
  const result = { B, C };
  const blind = run + '/blind';
  try {
    await privateDir(blind);
    return;
  } catch (e) {
    if (!(e instanceof Deno.errors.NotFound)) throw e;
  }
  const order: Arm[] = crypto.getRandomValues(new Uint8Array(1))[0] % 2 ? ['B', 'C'] : ['C', 'B'];
  try {
    await fresh(run + '/key.json', { X: order[0], Y: order[1] });
  } catch (e) {
    if (!(e instanceof Deno.errors.AlreadyExists)) throw e;
  }
  const key = await json(run + '/key.json');
  requireThat(arms.includes(key.X) && arms.includes(key.Y) && key.X !== key.Y, 'INVALID_BLIND_KEY');
  const staged = await Deno.makeTempDir({ dir: run, prefix: '.blind-' });
  await fresh(
    staged + '/sources.json',
    facts.map(({ id, text, source }) => ({ id, text, source, reference: sources[source][1] })),
  );
  for (const label of ['X', 'Y']) {
    const r = result[key[label] as Arm];
    await Deno.writeTextFile(
      staged + '/' + label + '.txt',
      r.sections.map((s) => s.heading + '\n' + s.kept).join('\n\n'),
      { createNew: true, mode: 0o600 },
    );
    await fresh(staged + '/' + label + '-review.json', blankReview(r));
  }
  await Deno.rename(staged, blind);
}
export async function main(
  args: string[] = Deno.args,
  send: Transport = gateway,
  credential = () => Deno.env.get('OG_YUCCA_BC_GATEWAY_KEY') ?? '',
) {
  const [mode, dir, ownerDigest] = args;
  const run = dir + '/run';
  const p = await plan();
  if (mode === 'plan') {
    console.log(JSON.stringify({ ...p.manifest, realCalls: 0 }, null, 2));
    return;
  }
  if (mode === 'init') {
    await initialize(dir, p);
    return;
  }
  if (mode === 'credential-id') {
    const key = credential();
    requireThat(key.trim(), 'DEDICATED_CREDENTIAL');
    console.log(await digest(key));
    return;
  }
  await privateDir(dir);
  if (mode === 'preflight' || mode === 'run-bc') {
    await unused(run);
    const key = credential();
    const consent = await checkGate(
      p,
      await read(dir + '/approval.json'),
      ownerDigest ?? '',
      await regular(dir + '/billing-evidence'),
      key,
    );
    if (mode === 'preflight') {
      console.log('PREFLIGHT_OK · 0 chiamate');
      return;
    }
    // Atomic, persistent reservation shared by concurrent/restarted processes.
    await Deno.mkdir(run, { mode: 0o700 });
    await fresh(run + '/authorization.json', {
      digest: ownerDigest,
      manifest: p.manifest,
      approvedCents: consent.approvedCents,
    });
    const result = await runPair(
      p,
      key,
      send,
      Date.parse(consent.validUntilUtc),
      async (arm) => await fresh(run + '/' + arm + '-reserved.json', { utc: new Date().toISOString() }),
      async (arm, r) => {
        await fresh(run + '/' + arm + '.json', r);
        await fresh(run + '/' + arm + '-billing.json', {
          requestId: r.receipt.requestId,
          utc: r.receipt.startedUtc,
          actualLovableCredits: null,
          evidenceRef: null,
        });
      },
    );
    if (!result.B || !result.C || result.B.status !== 'OK' || result.C.status !== 'OK') {
      throw Error('INCONCLUSIVE_NO_RETRY');
    }
    await blindPacket(run);
    console.log('PAIR_COMPLETE · schede X/Y private');
    return;
  }
  await privateDir(run);
  if (mode === 'blind') {
    await blindPacket(run);
    return;
  }
  if (mode === 'reconcile') {
    const charges = [];
    for (const arm of arms) {
      let attempt: Attempt;
      try {
        attempt = await json(run + '/' + arm + '.json');
      } catch (e) {
        if (!(e instanceof Deno.errors.NotFound)) throw e;
        try {
          await Deno.lstat(run + '/' + arm + '-reserved.json');
          charges.push({ arm, credits: null });
        } catch (missing) {
          if (!(missing instanceof Deno.errors.NotFound)) throw missing;
        }
        continue;
      }
      const b = await json(run + '/' + arm + '-billing.json');
      requireThat(
        b.requestId === attempt.receipt.requestId && b.utc === attempt.receipt.startedUtc,
        'BILLING_MISMATCH',
      );
      requireThat(
        b.actualLovableCredits === null || (Number.isFinite(b.actualLovableCredits) &&
          b.actualLovableCredits >= 0 && typeof b.evidenceRef === 'string' && b.evidenceRef.trim()),
        'CREDIT_EVIDENCE',
      );
      charges.push({ arm, credits: b.actualLovableCredits });
    }
    const billing = {
      charges,
      totalActualLovableCredits: charges.length && charges.every((v) => v.credits !== null)
        ? charges.reduce((n, v) => n + v.credits, 0)
        : null,
    };
    console.log(JSON.stringify(billing));
    return billing;
  }
  requireThat(mode === 'score', 'UNKNOWN_MODE');
  const key = await json(run + '/key.json');
  requireThat(key.X !== key.Y, 'INVALID_BLIND_KEY');
  await privateDir(run + '/blind');
  const results: Record<string, unknown> = {};
  for (const label of ['X', 'Y']) {
    requireThat(arms.includes(key[label]), 'INVALID_BLIND_KEY');
    results[label] = tally(
      await json(run + '/' + key[label] + '.json'),
      await json(run + '/blind/' + label + '-review.json'),
    );
  }
  await fresh(run + '/scores.json', results);
  console.log('REVIEW_COMPLETE');
}
if (import.meta.main) {
  try {
    await main();
  } catch (e) {
    const detail = e instanceof Error && /^[A-Z][A-Z_]+$/.test(e.message)
      ? e.message
      : e instanceof Deno.errors.AlreadyExists
      ? 'ALREADY_EXISTS'
      : e instanceof Deno.errors.NotFound
      ? 'MISSING_PRIVATE_FILE'
      : 'CHECK_FAILED';
    console.error('BLOCKED · ' + detail);
    Deno.exitCode = 1;
  }
}

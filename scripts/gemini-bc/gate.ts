import { digest, type Plan, requireThat } from './contract.ts';

// Ceiling proposed to the owner, in EUR cents for the whole experiment.
export const ceiling = 100;
export function template(plan: Plan) {
  return {
    ...plan.manifest,
    authorization: 'PENDING',
    authorizationRef: '',
    botanicalApprovalRef: '',
    currency: 'EUR',
    approvedCents: 0,
    credentialSha256: '',
    validUntilUtc: '',
    bindingEvidenceSha256: '',
    maximumAllInCents: { B: null as number | null, C: null as number | null },
    evidenceVerifiedBy: '',
    scope: '',
    singleStation: false,
  };
}
export type Consent = ReturnType<typeof template>;
export async function checkGate(
  plan: Plan,
  consentBytes: string,
  approvedDigest: string,
  evidence: Uint8Array<ArrayBuffer>,
  key: string,
  now = Date.now(),
) {
  requireThat(
    /^[a-f0-9]{64}$/.test(approvedDigest) && await digest(consentBytes) === approvedDigest,
    'APPROVAL_DIGEST',
  );
  const g: Consent = JSON.parse(consentBytes);
  for (const [k, v] of Object.entries(plan.manifest)) {
    requireThat(g[k as keyof Consent] === v, 'MANIFEST');
  }
  requireThat(
    g.authorization === 'ONE_BC_PAIR_NO_RETRY' && g.singleStation === true &&
      [g.authorizationRef, g.botanicalApprovalRef, g.evidenceVerifiedBy].every((v) =>
        typeof v === 'string' && v.trim().length > 0
      ),
    'APPROVAL',
  );
  const expiry = Date.parse(g.validUntilUtc);
  requireThat(
    typeof g.validUntilUtc === 'string' && g.validUntilUtc.endsWith('Z') && expiry > now + 2 * 12000,
    'EXPIRED',
  );
  requireThat(
    g.currency === 'EUR' && Number.isSafeInteger(g.approvedCents) &&
      g.approvedCents > 0 && g.approvedCents <= ceiling,
    'BUDGET',
  );
  const bounds = [g.maximumAllInCents?.B, g.maximumAllInCents?.C];
  requireThat(
    bounds.every((n) => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0 && n <= ceiling) &&
      bounds.reduce<number>((a, n) => a + (n ?? 0), 0) <= g.approvedCents,
    'NO_BINDING_MAXIMUM',
  );
  requireThat(
    g.scope === 'EXACT_REQUESTS_INCLUDING_ERRORS_TIMEOUT_FEES_TAX_FX' &&
      evidence.length > 0 && await digest(evidence) === g.bindingEvidenceSha256,
    'BILLING_EVIDENCE',
  );
  requireThat(!!key.trim() && await digest(key) === g.credentialSha256, 'DEDICATED_CREDENTIAL');
  return g;
}

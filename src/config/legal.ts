/** Only verified, publishable destinations belong in public navigation.
 * Unavailable policies reserve their paths without publishing a page or draft.
 * Approval/provenance and the activation checklist live in docs/legal/.
 */
type LegalPolicy = {
  path: string;
  label: string;
} & (
  | { publication: "external"; href: string }
  | { publication: "unavailable"; href?: never }
);

export const CONTACT_PATH = "/contatti";
export const CONTACT_EMAIL = "info@onlinegarden.it";
export const CONTACT_EMAIL_HREF = `mailto:${CONTACT_EMAIL}`;

// Shopify Admin read-only verification: 2026-11-01. Keep Shopify as source of truth.
export const PRIVACY_POLICY = {
  path: "/privacy-policy",
  label: "Privacy Policy",
  publication: "external",
  href: "https://checkout.shopify.com/102600966484/policies/56892817748.html?locale=it",
} as const satisfies LegalPolicy;

// Le condizioni candidate sono consultabili solo su questa preview e in sviluppo locale.
const previewHost = "id-preview--95cad199-55fd-4870-9d5c-a2653edf88f5.lovable.app";
export const legalPreviewEnabled = typeof window !== "undefined" && (
  window.location.hostname === previewHost ||
  (import.meta.env.DEV && ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname))
);

export const SALES_TERMS_PATH = "/termini-e-condizioni";
export const candidatePolicies = [
  { path: SALES_TERMS_PATH, label: "Termini e condizioni di vendita" },
  { path: "/reso-e-rimborsi", label: "Resi e rimborsi" },
  { path: "/spedizioni", label: "Spedizioni" },
] as const;

export const PUBLIC_LEGAL_LINKS = [
  { ...PRIVACY_POLICY, href: legalPreviewEnabled ? PRIVACY_POLICY.path : PRIVACY_POLICY.href },
  ...(legalPreviewEnabled ? candidatePolicies.map(policy => ({ ...policy, href: policy.path })) : []),
];

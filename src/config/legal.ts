export const CONTACT_PATH = "/contatti";
export const CONTACT_EMAIL = "info@onlinegarden.it";
export const CONTACT_EMAIL_HREF = `mailto:${CONTACT_EMAIL}`;

export const PRIVACY_POLICY = { path: "/privacy-policy", label: "Privacy Policy" } as const;

export const SALES_TERMS_PATH = "/termini-e-condizioni";
export const documentPolicies = [
  { path: SALES_TERMS_PATH, label: "Termini e condizioni di vendita" },
  { path: "/reso-e-rimborsi", label: "Resi e rimborsi" },
  { path: "/spedizioni", label: "Spedizioni" },
  { path: "/cookie-policy", label: "Cookie Policy" },
] as const;

export const PUBLIC_LEGAL_LINKS = [PRIVACY_POLICY, ...documentPolicies].map(policy => ({ ...policy, href: policy.path }));

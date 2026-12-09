import { useQuery } from '@tanstack/react-query';
import { SHOPIFY_STORE_PERMANENT_DOMAIN, storefrontApiRequest } from './shopify';

type PaymentSettings = { acceptedCardBrands: string[]; supportedDigitalWallets: string[] };
type Logo = { file: string; label: string };
export type KlarnaVerification =
  | { status: 'VERIFIED_ENABLED'; logo: Logo }
  | { status: 'UNKNOWN' | 'VERIFIED_DISABLED' };

const cards = new Map([
  ['VISA', { file: 'visa', label: 'Visa' }],
  ['MASTERCARD', { file: 'master', label: 'Mastercard' }],
  ['AMERICAN_EXPRESS', { file: 'american_express', label: 'American Express' }],
]);
const wallets = new Map([
  ['APPLE_PAY', { file: 'apple_pay', label: 'Apple Pay' }],
  ['GOOGLE_PAY', { file: 'google_pay', label: 'Google Pay' }],
  ['SHOPIFY_PAY', { file: 'shopify_pay', label: 'Shop Pay' }],
]);

export function paymentLogos(settings: PaymentSettings, klarna: KlarnaVerification): Logo[] {
  const logos = [...cards].filter(([key]) => settings.acceptedCardBrands.includes(key))
    .concat([...wallets].filter(([key]) => settings.supportedDigitalWallets.includes(key)))
    .map(([, logo]) => logo);
  if (klarna.status === 'VERIFIED_ENABLED') logos.push(klarna.logo);
  return logos;
}

// Storefront del 9 dicembre 2026. La configurazione di un negozio non vale per altri domini.
const baseline: PaymentSettings = SHOPIFY_STORE_PERMANENT_DOMAIN === 'ecom-blueprint-gen-6ud1s.myshopify.com'
  ? { acceptedCardBrands: ['VISA', 'MASTERCARD', 'AMERICAN_EXPRESS'], supportedDigitalWallets: ['APPLE_PAY', 'GOOGLE_PAY', 'SHOPIFY_PAY'] }
  : { acceptedCardBrands: [], supportedDigitalWallets: [] };

const cacheKey = `og:payment-settings:v1:${SHOPIFY_STORE_PERMANENT_DOMAIN}`;

function isSettings(value: unknown): value is PaymentSettings {
  if (!value || typeof value !== 'object') return false;
  const lists = value as Partial<PaymentSettings>;
  return [lists.acceptedCardBrands, lists.supportedDigitalWallets].every(
    list => Array.isArray(list) && list.every(entry => typeof entry === 'string'),
  );
}

function lastVerified(): PaymentSettings {
  try {
    const cached: unknown = JSON.parse(sessionStorage.getItem(cacheKey) ?? 'null');
    if (isSettings(cached)) return cached;
  } catch { /* La cache è facoltativa anche in navigazione privata. */ }
  return baseline;
}

export function usePaymentLogos() {
  const { data } = useQuery({
    queryKey: ['shop-payment-settings', SHOPIFY_STORE_PERMANENT_DOMAIN],
    initialData: lastVerified,
    initialDataUpdatedAt: 0,
    staleTime: 60 * 60 * 1000,
    gcTime: Infinity,
    retry: false,
    queryFn: async (): Promise<PaymentSettings> => {
      const response = await storefrontApiRequest('query FooterPaymentSettings { shop { paymentSettings { acceptedCardBrands supportedDigitalWallets } } }');
      const settings = response?.data?.shop?.paymentSettings;
      if (!isSettings(settings)) {
        throw new Error('Configurazione pagamenti Shopify incompleta');
      }
      try { sessionStorage.setItem(cacheKey, JSON.stringify(settings)); }
      catch { /* React Query conserva il risultato anche senza storage. */ }
      return settings;
    },
  });
  return paymentLogos(data, { status: 'UNKNOWN' });
}

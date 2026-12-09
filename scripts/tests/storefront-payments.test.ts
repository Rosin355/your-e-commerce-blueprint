import test from 'node:test';
import assert from 'node:assert/strict';
import { paymentLogos } from '../../src/lib/storefrontPayments';
const settings = { acceptedCardBrands:['VISA','UNKNOWN','VISA'], supportedDigitalWallets:['APPLE_PAY','KLARNA'] };
for (const status of ['UNKNOWN','VERIFIED_DISABLED','VERIFIED_ENABLED'] as const) {
  test('Il logo Klarna dipende dalla verifica separata · '+status, () => {
    const verification = status === 'VERIFIED_ENABLED' ? {status,logo:{file:'klarna',label:'Klarna'}} : {status};
    const labels = paymentLogos(settings,verification).map(logo=>logo.label);
    assert.deepEqual(labels, status === 'VERIFIED_ENABLED' ? ['Visa','Apple Pay','Klarna'] : ['Visa','Apple Pay']);
  });
}

import { expect, test } from '@playwright/test';
import { emptyMarcoDocument } from '../../supabase/functions/_shared/marco-sheet';

const id = 'b998f5bb-e9d4-4d53-a448-7a5129f91ddc';
const gid = 'gid://shopify/Product/16064564724052';

test('revisione pronta torna allo stesso prodotto, trasferisce solo testi approvati e non invia Shopify', async ({ page }) => {
  let document = emptyMarcoDocument('Yucca gloriosa');
  document.generated.Temperature = 'Proposta non approvata: trenta gradi.';
  let revision = 1, state = 'review', value = '<p>Testo catalogo precedente.</p>', version = 1;
  const calls: string[] = [];
  await page.addInitScript(() => localStorage.setItem('sb-127-auth-token', JSON.stringify({
    access_token: 'synthetic-token', refresh_token: 'synthetic', token_type: 'bearer',
    expires_at: Date.now() / 1000 + 3600, user: { id: 'synthetic-editor', aud: 'authenticated' },
  })));
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.hostname !== '127.0.0.1') return route.abort();
    if (url.pathname.startsWith('/rest/v1/')) return route.fulfill({ json: [] });
    if (url.pathname.endsWith('/woo-customer-archive')) return route.fulfill({ json: false });
    if (!url.pathname.startsWith('/functions/v1/')) return route.continue();
    const input = route.request().postDataJSON();
    calls.push(input.action);
    const reply = (data: object) => route.fulfill({ json: { ok: true, ...data } });
    if (input.productId) expect(input.productId).toBe(id);
    switch (input.action) {
      case 'get_admin_context': return reply({ roles: ['editor'], ordinaryCatalog: true,
        canWrite: true, canSync: true, canUseAi: false, supportsMarcoPdpFields: true,
        editableFieldKeys: ['description'], lifecycleActions: [] });
      case 'get_ai_suggestions': return reply({ suggestions: [] });
      case 'get_product_operations': return reply({ operations: [] });
      case 'get_catalog_lifecycle_receipt': return reply({ receipt: null });
      case 'get_product': return reply({
        product: { productId: id, sku: 'FIXTURE-YUCCA', entityType: 'simple', isActive: true },
        history: [], shopifyLive: { available: true, mapped: true, identityVerified: true,
          productId: gid, publicationStatus: 'ACTIVE', handle: 'yucca-gloriosa', siteVisible: true },
        sections: [{ key: 'content', label: 'Testi', fields: [
          { key: 'title', value: 'Yucca gloriosa', capabilities: {} },
          { key: 'description', label: 'Descrizione', value, version, aiAllowed: true,
            editorType: 'richtext', dataType: 'text', validationRules: {}, sourceState: 'original_absent',
            reviewStatus: 'approved', origin: 'manual', syncState: version > 1 ? 'PENDING_SYNC' : 'SYNCED',
            shopifySyncAllowed: true, shopifySyncSupported: true, shopifyDestination: 'product.descriptionHtml',
            shopifyBaselineHash: 'fixture-hash', shopifyLiveValue: '<p>Testo catalogo precedente.</p>',
            capabilities: { currentValueExists: true, canUpdate: true, canSuggestAi: false } },
        ] }],
      });
      case 'marco_open': return reply({ row: { document, revision, state }, history: [], original: '' });
      case 'marco_save':
        expect(input.id).toBe(id);
        expect(input.version).toBe(revision);
        document = input.document;
        revision++;
        state = input.intent === 'ready' ? 'ready' : input.intent === 'review' ? 'reviewed' : 'review';
        return reply({ revision, state });
      case 'prepare_catalog_approval': return reply({ approvalId: 'synthetic-approval' });
      case 'update_field':
        expect(input.productId).toBe(id);
        expect(input.fieldKey).toBe('description');
        expect(input.expectedVersion).toBe(version);
        expect(input.value).toContain('Irrigazione approvata manualmente.');
        expect(input.value).not.toContain('Proposta non approvata');
        value = input.value; version++;
        return reply({ result: { version } });
      default: throw new Error('Unexpected action: ' + input.action);
    }
  });
  await page.goto('/admin/products/' + id + '?botanica=1');
  if ((page.viewportSize()?.width ?? 1280) < 1024) {
    await page.getByLabel('Campo della scheda').selectOption('Irrigazione');
  } else await page.getByRole('button', { name: /^Irrigazione / }).click();
  await page.getByRole('textbox', { name: 'Irrigazione', exact: true }).fill('Irrigazione approvata manualmente.');
  await page.getByRole('button', { name: 'Salva bozza', exact: true }).click();
  await expect(page.getByText('Bozza salvata nell’Admin.', { exact: false })).toBeVisible();
  page.on('dialog', dialog => dialog.accept());
  await page.getByRole('button', { name: 'Segna come revisionata' }).click();
  await page.getByRole('button', { name: 'Pronta per sincronizzazione', exact: true }).click();
  await expect(page.getByRole('complementary', { name: 'Prossimo passo' })).toContainText('pronta per il trasferimento');
  await page.getByRole('link', { name: 'Continua alla scheda prodotto' }).click();
  await expect(page).toHaveURL(new RegExp('/admin/products/' + id + '\\?catalogo=1&revisione=4$'));
  const transfer = page.getByRole('region', { name: 'Trasferimento scheda botanica' });
  await transfer.getByText('Descrizione estesa e sezioni botaniche', { exact: true }).click();
  const proposal = transfer.locator('details').filter({ has: page.locator('summary', { hasText: /^Descrizione estesa e sezioni botaniche$/ }) });
  await expect(proposal).not.toContainText('Proposta non approvata');
  await proposal.getByRole('button', { name: 'Prepara questo campo', exact: true }).click();
  const card = page.locator('#campo-description');
  await expect(card.getByRole('textbox', { name: 'Descrizione', exact: true })).toContainText('Irrigazione approvata manualmente.');
  await card.getByRole('button', { name: 'Salva modifiche', exact: true }).click();
  const review = page.getByRole('region', { name: 'Sincronizzazione prodotto' });
  await review.getByRole('button', { name: 'Controlla e invia 1 campo a Shopify', exact: true }).click();
  await expect(review).toContainText(gid);
  await expect(review.getByRole('checkbox')).not.toBeChecked();
  await expect(review.getByRole('button', { name: 'Conferma invio dei campi selezionati' })).toBeDisabled();
  await review.getByRole('button', { name: 'Chiudi riepilogo' }).click();
  expect(calls.filter(action => action === 'update_field')).toHaveLength(1);
  expect(calls.filter(action => /generate|sync_field|shopify_draft|save_new_product|publish/.test(action))).toEqual([]);
});

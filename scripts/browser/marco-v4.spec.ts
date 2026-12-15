import { expect, type Page, test } from '@playwright/test';
import { allMarcoFields, emptyMarcoDocument, marcoVersion } from '../../supabase/functions/_shared/marco-sheet';
const id = 'f668f1bb-e9d4-4d53-a448-7a5129f91ddc', gid = 'gid://shopify/Product/16064564724052';
async function setup(page: Page, ai = true) {
  let document = emptyMarcoDocument('Hibiscus syriacus', 'In estate richiede irrigazione regolare.');
  let revision = 2, state = 'review', version = 1, value = 'Un arbusto da fiore.';
  const calls: string[] = [];
  await page.addInitScript(() =>
    localStorage.setItem(
      'sb-127-auth-token',
      JSON.stringify({
        access_token: 'synthetic-token',
        refresh_token: 'synthetic',
        token_type: 'bearer',
        expires_at: Date.now() / 1000 + 3600,
        user: { id: 'synthetic-editor', aud: 'authenticated' },
      }),
    )
  );
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('dialog', (d) => d.accept());
  await page.route('**/*', async (r) => {
    const url = new URL(r.request().url());
    if (url.hostname !== '127.0.0.1') return r.abort();
    if (url.pathname.startsWith('/rest/v1/')) return r.fulfill({ json: [] });
    if (url.pathname.endsWith('/woo-customer-archive')) return r.fulfill({ json: false });
    if (!url.pathname.startsWith('/functions/v1/')) return r.continue();
    const p = r.request().postDataJSON();
    calls.push(p.action);
    if (p.productId) expect(p.productId).toBe(id);
    const reply = (data: object) => r.fulfill({ json: { ok: true, ...data } });
    const field = {
      version,
      reviewStatus: 'approved',
      shopifyBaselineHash: 'qa',
      editorType: 'textarea',
      dataType: 'text',
      capabilities: { currentValueExists: true, canUpdate: true },
      aiAllowed: true,
      origin: 'manual',
      validationRules: {},
      syncState: 'SYNCED',
      shopifySyncAllowed: true,
      shopifySyncSupported: true,
    };
    switch (p.action) {
      case 'get_admin_context':
        return reply({
          roles: ['editor'],
          ordinaryCatalog: true,
          canWrite: true,
          canSync: true,
          canUseAi: ai,
          supportsMarcoPdpFields: true,
          editableFieldKeys: ['description', 'short_description'],
          canRenameFormats: true,
          canManageGallery: true,
        });
      case 'get_ai_suggestions':
        return reply({ suggestions: [] });
      case 'get_product_formats':
        return reply({ variants: [{ format: 'Default Title' }] });
      case 'get_product_gallery':
        return reply({ images: [{ url: '/images/navigation/arbusti.webp' }] });
      case 'get_product':
        return reply({
          product: {
            productId: id,
            sku: 'OG-SIM-024',
            entityType: 'simple',
            isActive: true,
            updatedAt: '2026-12-15T08:00:00Z',
          },
          shopifyLive: {
            available: true,
            mapped: true,
            identityVerified: true,
            productId: gid,
            publicationStatus: 'ACTIVE',
            siteVisible: true,
          },
          history: [],
          sections: [{
            key: 'content',
            fields: [
              {
                ...field,
                key: 'attributi_prodotto',
                label: 'Specifiche rapide',
                editorType: 'json',
                capabilities: {},
                value: null,
                shopifyLiveValue: [{ key: 'Diametro vaso', value: 'Vaso da 24 cm, già ben strutturato.' }],
              },

              {
                ...field,
                key: 'title',
                label: 'Titolo',
                value: 'Ibisco da giardino',
                capabilities: { currentValueExists: true },
              },
              {
                ...field,
                key: 'short_description',
                label: 'Descrizione breve',
                value,
                shopifyLiveValue: 'Un arbusto da fiore.',
                shopifyDestination: 'custom.short_intro',
                syncState: version > 1 ? 'PENDING_SYNC' : 'SYNCED',
              },
              {
                ...field,
                key: 'description',
                label: 'Descrizione estesa',
                editorType: 'richtext',
                value: '<p>Fioritura estiva abbondante.</p>',
                shopifyDestination: 'product.descriptionHtml',
              },
            ],
          }],
        });
      case 'marco_open':
        return reply({
          row: { document, revision, state },
          original: '',
          history: [{ revision: 1, state: 'review' }],
          ...(ai ? { editorRuntime: { prompt: 'C.2', geminiFlash: true } } : {}),
        });
      case 'marco_generate': {
        expect(ai).toBe(true);
        expect(p.document.notes).toContain('irrigazione regolare');
        expect(p.document.notes).not.toContain('OG-SIM-024');
        const keys = p.target ? [p.target] : allMarcoFields;
        expect(p.includeSeo).toBe(!p.target);
        const map = (fn: (k: string) => unknown) => Object.fromEntries(keys.map((k: string) => [k, fn(k)]));
        const generated = map((k) =>
          k === 'Descrizione breve'
            ? 'Ibisco con fioritura estiva.'
            : k === 'Irrigazione'
            ? 'Irrigare regolarmente in estate.'
            : ''
        );
        await new Promise((resolve) => setTimeout(resolve, 150));
        return reply({
          proposal: {
            generated,
            texts: generated,
            warnings: {},
            sourceWarnings: [],
            promptVersion: marcoVersion,
            citations: map(() => [0]),
            evidence: map(() => [p.document.notes.split('\n')[0]]),
            assessments: map((k) => ({ status: generated[k] ? 'SUPPORTED' : 'MISSING', issues: [] })),
          },
        });
      }
      case 'marco_save':
        expect(p.version).toBe(revision);
        document = p.document;
        revision++;
        state = p.intent === 'ready' ? 'ready' : p.intent === 'review' ? 'reviewed' : 'review';
        return reply({ revision, state });
      case 'prepare_catalog_approval':
        return reply({ approvalId: 'qa' });
      case 'update_field':
        expect(p.fieldKey).toBe('short_description');
        expect(p.expectedVersion).toBe(version);
        value = p.value;
        version++;
        return reply({ result: { version } });
      default:
        errors.push(p.action);
        return r.abort();
    }
  });
  await page.goto('/admin/products/' + id);
  await expect(page.getByRole('heading', { name: 'Ibisco da giardino' })).toBeVisible();
  return { calls, errors };
}
test.describe.configure({ mode: 'parallel' });
for (const width of [390, 768, 1280, 1440]) {
  test('V4 · scheda e proposta isolata ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
    const { calls, errors } = await setup(page);
    await expect(page.getByText(/Vaso 24 cm/).first()).toBeVisible();
    if (process.env.V4_SHOTS) {
      await page.screenshot({ path: process.env.V4_SHOTS + '/workspace-' + width + '.png', fullPage: true });
    }
    const btn = page.getByRole('button', { name: /^Descrizione breve / }).first();
    await btn.focus();
    await page.keyboard.press('Enter');
    await expect(btn).toHaveAttribute('aria-expanded', 'true');
    await btn.click();
    const noOverflow = async () =>
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      ).toBeLessThanOrEqual(0);
    await noOverflow();
    await page.getByText(/Nome, appunti e fonti/).click();
    await page.getByRole('checkbox', { name: /Descrizione estesa/ }).check();
    await page.getByText(/Conferma e aggiungi/).click();
    await expect(page.getByLabel('Appunti del vivaio e fatti confermati')).toHaveValue(/Fioritura estiva/);
    await page.getByText(/Nome, appunti e fonti/).click();
    await page.getByRole('button', { name: /Migliora tutta/ }).click();
    await expect(page.getByRole('region', { name: 'Riepilogo proposte' })).toContainText('2 proposte disponibili');
    expect(calls.filter((s) => s === 'marco_generate')).toHaveLength(1);
    await btn.click();
    const short = page.getByRole('textbox', { name: 'Modifica proposta Descrizione breve' });
    await short.fill('Testo modificato e conservato.');
    await page.getByRole('button', { name: /Migliora con AI · scegli un campo di Cura/ }).click();
    await page.getByRole('button', { name: 'Irrigazione', exact: true }).click();
    await expect(page.getByRole('button', { name: /Migliora tutta/ })).toBeEnabled();
    await expect(short).toHaveValue('Testo modificato e conservato.');
    await page.getByRole('checkbox', { name: 'Seleziona Irrigazione' }).check();
    await page.getByRole('button', { name: /Accetta selezionate/ }).click();
    await expect(page.getByRole('textbox', { name: 'Irrigazione', exact: true })).toHaveValue(/Irrigare/);
    await page.getByRole('region', { name: 'Proposta Descrizione breve', exact: true }).getByText(
      'Rifiuta proposta',
    ).click();
    await noOverflow();
    expect(calls.filter((s) => s === 'marco_generate')).toHaveLength(2);
    expect(calls.filter((s) => /save|update|sync|publish|draft/.test(s))).toEqual([]);
    expect(errors).toEqual([]);
  });
}
test('V4 · senza AI, bozza, riapertura, storico, trasferimento e confronto senza invio', async ({ page }) => {
  const { calls, errors } = await setup(page, false);
  await expect(page.getByRole('button', { name: /Migliora tutta/ })).toBeDisabled();
  await page.getByRole('button', { name: /^Descrizione breve / }).click();
  await page.getByRole('textbox', { name: 'Descrizione breve', exact: true }).fill('Una descrizione manuale.');
  await page.getByText('Salva bozza', { exact: true }).click();
  await expect(page.getByText(/Bozza salvata nell/)).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: /^Descrizione breve / }).click();
  await expect(page.getByRole('textbox', { name: 'Descrizione breve', exact: true })).toHaveValue(
    'Una descrizione manuale.',
  );
  await page.getByText('Storico e dettagli della revisione').click();
  await expect(page.getByText('Recupera versione 1')).toBeVisible();
  await page.getByText('Segna come revisionata').click();
  await page.getByRole('button', { name: 'Pronta per sincronizzazione' }).click();
  const transfer = page.getByRole('region', { name: 'Trasferimento scheda botanica' });
  await transfer.getByText('Descrizione breve', { exact: true }).click();
  await transfer.getByRole('button', { name: 'Prepara questo campo', exact: true }).first().click();
  await page.getByRole('button', { name: /Rivedi modifiche/ }).click();
  await page.getByRole('button', { name: 'Conferma salvataggio interno' }).click();
  await page.getByRole('button', { name: 'Aggiorna Shopify', exact: true }).click();
  const review = page.getByRole('region', { name: 'Sincronizzazione prodotto' });
  await expect(review).toContainText('custom.short_intro');
  await expect(review).toContainText(gid);
  await expect(review.getByRole('checkbox')).not.toBeChecked();
  const send = review.getByRole('button', { name: /Conferma invio/ });
  await expect(send).toBeDisabled();
  await review.getByRole('checkbox').check();
  await expect(send).toBeEnabled();
  expect(calls.filter((a) => /sync_field|publish|draft|generate/.test(a))).toEqual([]);
  expect(errors).toEqual([]);
});

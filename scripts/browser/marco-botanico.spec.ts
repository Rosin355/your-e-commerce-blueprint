import { expect, type Page, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { marcoHeadings, marcoVersion } from '../../supabase/functions/_shared/marco-sheet';
const texts = JSON.parse(
  readFileSync(new URL('../tests/fixtures/marco-scheda-simulata.json', import.meta.url), 'utf8'),
);
test.skip(
  process.env.VITE_MARCO_EDITOR_ENABLED !== 'true',
  'Eseguire la build candidata con editor botanico abilitato.',
);
async function simulate(page: Page, trialPreviewOnly = false) {
  const calls: string[] = [];
  let row = null, limited = false;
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
  await page.route('**/*', async (route) => {
    const u = new URL(route.request().url());
    if (u.hostname !== '127.0.0.1') return route.abort();
    if (u.pathname.startsWith('/rest/v1/')) return route.fulfill({ json: [] });
    if (!u.pathname.startsWith('/functions/v1/')) return route.continue();
    const p = route.request().postDataJSON();
    calls.push(p.action);
    const reply = (result: object) => route.fulfill({ json: { ok: true, ...result } });
    switch (p.action) {
      case 'get_admin_context':
        return reply({
          roles: ['editor'],
          ordinaryCatalog: true,
          canWrite: true,
          canUseAi: true,
          editableFieldKeys: ['description'],
        });
      case 'catalog_categories':
        return reply({ categories: [], canAuthorDraft: true, canSaveDraft: true });
      case 'get_product':
        return reply({
          product: { productId: p.productId, entityType: 'simple', isActive: true },
          history: [],
          shopifyLive: { available: false },
          sections: [{
            key: 'content',
            fields: [{ key: 'title', value: 'Yucca filamentosa', capabilities: {} }, {
              key: 'description',
              aiAllowed: true,
              capabilities: {},
            }],
          }],
        });
      case 'get_ai_suggestions':
        return reply({ suggestions: [] });
      case 'marco_open':
        return reply({
          row,
          original: p.productId ? '<p>Foglie nastriformi e fiori penduli.</p>' : '',
          history: [],
        });
      case 'marco_generate': {
        if (limited) {
          return route.fulfill({
            status: 429,
            json: {
              ok: false,
              error: {
                code: 'MARCO_QUOTA',
                message: 'Limite AI raggiunto. Puoi continuare a modificare e salvare la bozza.',
              },
            },
          });
        }
        const result = p.target ? { [p.target]: 'Fiori penduli, con campane color crema.' } : p.includeSeo ? {
          ...texts, seo_title: 'Yucca filamentosa', seo_description: 'Fiori penduli.',
          seo_keywords: 'yucca filamentosa', seo_slug: 'yucca-filamentosa',
        } : texts;
        const proposal = {
          assessments: Object.fromEntries(Object.keys(result).map(h => [h, {status:'REVIEW_REQUIRED', issues:[]}])),
          texts: result,
          generated: result,
          warnings: {},
          sourceWarnings: [],
          promptVersion: marcoVersion,
        };
        return reply(trialPreviewOnly ? { trialPreview: proposal } : {proposal});
      }
      case 'marco_save':
        row = {
          document: p.document,
          revision: p.version + 1,
          state: p.intent === 'review' ? 'reviewed' : 'review',
        };
        return reply(row);
      default:
        return route.abort();
    }
  });
  return {
    calls,
    limit: () => {
      limited = true;
    },
  };
}
test('Marco genera, rivede una sezione, salva anche a quota esaurita e riapre la bozza', async ({ page }) => {
  const fixture = await simulate(page);
  await page.goto('/admin/products/new');
  await expect(page.getByRole('link', {name: 'Pubblicazioni'})).toHaveCount(0);
  await page.getByLabel('Nome botanico').fill('Yucca filamentosa');
  await page.getByLabel('Descrizione originale o appunti').fill(
    'Foglie nastriformi con filamenti bianchi. I fiori sono penduli.',
  );
  await page.getByRole('button', {name:'Scrivi a mano'}).click();
  await page.getByText('Anteprima nei motori di ricerca').click();
  const manual = [
    ['Titolo SEO', 'SEO manuale della bozza'], ['Descrizione SEO', 'Descrizione già approvata'],
    ['Keyword SEO', 'keyword manuale'], ['Slug SEO suggerito', 'slug-manuale'],
  ];
  for (const [label, value] of manual) await page.getByLabel(label, {exact:true}).fill(value);
  await page.getByRole('button', { name: 'Genera scheda completa con AI' }).click();
  await expect(page.getByText('Proposte disponibili', { exact: false })).toBeVisible();
  expect(await page.getByRole('heading', { level: 3 }).allTextContents()).toEqual(marcoHeadings);
  if (process.env.MARCO_PREVIEW) {
    await page.setViewportSize({ width: 1280, height: 960 });
    await page.screenshot({ path: 'docs/release/editor-botanico-marco/anteprima-desktop.png' });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('heading', { name: 'Controlla e modifica' }).scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
    await page.screenshot({ path: 'docs/release/editor-botanico-marco/anteprima-mobile.png' });
  }
  await page.getByRole('button', { name: 'Modifica testi' }).click();
  const leaf = page.getByRole('textbox', { name: 'Tipologia foglia', exact: true });
  await leaf.fill('Annotazione manuale di Marco.');
  for (const [label, value] of manual) await expect(page.getByLabel(label, {exact:true})).toHaveValue(value);
  await page.getByRole('region',{name:'Proposta Titolo SEO',exact:true}).getByRole('button',{name:'Rifiuta proposta'}).click();
  const slugProposal = page.getByRole('region',{name:'Proposta Slug SEO suggerito'});
  await slugProposal.getByRole('textbox').fill('yucca-revisionata');
  await slugProposal.getByRole('button',{name:'Accetta campo'}).click();
  const flower = page.getByRole('region', { name: 'Proposta Fioritura', exact:true });
  await expect(page.getByRole('textbox',{name:'Fioritura',exact:true})).toHaveValue('');
  await flower.getByRole('button',{name:'Rigenera campo'}).click();
  await flower.getByRole('textbox').fill('Fioritura verificata da Marco.');
  await flower.getByRole('button',{name:'Accetta campo'}).click();
  await expect(leaf).toHaveValue('Annotazione manuale di Marco.');
  await page.getByRole('region',{name:'Proposta Famiglia',exact:true}).getByRole('button',{name:'Rifiuta proposta'}).click();
  fixture.limit();
  await page.getByRole('region', { name: 'Proposta Temperature', exact: true }).getByRole('button',{name:'Rigenera campo'}).click();
  await expect(page.getByRole('alert')).toContainText('Limite AI raggiunto');
  await page.getByRole('button', { name: 'Salva bozza', exact: true }).click();
  await expect(page.getByRole('status').last()).toContainText('Bozza salvata');
  await page.reload();
  await page.getByText('Anteprima nei motori di ricerca').click();
  await expect(page.getByLabel('Titolo SEO')).toHaveValue('SEO manuale della bozza');
  await expect(page.getByRole('textbox',{name:'Fioritura',exact:true})).toHaveValue('Fioritura verificata da Marco.');
  await expect(page.getByRole('textbox',{name:'Famiglia',exact:true})).toHaveValue('');
  await expect(page.getByLabel('Descrizione SEO',{exact:true})).toHaveValue('Descrizione già approvata');
  await expect(page.getByLabel('Keyword SEO',{exact:true})).toHaveValue('keyword manuale');
  await expect(page.getByLabel('Slug SEO suggerito',{exact:true})).toHaveValue('yucca-revisionata');
  await expect(leaf).toHaveValue('Annotazione manuale di Marco.');
  page.once('dialog', (d) => d.dismiss());
  await page.getByRole('button', { name: 'Segna come revisionata' }).click();
  expect(fixture.calls.filter((a) => a === 'marco_save')).toHaveLength(1);
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Segna come revisionata' }).click();
  await expect(page.getByText('Revisionata · Bozza interna')).toBeVisible();
  expect(fixture.calls.filter((a) => a === 'marco_generate')).toHaveLength(3);
  expect(fixture.calls.some((a) => /sync_field|publish|shopify_draft|save_new_product/.test(a))).toBe(false);
});
test('prodotto esistente mantiene identità e fonte, modifica manuale senza AI', async ({ page }) => {
  const fixture = await simulate(page);
  const id = 'b998f5bb-e9d4-4d53-a448-7a5129f91ddc';
  await page.goto('/admin/products/' + id);
  await expect(page.getByLabel('Descrizione originale o appunti')).toHaveValue(
    'Foglie nastriformi e fiori penduli.',
  );
  await page.getByRole('button', { name: 'Scrivi a mano' }).click();
  await page.getByRole('textbox', { name: 'Irrigazione', exact: true }).fill('Appunto da verificare.');
  await page.getByRole('button', { name: 'Salva bozza', exact: true }).click();
  await expect(page.getByText('Bozza salvata nell’Admin.', { exact: false })).toBeVisible();
  expect(page.url()).toContain(id);
  expect(fixture.calls).not.toContain('marco_generate');
  expect(fixture.calls).not.toContain('save_new_product');
});

test('il collaudo C mostra la proposta separatamente e conserva bozza e SEO manuali', async ({page}) => {
  const fixture = await simulate(page, true);
  await page.goto('/admin/products/new');
  await page.getByLabel('Nome botanico').fill('Yucca filamentosa');
  await page.getByLabel('Descrizione originale o appunti').fill('Fonti sintetiche del test browser.');
  await page.getByRole('button', {name:'Scrivi a mano'}).click();
  await page.getByRole('textbox', {name:'Irrigazione',exact:true}).fill('Correzione manuale');
  await page.getByText('Anteprima nei motori di ricerca').click();
  await page.getByLabel('Titolo SEO').fill('SEO manuale');
  page.on('dialog', dialog => dialog.accept());
  await page.getByRole('button', {name:'Genera scheda completa con AI'}).click();
  const view = page.getByRole('region', {name:'Collaudo editoriale C'});
  await expect(view.getByRole('heading', {level:3})).toHaveCount(24);
  await expect(page.getByRole('button', {name:'Salva bozza'})).toHaveCount(0);
  await page.getByRole('button', {name:'Chiudi il collaudo'}).click();
  await expect(page.getByRole('textbox', {name:'Irrigazione',exact:true})).toHaveValue('Correzione manuale');
  await page.getByText('Anteprima nei motori di ricerca').click();
  await expect(page.getByLabel('Titolo SEO')).toHaveValue('SEO manuale');
  expect(fixture.calls.filter(a => a === 'marco_generate')).toHaveLength(1);
  expect(fixture.calls.some(a => /marco_save|publish|shopify|sync_field/.test(a))).toBe(false);
});

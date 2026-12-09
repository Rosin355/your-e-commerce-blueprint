import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import groups from '../../src/config/navigationCategories.json' with { type: 'json' };

// Optional read-only integration run. Snapshot is an independent, paginated Storefront read.
const snapshot = process.env.SHOP_COLLECTION_SNAPSHOT;
type Sample = { handle: string; title: string; products: { id: string; title: string; handle: string }[] };
if (snapshot) {
  const { collections } = JSON.parse(readFileSync(snapshot, 'utf8')) as {collections: Sample[]};
  for (const card of groups.flatMap(group => [group, ...group.children])) {
    test('Assortimento Shopify completo · ' + card.label, async ({ page }) => {
      test.setTimeout(120000);
      const collection = collections.find(c => c.handle === card.handle)!;
      const visible = collection.products.filter(p => !['gid://shopify/Product/15357653156180','gid://shopify/Product/15357653188948'].includes(p.id));
      await page.route('**/*', route => {
        const req = route.request();
        const url = new URL(req.url());
        if (url.hostname === '127.0.0.1') return route.continue();
        if (url.hostname === 'ecom-blueprint-gen-6ud1s.myshopify.com' && req.method() === 'POST'
            && /^\s*query (GetCollection|FooterPaymentSettings)\b/.test(req.postDataJSON()?.query)) return route.continue();
        return route.abort();
      });
      await page.goto('/collections/' + card.handle);
      const articles = page.locator('main article');
      if (visible.length) {
        for (let count = 60; count < visible.length; count += 60) {
          await page.getByRole('button', {name:'Carica altri prodotti'}).click();
          await expect(articles).toHaveCount(Math.min(count + 60, visible.length), {timeout:30000});
        }
      } else {
        await expect(page.getByText('Nessun prodotto in questa collezione')).toBeVisible();
      }
      await expect(articles).toHaveCount(visible.length);
      expect(await page.locator('main h1').textContent()).toBe(collection.title);
      expect(await articles.locator('a').evaluateAll(as => as.map(a => a.getAttribute('href')))).toEqual(visible.map(p => '/products/' + p.handle));
      expect(await articles.locator('h2').allTextContents()).toEqual(visible.map(p => p.title));
    });
  }
}

test('Errore collezione, riprova e collezione vuota senza altri prodotti', async ({page}) => {
  let tries = 0;
  let payments = 0;
  await page.route('**/*', route => {
    if (new URL(route.request().url()).hostname === '127.0.0.1') return route.continue();
    if (route.request().method() !== 'POST') return route.abort();
    const q = route.request().postDataJSON().query;
    if (q.includes('FooterPaymentSettings')) {
      payments++;
      if (payments > 1) return route.fulfill({status:503,body:"Unavailable"});
      return route.fulfill({json:{data:{shop:{paymentSettings:{acceptedCardBrands:['VISA','UNKNOWN'],supportedDigitalWallets:[]}}}}});
    }
    if (!q.includes('GetCollection')) return route.abort();
    if (!tries++) return route.fulfill({status:503,body:'Unavailable'});
    return route.fulfill({json:{data:{collection:{handle:'rose',title:'Rose',products:{edges:[],pageInfo:{hasNextPage:false}}}}}});
  });
  await page.goto('/collections/rose');
  await expect(page.getByRole('alert')).toContainText('Impossibile caricare');
  await page.getByRole('button',{name:'Riprova'}).click();
  await expect(page.getByText('Nessun prodotto in questa collezione')).toBeVisible();
  await expect(page.locator('main article')).toHaveCount(0);
  await page.getByRole('contentinfo').getByRole('link',{name:'Contatti e assistenza'}).click();
  await expect(page.getByRole('region',{name:'Pagamenti sicuri'}).getByRole('img')).toHaveCount(1);
  expect(payments).toBe(1);
  const failedRefresh = page.waitForResponse(r => r.status() === 503 && r.url().includes('graphql'));
  await page.reload();
  await failedRefresh;
  await expect(page.getByRole('region',{name:'Pagamenti sicuri'}).getByRole('img')).toHaveCount(1);
  await expect(page.getByAltText('Visa')).toBeVisible();
});

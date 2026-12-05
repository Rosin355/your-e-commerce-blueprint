import { expect, test } from '@playwright/test';
import {readFileSync} from 'node:fs';
const yucca = JSON.parse(readFileSync(new URL('../tests/fixtures/pdp-yucca-gloriosa.json', import.meta.url), 'utf8')) as {title:string;description:string;descriptionHtml:string};

test.beforeEach(async ({page})=>{
  await page.route('**/*', route =>
    new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort());
});

for (const width of [390, 1280]) {
  test('Yucca gloriosa conserva ogni blocco e sezione a ' + width + ' px', async ({page})=>{
    await page.setViewportSize({width,height:900});
    await page.goto('/scripts/browser/pdp-benefits.html?mode=yucca');
    const region=page.getByRole('region',{name:'Descrizione estesa'});
    const content=region.locator('.pdp-description');
    const source=await page.evaluate(html =>
      [...new DOMParser().parseFromString(html,'text/html').body.children].map(p=>p.textContent!.trim()),
      yucca.descriptionHtml);
    await expect(content.locator(':scope > *')).toHaveText(source);
    expect(source).toHaveLength(32);
    await expect(content.getByRole('heading')).toHaveCount(15);
    for(const title of ['Irrigazione','Coltivazione']) {
      const heading=content.getByRole('heading',{name:title,exact:true});
      await expect(heading.locator('strong')).toHaveText(title);
      await expect(heading.locator('+ p')).toBeVisible();
    }
    const layout=await content.evaluate(el=>{
      const blocks=[...el.children].map(node=>node.getBoundingClientRect());
      return {separated:blocks.slice(1).every((b,i)=>b.top>blocks[i].bottom),
        fits:el.scrollWidth<=el.clientWidth && el.getBoundingClientRect().right<=innerWidth,
        visible: (el as HTMLElement).innerText};
    });
    expect(layout.separated).toBe(true);
    expect(layout.fits).toBe(true);
    expect(layout.visible).not.toMatch(/<\/?(?:p|strong)>/i);
    expect(layout.visible).toMatch(/fogliame\.\s+Irrigazione\s+L'irrigazione/);
    await expect(page.getByRole('heading',{name:'Calendario stagionale'})).toBeVisible();
    await page.getByRole('button',{name:'Domanda di verifica?'}).click();
    await expect(page.getByText('Risposta di verifica.')).toBeVisible();
  });
}

test('allowlist, link, liste e grassetto in linea',async({page})=>{
  await page.goto('/scripts/browser/pdp-benefits.html?mode=markup');
  const body=page.locator('.pdp-description');
  await expect(body.locator('p strong')).toHaveText('parola');
  await expect(body.locator('ol[start="2"] li a')).toHaveAttribute('href','/collections');
  await expect(body.locator('ul li')).toHaveText('Seconda voce');
  await expect(body.locator('script,iframe,[onclick]')).toHaveCount(0);
  await expect(body.getByText('Etichetta')).not.toHaveAttribute('href',/.*/);
  await expect(body).not.toContainText('scartato');
});

for (const mode of ['legacy','empty-html']) {
  test('testo semplice in due paragrafi · '+mode,async({page})=>{
    await page.goto('/scripts/browser/pdp-benefits.html?mode='+mode);
    await expect(page.locator('.pdp-description > p')).toHaveText(['Prima riga.','Seconda riga.']);
  });
}

test('la rotta prodotto carica descriptionHtml dalla query di dettaglio', async ({page})=>{
  let requested=false;
  await page.route('**/graphql.json',route=>{
    const {query}=route.request().postDataJSON();
    if (!query.includes('GetProductByHandle')) return route.fulfill({json:{data:{products:{edges:[],pageInfo:{hasNextPage:false}}}}});
    requested=/\bdescriptionHtml\b/.test(query);
    const price={amount:'12.50',currencyCode:'EUR'};
    return route.fulfill({json:{data:{productByHandle:{...yucca,descriptionHtml:requested?yucca.descriptionHtml:undefined,
      id:'gid://shopify/Product/123',handle:'yucca-gloriosa',availableForSale:true,options:[],tags:[],
      collections:{edges:[]},images:{edges:[]},variants:{edges:[],pageInfo:{hasNextPage:false}},priceRange:{minVariantPrice:price,maxVariantPrice:price}}}}});
  });
  await page.goto('/products/yucca-gloriosa');
  await expect(page.locator('#descrizione-estesa h3')).toHaveCount(15);
  expect(requested).toBe(true);
});

for(const sample of ['dalia','yucca'])test('PDP con metafield effettivi · '+sample,async({page})=>{
  await page.goto('/scripts/browser/pdp-benefits.html?mode='+sample+'-live-fixture');
  for(const name of ['Specifiche rapide','Origini e habitat','Conosci meglio la tua pianta','Cosa lo rende speciale','Come prendersene cura']){
    const section=page.getByRole('heading',{name,exact:true});
    await expect(section).toHaveCount(sample==='dalia'?1:0);
  }
  const calendar=page.getByRole('region',{name:/Calendario stagionale/});
  await expect(calendar).toContainText(sample==='dalia'?'Giu, Lug, Ago, Set, Ott':'Ago, Set, Ott, Nov');
  if(sample==='dalia'){
    await expect(calendar.getByText('Periodo non compilato')).toBeVisible();
    await expect(calendar.getByText('Rimuovere costantemente i fiori appassiti')).toBeVisible();
  }
  await expect(page.getByRole('region',{name:'Descrizione estesa'})).toBeVisible();
});

test('i componenti opzionali accettano i valori della sola Yucca quando forniti al renderer',async({page})=>{
  await page.goto('/scripts/browser/pdp-benefits.html?mode=yucca-component-fixture');
  for(const name of ['Specifiche rapide','Origini e habitat','Conosci meglio la tua pianta','Cosa lo rende speciale','Come prendersene cura'])
    await expect(page.getByRole('heading',{name,exact:true})).toBeVisible();
  await expect(page.getByText('Dahlia x hortensis Glory')).toHaveCount(0);
});

for (const sample of ['dalia','yucca']) for (const width of [390,1280]) {
  test('Tipografia della descrizione · '+sample+' · '+width,async({page},info)=>{
    await page.setViewportSize({width,height:900});
    await page.goto('/scripts/browser/pdp-benefits.html?mode='+sample+'-live-fixture');
    const text=page.locator('#descrizione-estesa .pdp-description');
    await expect(text).toBeVisible();
    const metrics=await text.evaluate(el=>{
      const css=getComputedStyle(el);
      return {width:el.getBoundingClientRect().width,limit:parseFloat(css.maxInlineSize),
        leading:parseFloat(css.lineHeight)/parseFloat(css.fontSize),overflow:document.documentElement.scrollWidth>innerWidth};
    });
    expect(metrics.width).toBeLessThanOrEqual(metrics.limit+1);
    expect(metrics.leading).toBeGreaterThanOrEqual(1.65);
    expect(metrics.leading).toBeLessThanOrEqual(1.8);
    expect(metrics.overflow).toBe(false);
    await page.locator('#titolo-descrizione').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
    await expect(page.locator('#titolo-descrizione')).toBeInViewport();
    await page.screenshot({path:process.env.GUIDED_PDP_PROOFS ? 'docs/release/editor-botanico-marco/workflow-pdp/'+sample+'-'+width+'.png' : info.outputPath(sample+'-'+width+'.png')});
  });
}

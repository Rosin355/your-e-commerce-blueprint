import {expect, test, type Page} from '@playwright/test';

const titles=['Rosa Alba','Rosa Antica','Rosa del vivaio','Rosa Bianca','Rosa del giardino','Rosa Selvatica'];
const photos=['rose-fiore-grande','rose-cespuglio','rose-paesaggistiche','rose','rose-rampicanti','arbusti'];
function card(i:number) {
  const price={amount:String(10+i),currencyCode:'EUR'};
  const flower=i===0?'Bianco, Rosa':i===1?'Rosso':i===60?'Blu':i===61?'Giallo':i===2?null:'Rosa';
  const leaf=i===0?'Verde, Bianco':i===1?'Verde':null;
  const field=(value:string|null)=>value?{value,type:'single_line_text_field'}:null;
  return {node:{
    id:'gid://shopify/Product/'+i,handle:'pianta-'+i,title:titles[i]??'Pianta '+i,
    description:'Scheda del vivaio',tags:[],collections:{edges:[]},availableForSale:i!==1,
    flowerColor:field(flower),leafColor:field(leaf),priceRange:{minVariantPrice:price,maxVariantPrice:price},
    options:[{name:'Formato',values:['Vaso Ø 24 cm']},{name:'Colore',values:['Viola']}],
    images:{edges:[{node:{url:'/images/navigation/'+photos[i%photos.length]+'.webp',altText:null}}]},
  }};
}
async function shop(page:Page) {
  const calls:string[]=[];
  await page.route('**/*',async r=>{
    const url=new URL(r.request().url());
    if (url.hostname==='127.0.0.1') return r.continue();
    if (!url.pathname.endsWith('graphql.json')) return r.abort();
    const {query,variables}=r.request().postDataJSON();
    if (query.includes('FooterPaymentSettings')) return r.fulfill({json:{data:{shop:{paymentSettings:{}}}}});
    const collection=query.includes('GetCollection(');
    if (!collection && !query.includes('GetProductsPage(')) return r.abort();
    expect(query).toContain('key: "colore_fiore"');
    expect(query).toContain('key: "colore_foglia"');
    expect(query).not.toContain('mutation');
    calls.push(variables.after??'inizio');
    const second=!!variables.after;
    const products={edges:second?[card(59),card(60),card(61)]:Array.from({length:60},(_,i)=>card(i)),
      pageInfo:{hasNextPage:!second,endCursor:second?null:'seconda'}};
    return r.fulfill({json:{data:collection?{collection:{title:'Rose',handle:'rose',products}}:{products}}});
  });
  return calls;
}
async function capture(page:Page,name:string) {
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(el=>el.complete).map(el=>el.decode().catch(()=>{})));});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(0);
  if(process.env.V4_UI_SHOTS) await page.screenshot({
    path:process.env.V4_UI_SHOTS+'/'+name+'-'+page.viewportSize()!.width+'.png',animations:'disabled',
  });
}
for(const width of [390,768,1280,1440]){
  test('Catalogo · filtri, conteggi, ordinamento e pagine '+width,async({page})=>{
    await page.setViewportSize({width,height:width===390?844:980});
    const calls=await shop(page);
    await page.goto('/collections/all');
    const cards=page.locator('main article');
    await expect(cards).toHaveCount(9);
    await expect(cards.nth(2)).toContainText('Rosa del vivaio');
    await page.getByText('Carica altri',{exact:true}).click();
    await expect(cards).toHaveCount(15);
    const mobile=width<1024;
    const open=()=>page.getByRole('button',{name:/Filtra e ordina/}).click();
    const apply=()=>page.getByRole('button',{name:'Applica',exact:true}).click();
    if(mobile) await open();
    const box=mobile?page.getByRole('dialog'):page.locator('aside');
    await expect(box.getByText('Formato',{exact:true})).toHaveCount(0);
    await expect(box.getByText('Viola',{exact:true})).toHaveCount(0);
    await expect(box.getByRole('checkbox',{name:'Bianco 1'})).toHaveCount(1);
    await expect(box.getByRole('checkbox',{name:'Rosa 58'})).toHaveCount(1);
    await expect(box.getByRole('checkbox',{name:'Verde 2'})).toHaveCount(1);
    await box.getByText('Bianco',{exact:true}).click();
    const red=box.getByRole('checkbox',{name:/^Rosso/});
    await red.focus();
    await page.keyboard.press('Space');
    if(!mobile) await page.locator('aside').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    await capture(page,'catalogo');
    if(mobile) await apply();
    await expect(cards).toHaveCount(2);
    await page.locator('#pdp-sort').selectOption('price-desc');
    await expect(cards.first()).toContainText('Rosa Antica');
    if(mobile) await open();
    await box.getByText('Disponibili',{exact:true}).click();
    await expect(box.getByRole('checkbox',{name:'Rosso 0'})).toHaveCount(1);
    if(mobile) await apply();
    await expect(cards).toHaveCount(1);
    if(mobile) await open();
    await box.getByLabel('Prezzo minimo').fill('12');
    if(mobile) await apply();
    await expect(cards).toHaveCount(0);
    if(mobile){
      await open();
      await box.getByText('Rimuovi tutto',{exact:true}).click();
      await apply();
    }else await box.getByText('Rimuovi filtri',{exact:true}).click();
    await expect(cards).toHaveCount(9);
    expect(calls).toContain('seconda');
  });
}
test('Ricerca · faccetta limitata ai risultati',async({page})=>{
  await shop(page);
  await page.goto('/collections/all?q=Antica');
  await expect(page.locator('main article')).toHaveCount(1);
  await expect(page.locator('aside').getByRole('checkbox',{name:'Rosso 1'})).toHaveCount(1);
  await expect(page.locator('aside').getByText('Bianco',{exact:true})).toHaveCount(0);
});
for(const width of [390,1280]) {
  test('Categoria · filtro su colore presente solo nella seconda pagina '+width,async({page})=>{
    await page.setViewportSize({width,height:width===390?844:960});
    await shop(page);
    await page.goto('/collections/rose');
    const cards=page.locator('main article');
    await expect(cards).toHaveCount(60);
    await page.getByRole('button',{name:'Carica altri prodotti'}).click();
    await expect(cards).toHaveCount(62);
    await page.getByText('Blu',{exact:true}).click();
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toContainText('Pianta 60');
    await capture(page,'categoria');
    await page.getByText('Rimuovi filtro colore').click();
    await expect(cards).toHaveCount(60);
  });
}

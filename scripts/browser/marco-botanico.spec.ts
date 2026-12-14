import { expect, type Page, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { emptyMarcoDocument, marcoHeadings, marcoVersion } from '../../supabase/functions/_shared/marco-sheet';
const texts = JSON.parse(
  readFileSync(new URL('../tests/fixtures/marco-scheda-simulata.json', import.meta.url), 'utf8'),
);
test.skip(
  process.env.VITE_MARCO_EDITOR_ENABLED !== 'true',
  'Eseguire la build candidata con editor botanico abilitato.',
);
async function choose(page: Page, label: string) {
  const selector = page.getByRole('combobox', {name:'Campo della scheda'});
  if ((page.viewportSize()?.width ?? 1280) < 1024) {
    await expect(selector).toBeVisible();
    const value = await selector.locator('option').evaluateAll((options, text) =>
      (options.find(o => o.textContent?.startsWith(text + ' ·')) as HTMLOptionElement)?.value, label);
    expect(value).toBeTruthy();
    await selector.selectOption(value);
  } else {
    await page.getByRole('navigation', {name:'Campi della scheda'}).getByRole('button', {name: new RegExp('^'+label+' ')}).click();
  }
}
async function simulate(page: Page, trialPreviewOnly = false, owner=false, policyVersion=1, editableFieldKeys = ['description']) {
  const calls: string[] = [];
  let row = null, limited = false;
  await page.addInitScript((userId) =>
    localStorage.setItem(
      'sb-127-auth-token',
      JSON.stringify({
        access_token: 'synthetic-token',
        refresh_token: 'synthetic',
        token_type: 'bearer',
        expires_at: Date.now() / 1000 + 3600,
        user: { id: userId, aud: 'authenticated' },
      }),
    ), owner?'7c7cf913-b565-4931-9bc9-7f9b82e2be92':'synthetic-editor'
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
          roles: owner?['admin','editor']:['editor'],
          ordinaryCatalog: true,
          canWrite: true,
          canUseAi: true,
          operationalCapabilities: {drafts: true},
          editableFieldKeys,
        });
      case 'list_products': return reply({ items: [], nextCursor: null });
      case 'marco_costs':
        expect(owner).toBe(true);
        return reply({cutoff:new Date().toISOString(),report:{version:policyVersion,suspended:false,rows:[],
          month:{reservations:2,calls:2,known_eur:51,unknown:0},day:{calls:1,known_eur:20,unknown:0}}});
      case 'marco_budget': return reply({summary:{limits:{},usage:{},completed:0}});
      case 'marco_list': return reply({items:[]});
      case 'catalog_categories':
        return reply({ categories: [], canAuthorDraft: true, canSaveDraft: true });
      case 'get_product':
        return reply({
          product: { productId: p.productId, sku: 'QA-YUCCA', entityType: 'simple', isActive: true },
          history: [],
          shopifyLive: { available: false },
          sections: [{
            key: 'content',
            fields: [{ key: 'title', value: 'Yucca filamentosa', capabilities: {} },
              {key:'formato',value:'Vaso 19 cm',capabilities:{}}, {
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
  const manual = [
    ['Titolo SEO', 'SEO manuale della bozza'], ['Descrizione SEO', 'Descrizione già approvata'],
    ['Keyword SEO', 'keyword manuale'], ['Slug SEO suggerito', 'slug-manuale'],
  ];
  for (const [label, value] of manual) { await choose(page,label); await page.getByLabel(label, {exact:true}).fill(value); }
  await page.getByRole('button', { name: 'Genera scheda completa con AI' }).click();
  await expect(page.getByText('Proposte disponibili', { exact: false })).toBeVisible();
  await choose(page,'Irrigazione');
  const proposal = page.getByRole('region',{name:'Proposta Irrigazione',exact:true});
  const evidence = proposal.locator('details');
  await expect(evidence).not.toHaveAttribute('open','');
  await proposal.getByRole('textbox').fill('Appunto verificato prima del confronto.');
  await evidence.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(evidence).toHaveAttribute('open','');
  await expect(proposal.getByRole('textbox')).toHaveValue('Appunto verificato prima del confronto.');
  await expect(page.getByRole('region', {name:/^Proposta /})).toHaveCount(1);
  const fields = page.getByRole('navigation',{name:'Campi della scheda'}).getByRole('button');
  expect((await fields.allInnerTexts()).slice(0,20).map(v=>v.split('\n')[0])).toEqual(marcoHeadings);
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
  await choose(page,'Tipologia foglia');
  await leaf.fill('Annotazione manuale di Marco.');
  for (const [label, value] of manual) { await choose(page,label); await expect(page.getByLabel(label, {exact:true})).toHaveValue(value); }
  await choose(page,'Titolo SEO');
  await page.getByRole('region',{name:'Proposta Titolo SEO',exact:true}).getByRole('button',{name:'Rifiuta proposta'}).click();
  await choose(page,'Slug SEO suggerito');
  const slugProposal = page.getByRole('region',{name:'Proposta Slug SEO suggerito'});
  await slugProposal.getByRole('textbox').fill('Slug non valido!');
  await expect(slugProposal.getByRole('button',{name:'Accetta campo'})).toBeDisabled();
  await slugProposal.locator('summary').click();
  await expect(slugProposal.getByRole('button',{name:'Accetta campo'})).toBeDisabled();
  await slugProposal.getByRole('textbox').fill('yucca-revisionata');
  await slugProposal.getByRole('button',{name:'Accetta campo'}).click();
  const flower = page.getByRole('region', { name: 'Proposta Fioritura', exact:true });
  await choose(page,'Fioritura');
  await expect(page.getByRole('textbox',{name:'Fioritura',exact:true})).toHaveValue('');
  const before = fixture.calls.filter(action => action === 'marco_generate').length;
  page.once('dialog', dialog => dialog.dismiss());
  await flower.getByRole('button',{name:'Rigenera campo'}).click();
  expect(fixture.calls.filter(action => action === 'marco_generate')).toHaveLength(before);
  page.once('dialog', dialog => dialog.accept());
  await flower.getByRole('button',{name:'Rigenera campo'}).click();
  await flower.getByRole('textbox').fill('Fioritura verificata da Marco.');
  await flower.getByRole('button',{name:'Accetta campo'}).click();
  await choose(page,'Tipologia foglia');
  await expect(leaf).toHaveValue('Annotazione manuale di Marco.');
  await choose(page,'Famiglia');
  await page.getByRole('region',{name:'Proposta Famiglia',exact:true}).getByRole('button',{name:'Rifiuta proposta'}).click();
  fixture.limit();
  page.once('dialog', dialog => dialog.accept());
  await choose(page,'Temperature');
  await page.getByRole('region', { name: 'Proposta Temperature', exact: true }).getByRole('button',{name:'Rigenera campo'}).click();
  await expect(page.getByRole('alert')).toContainText('Limite AI raggiunto');
  await page.getByRole('button', { name: 'Salva bozza', exact: true }).click();
  await expect(page.getByRole('status').last()).toContainText('Bozza salvata');
  await page.reload();
  await choose(page,'Titolo SEO');
  await expect(page.getByLabel('Titolo SEO',{exact:true})).toHaveValue('SEO manuale della bozza');
  await choose(page,'Fioritura');
  await expect(page.getByRole('textbox',{name:'Fioritura',exact:true})).toHaveValue('Fioritura verificata da Marco.');
  await choose(page,'Famiglia');
  await expect(page.getByRole('textbox',{name:'Famiglia',exact:true})).toHaveValue('');
  await choose(page,'Descrizione SEO');
  await expect(page.getByLabel('Descrizione SEO',{exact:true})).toHaveValue('Descrizione già approvata');
  await choose(page,'Keyword SEO');
  await expect(page.getByLabel('Keyword SEO',{exact:true})).toHaveValue('keyword manuale');
  await choose(page,'Slug SEO suggerito');
  await expect(page.getByLabel('Slug SEO suggerito',{exact:true})).toHaveValue('yucca-revisionata');
  await choose(page,'Tipologia foglia');
  await expect(leaf).toHaveValue('Annotazione manuale di Marco.');
  page.once('dialog', (d) => d.dismiss());
  await page.getByRole('button', { name: 'Segna come revisionata' }).click();
  expect(fixture.calls.filter((a) => a === 'marco_save')).toHaveLength(1);
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Segna come revisionata' }).click();
  await expect(page.getByText(/Revisionata · Bozza interna/)).toBeVisible();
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
  await choose(page,'Irrigazione');
  await page.getByRole('textbox', { name: 'Irrigazione', exact: true }).fill('Appunto da verificare.');
  await page.getByRole('button', { name: 'Salva bozza', exact: true }).click();
  await expect(page.getByText('Bozza salvata nell’Admin.', { exact: false })).toBeVisible();
  await expect(page.getByRole('complementary',{name:'Prossimo passo'})).toContainText('Revisiona i contenuti');
  await page.getByRole('link',{name:'Continua alla scheda prodotto'}).click();
  await expect(page).toHaveURL(new RegExp('/admin/products/'+id+'\\?catalogo=1$'));
  await page.goBack();
  await choose(page,'Irrigazione');
  await expect(page.getByRole('textbox',{name:'Irrigazione',exact:true})).toHaveValue('Appunto da verificare.');
  expect(fixture.calls).not.toContain('marco_generate');
  expect(fixture.calls).not.toContain('save_new_product');
});

test('il collaudo C mostra la proposta separatamente e conserva bozza e SEO manuali', async ({page}) => {
  const fixture = await simulate(page, true);
  await page.goto('/admin/products/new');
  await page.getByLabel('Nome botanico').fill('Yucca filamentosa');
  await page.getByLabel('Descrizione originale o appunti').fill('Fonti sintetiche del test browser.');
  await page.getByRole('button', {name:'Scrivi a mano'}).click();
  await choose(page,'Irrigazione');
  await page.getByRole('textbox', {name:'Irrigazione',exact:true}).fill('Correzione manuale');
  await choose(page,'Titolo SEO');
  await page.getByLabel('Titolo SEO',{exact:true}).fill('SEO manuale');
  page.on('dialog', dialog => dialog.accept());
  await page.getByRole('button', {name:'Genera scheda completa con AI'}).click();
  const view = page.getByRole('region', {name:'Collaudo editoriale C'});
  await expect(view.getByRole('heading', {level:3})).toHaveCount(24);
  await expect(page.getByRole('button', {name:'Salva bozza'})).toHaveCount(0);
  await page.getByRole('button', {name:'Chiudi il collaudo'}).click();
  await choose(page,'Irrigazione');
  await expect(page.getByRole('textbox', {name:'Irrigazione',exact:true})).toHaveValue('Correzione manuale');
  await choose(page,'Titolo SEO');
  await expect(page.getByLabel('Titolo SEO',{exact:true})).toHaveValue('SEO manuale');
  expect(fixture.calls.filter(a => a === 'marco_generate')).toHaveLength(1);
  expect(fixture.calls.some(a => /marco_save|publish|shopify|sync_field/.test(a))).toBe(false);
});

test('trasferimento da revisione pronta, scelta SEO locale e recupero del prodotto associato', async ({page})=>{
  const id='40000000-0000-4000-8000-000000000022';
  const catalogId='40000000-0000-4000-8000-000000000033';
  const fixture=await simulate(page);
  let linked=false;
  await page.route('**/functions/v1/**',async route=>{
    const p=route.request().postDataJSON();
    const reply=(value:object)=>route.fulfill({json:{ok:true,...value}});
    if(p.action==='get_admin_context')return reply({roles:['editor'],ordinaryCatalog:true,canWrite:true,editableFieldKeys:['seo_title']});
    if(p.action==='get_product_operations')return reply({operations:[]});
    if(p.action==='get_product')return reply({
      product:{productId:catalogId,sku:'TEST-1',entityType:'simple',isActive:true},
      shopifyLive:{available:true,mapped:true,identityVerified:true,publicationStatus:'DRAFT'},history:[],
      sections:[{key:'content',label:'Contenuti',fields:[{key:'seo_title',label:'Titolo SEO',value:'SEO del catalogo',
        version:1,dataType:'text',editorType:'text',validationRules:{},syncState:'INTERNAL_ONLY',shopifySyncAllowed:true,
        capabilities:{currentValueExists:true,canUpdate:true}}]}],
    });
    if(p.action==='get_field_definitions')return reply({definitions:[{key:'seo_title',label:'Titolo SEO',visible:true,editable:true}]});
    if(p.action==='list_editorial_collections')return reply({collections:[]});
    if(p.action==='marco_open'){
      const document=emptyMarcoDocument('Yucca filamentosa');
      document.seo.title='Titolo revisionato';
      return reply({row:{document,revision:2,state:'ready'},catalogProductId:linked?catalogId:null,history:[],original:''});
    }
    await route.fallback();
  });
  await page.goto('/admin/products/new?gestione=1&bozza='+id+'&revisione=2');
  const source=page.getByRole('region',{name:'Trasferimento scheda botanica'});
  await source.getByText('Titolo SEO',{exact:true}).click();
  await source.getByRole('button',{name:'Prepara questo campo',exact:true}).last().click();
  await page.getByText('SEO facoltativa').click();
  await expect(page.getByLabel('Titolo SEO',{exact:true})).toHaveValue('Titolo revisionato');
  linked=true;
  await page.reload();
  await expect(source.getByRole('link')).toHaveAttribute('href','/admin/products/'+catalogId+'?gestione=1&scheda='+id+'&revisione=2');
  await expect(page.getByRole('button',{name:'Editor avanzato'})).toHaveCount(0);
  await source.getByRole('link').click();
  await source.getByText('Titolo SEO',{exact:true}).click();
  const field=source.locator('details[open]');
  await expect(field).toContainText('SEO del catalogo');
  await field.getByRole('button',{name:'Rifiuta proposta'}).click();
  await expect(field).toContainText('SEO del catalogo');
  await field.getByRole('button',{name:'Rivedi proposta'}).click();
  await field.getByRole('button',{name:'Modifica proposta'}).click();
  await field.getByRole('textbox').fill('SEO revisionata per questa destinazione');
  await field.getByRole('button',{name:'Chiudi modifica'}).click();
  await expect(field).toContainText('SEO del catalogo');
  page.once('dialog',dialog=>dialog.dismiss());
  await field.getByRole('button',{name:'Prepara questo campo'}).click();
  await expect(page.locator('input[value="SEO revisionata per questa destinazione"]')).toHaveCount(0);
  page.once('dialog',dialog=>dialog.accept());
  await field.getByRole('button',{name:'Prepara questo campo'}).click();
  await expect(page.locator('input[value="SEO revisionata per questa destinazione"]')).toHaveCount(1);
  await expect(page.getByText('In modifica',{exact:true}).first()).toBeAttached();
  expect(fixture.calls.some(a=>/save_new_product|create_shopify_draft|sync_field|marco_generate/.test(a))).toBe(false);
});

test('correzione, risoluzione motivata, storico e riapertura di avvisi indipendenti', async ({page})=>{
  await simulate(page);
  const original=emptyMarcoDocument('Yucca filamentosa');
  original.sourceWarnings=['Verificare le misure.', 'Controllare le fonti.'];
  original.texts.Irrigazione='Prima correzione manuale.';
  original.generated.Irrigazione='Proposta originale.';
  let document=structuredClone(original), revision=1;
  await page.route('**/functions/v1/**',async route=>{
    const p=route.request().postDataJSON();
    if(p.action==='marco_open') return route.fulfill({json:{ok:true,row:{document,revision,state:'review'},history:[],original:''}});
    if(p.action==='marco_save'){
      document=p.document;revision++;
      return route.fulfill({json:{ok:true,revision,state:'review'}});
    }
    return route.fallback();
  });
  await page.goto('/admin/products/new?bozza=40000000-0000-4000-8000-000000000022');
  const current=page.getByRole('region',{name:'Avvisi da verificare'});
  await page.getByText('Verifica fonti e avvisi (2)',{exact:true}).click();
  await choose(page,'Irrigazione');
  await page.getByRole('textbox',{name:'Irrigazione',exact:true}).fill('Testo verificato da Marco.');
  const item=current.getByRole('listitem').filter({hasText:original.sourceWarnings[0]});
  await item.getByText('Risolvi con motivazione').click();
  await expect(item.getByRole('button')).toBeDisabled();
  await item.getByLabel('Motivazione').fill('Misura corretta dopo confronto con la fonte.');
  await item.getByRole('button').click();
  await expect(current.getByRole('listitem')).toHaveCount(1);
  await expect(current).toContainText(original.sourceWarnings[1]);
  await page.getByRole('button',{name:'Salva bozza',exact:true}).click();
  await expect(page.getByText('Bozza salvata nell’Admin.',{exact:false})).toBeVisible();
  expect(document.sourceWarnings).toEqual(original.sourceWarnings);
  expect(document.generated).toEqual(original.generated);
  expect(document.texts.Irrigazione).toBe('Testo verificato da Marco.');
  await page.reload();
  await page.getByText('Verifica fonti e avvisi (1)',{exact:true}).click();
  await expect(current).not.toContainText(original.sourceWarnings[0]);
  await expect(current).toContainText(original.sourceWarnings[1]);
  await page.getByText('Storico degli avvisi della generazione').click();
  await expect(page.getByText('Misura corretta dopo confronto con la fonte.',{exact:false})).toBeVisible();
  await choose(page,'Irrigazione');
  await page.getByRole('textbox',{name:'Irrigazione',exact:true}).fill('Nuova revisione.');
  await expect(current.getByRole('listitem')).toHaveCount(2);
});

for (const owner of [false,true]) test('Consumi visibili soltanto al titolare · '+(owner?'titolare':'Marco'),async({page})=>{
  const fixture=await simulate(page,false,owner);
  await page.goto('/admin/bozze-editoriali?consumi=1');
  await expect(page.getByRole('link',{name:'Nuova scheda botanica'})).toBeVisible();
  const panel=page.getByRole('region',{name:'Consumi AI'});
  if(owner){
    await expect(panel.getByText(/Soglia di 50 €/)).toBeVisible();
    await expect(panel.getByRole('button',{name:'Sospendi generazioni'})).toBeVisible();
    await expect(panel.getByRole('button',{name:'Esporta mese in CSV'})).toBeVisible();
  }else{
    await expect(panel).toHaveCount(0);
    expect(fixture.calls).not.toContain('marco_costs');
  }
});

test('il titolare può consultare i limiti storici quando è selezionato il pilota',async({page})=>{
  const fixture=await simulate(page,false,true,0);
  await page.goto('/admin/bozze-editoriali?consumi=1');
  await page.getByText('Dettagli avanzati · Limiti del pilota').click();
  await expect(page.getByText('Configura limiti')).toBeVisible();
  expect(fixture.calls).not.toContain('marco_limits');
});

test('Yucca trasferisce le sole specifiche revisionate con grant per destinazione',async({page})=>{
  const id='40000000-0000-4000-8000-000000000022';
  const fixture=await simulate(page);
  await page.route('**/functions/v1/**',async route=>{
    const {action}=route.request().postDataJSON();
    const reply=(value:object)=>route.fulfill({json:{ok:true,...value}});
    if(action==='get_admin_context')return reply({roles:['editor'],ordinaryCatalog:true,canWrite:true,
      supportsMarcoPdpFields:true,editableFieldKeys:['attributi_prodotto']});
    if(action==='get_field_definitions')return reply({definitions:[{key:'attributi_prodotto',label:'Specifiche rapide',
      editor_type:'json',data_type:'json',visible:true,editable:true,validation_rules:{}}]});
    if(action==='marco_open'){
      const document=emptyMarcoDocument('Yucca gloriosa');
      document.texts={Famiglia:'Famiglia dalla fonte','Origine e habitat':'Habitat dalla fonte'};
      return reply({row:{document,revision:2,state:'ready'},catalogProductId:null,history:[],original:''});
    }
    await route.fallback();
  });
  await page.goto('/admin/products/new?gestione=1&bozza='+id+'&revisione=2');
  const transfer=page.getByRole('region',{name:'Trasferimento scheda botanica'});
  const habitat=transfer.locator('details').filter({has:page.locator('summary',{hasText:/^Origini e habitat$/})});
  await habitat.locator('summary').first().click();
  await expect(habitat.getByRole('button',{name:'Prepara questo campo'})).toBeDisabled();
  const specs=transfer.locator('details').filter({has:page.locator('summary',{hasText:/^Specifiche rapide$/})});
  await specs.locator('summary').first().click();
  await specs.getByRole('button',{name:'Modifica proposta'}).click();
  await specs.getByLabel('Valore 1',{exact:true}).fill('Valore rivisto');
  await specs.getByRole('button',{name:'Prepara questo campo'}).click();
  await page.locator('details > summary').filter({hasText:/^Botanica$/}).click();
  await expect(page.locator('[id=attributi_prodotto]').getByLabel('Valore 1',{exact:true})).toHaveValue('Valore rivisto');
  await expect(page.locator('[id=attributi_prodotto]').getByRole('checkbox')).not.toBeChecked();
  expect(fixture.calls.some(a=>/save_new_product|create_shopify_draft|sync_field|marco_generate/.test(a))).toBe(false);
});

test('Accesso alle bozze dal catalogo secondo il grant editoriale', async ({ browser }) => {
  for (const granted of [true, false]) {
    const page = await browser.newPage();
    await simulate(page, false, false, 1, granted ? ['description'] : []);
    await Promise.all([
      page.waitForResponse(response => response.request().postData()?.includes('"get_admin_context"') === true),
      page.goto('/admin/products'),
    ]);
    await expect(page.getByRole('heading', { name: 'Prodotti', exact: true })).toBeVisible();
    const link = page.getByRole('main').getByRole('link', { name: 'Bozze salvate' });
    if (granted) {
      await link.click();
      await expect(page.getByRole('heading', { name: 'Bozze salvate' })).toBeVisible();
      await expect(page.getByText('Nessuna bozza in questa pagina.')).toBeVisible();
    } else {
      await expect(link).toHaveCount(0);
      await expect(page.getByRole('navigation').getByRole('link',{name:'Bozze salvate'})).toHaveCount(0);
      await page.goto('/admin/bozze-editoriali');
      await expect(page.getByText('Accesso alle bozze non disponibile per questo account.')).toBeVisible();
    }
    await page.close();
  }
});

for (const width of [390, 768, 1280]) {
  for (const owner of [false, true]) {
    test('Archivio botanico · ' + width + (owner ? ' Admin' : ' Editor'), async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 960 });
      const { calls } = await simulate(page, false, owner);
      const linked = '40000000-0000-4000-8000-000000000022';
      const privateId = '40000000-0000-4000-8000-000000000023';
      const items = [
        { id: linked, product_id: linked, name: 'Yucca filamentosa', state: 'review', revision: 3 },
        { id: privateId, product_id: null, name: 'Lavanda officinale', state: 'incomplete', revision: 2 },
      ];
      const opened: string[] = [];
      await page.route('**/functions/v1/product-admin-ai', async route => {
        const input = route.request().postDataJSON();
        if (input.action === 'marco_list') return route.fulfill({ json: { ok: true, items } });
        if (input.action !== 'marco_open') return route.fallback();
        const item = items.find(row => row.id === input.id)!;
        expect(input.productId).toBe(item.product_id);
        opened.push(item.id);
        const document = emptyMarcoDocument(item.name);
        document.texts.Irrigazione = 'Testo già revisionato.';
        return route.fulfill({ json: {
          ok: true, row: { ...item, document }, original: '', history: [{ revision: 1 }],
        } });
      });
      const menu = page.getByRole('navigation', { name: 'Menu principale' });
      const archive = menu.getByRole('link', { name: 'Bozze salvate' });
      const main = page.getByRole('main');
      const checkWidth = async () => {
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      };
      const capture = async (name: string) => {
        if (!owner && process.env.MARCO_SCREENSHOTS) {
          await page.screenshot({animations: 'disabled', fullPage: true, path: process.env.MARCO_SCREENSHOTS + '/' + name + '-' + width + '.png'});
        }
      };
      await page.goto('/admin/products');
      await expect(main.getByRole('link', { name: 'Nuovo prodotto' })).toBeVisible();
      await checkWidth();
      await expect(main.getByText('Nessun prodotto trovato')).toBeVisible();
      await expect(page.getByText('Ricerca prodotti in corso…')).toHaveCount(0);
      await capture('prodotti');
      await menu.getByRole('link', { name: 'Prodotti', exact: true }).focus();
      await page.keyboard.press('Tab');
      await expect(archive).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(archive).toHaveAttribute('aria-current', 'page');
      await expect(main.getByRole('link', { name: /Continua modifica/ })).toHaveCount(2);
      await checkWidth();
      await capture('bozze');
      await page.getByRole('searchbox').fill('lavanda');
      await expect(page.getByRole('listitem').filter({hasText:'Yucca'})).toHaveCount(0);
      await page.getByRole('searchbox').clear();
      await page.getByLabel('Stato in questa pagina').selectOption('review');
      await expect(main.getByText('Lavanda officinale')).toHaveCount(0);
      for (const item of items) {
        const resume = main.getByRole('link', { name: 'Continua modifica · ' + item.name });
        await resume.focus();
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL(new RegExp(item.id));
        await choose(page,'Irrigazione');
        await expect(page.getByRole('textbox',{name:'Irrigazione',exact:true})).toHaveValue('Testo già revisionato.');
        await page.getByText('Descrizione precedente e versioni salvate').click();
        await expect(page.getByRole('button',{name:'Recupera versione 1'})).toBeVisible();
        await main.getByRole('link',{name:'Bozze salvate'}).click();
      }
      await main.getByRole('link',{name:'Cerca un prodotto'}).click();
      await main.getByRole('link',{name:'Bozze salvate'}).click();
      await expect(main.getByText('Revisione di prodotto in catalogo')).toBeVisible();
      expect(opened).toEqual([linked, privateId]);
      expect(calls.filter(action => /generate|save|create|sync|update|publish/.test(action))).toEqual([]);
    });
  }
}

for (const width of [390,768,1280]) {
  test('Revisione singola, conteggi, conferme e storico · '+width, async ({page}) => {
    await page.setViewportSize({width,height:width===390 ? 844 : 960});
    const {calls} = await simulate(page);
    const id = '40000000-0000-4000-8000-000000000022';
    const warning = 'Conflitto. Verificare due misure discordanti.';
    const doc = emptyMarcoDocument('Yucca filamentosa', 'Foglie nastriformi e fiori penduli.');
    doc.texts.Irrigazione = 'Valore precedente.';
    let current = structuredClone(doc), revision = 2, generated = 0;
    await page.route('**/functions/v1/**', async route => {
      const p = route.request().postDataJSON();
      const reply = (result: object) => route.fulfill({ json:{ ok:true, ...result } });
      if (p.action === 'marco_open') return reply({original:'', history:[{revision:1}],previous:p.revision?doc:undefined,
        row:{document:current,revision,state:'review'}});
      if (p.action === 'marco_save') {
        expect(p.intent).toBe('edit');
        current = p.document;
        return reply({revision:++revision,state:'review'});
      }
      if (p.action !== 'marco_generate') return route.fallback();
      generated++;
      const result = {...texts, Famiglia:'', seo_title:'Yucca',seo_description:'Fiori penduli.',
        seo_keywords:'yucca',seo_slug:'yucca-filamentosa'};
      const assessments = Object.fromEntries(Object.keys(result).map(key=>[key, key === 'Irrigazione'
        ? {status:'REVIEW_REQUIRED',issues:[{kind:'PARAPHRASE',claim:result.Irrigazione,reason:'Confrontare con la fonte.'}]}
        : {status:!result[key]?'MISSING':'SUPPORTED',issues:[]}]));
      return reply({proposal:{texts:result, generated:result,sourceWarnings:[warning,warning],warnings:{Irrigazione:'Confrontare con la fonte.'},
        assessments, promptVersion:marcoVersion, promptRevision:'C.2'}});
    });
    await page.goto('/admin/products/'+id+'?botanica=1');
    await expect(page.getByText(/SKU QA-YUCCA · Formato Vaso 19 cm/)).toBeVisible();
    if (process.env.MARCO_V3) await page.screenshot({path:process.env.MARCO_V3+'/scheda-'+width+'.png',animations:'disabled'});
    await page.getByRole('button',{name:'Nome e appunti originali'}).click();
    expect(generated).toBe(0);
    await page.getByRole('button',{name:'Genera scheda completa con AI'}).click();
    await expect(page.getByText('Proposte aperte · 24')).toBeVisible();
    await expect(page.getByText(warning,{exact:true})).toHaveCount(1);
    if(width<1024) {
      await page.getByRole('button',{name:'Successivo',exact:true}).click();
      await expect(page.getByLabel('Campo della scheda')).toHaveValue(marcoHeadings[1]);
      await page.getByRole('button',{name:'Precedente',exact:true}).click();
    }
    await choose(page,'Irrigazione');
    await expect(page.locator('mark')).toHaveText(texts.Irrigazione);
    await expect(page.getByRole('region',{name:'Proposta Irrigazione'})).not.toContainText(warning);
    await expect(page.getByRole('button',{name:'Mancanti (10)'})).toBeVisible();
    await expect(page.getByRole('button',{name:'Da verificare (1)'})).toBeVisible();
    await page.evaluate(()=>document.getElementById('marco-review')?.scrollIntoView({behavior:'instant'}));
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const save = page.getByRole('button',{name:'Salva bozza',exact:true});
    await expect(save).toBeInViewport();
    if (process.env.MARCO_V3) {
      await page.mouse.move(0,0);
      await page.getByText('Proposta pronta per la revisione',{exact:true}).waitFor({state:'hidden',timeout:8500});
      await page.screenshot({path:process.env.MARCO_V3+'/editor-'+width+'.png',animations:'disabled'});
    }
    await page.getByRole('textbox',{name:'Modifica proposta Irrigazione'}).fill('Testo verificato.');
    await page.getByRole('button',{name:'Accetta campo'}).click();
    await page.getByRole('button',{name:'Accettati (1)'}).click();
    await expect(page.getByRole('textbox',{name:'Irrigazione',exact:true})).toHaveValue('Testo verificato.');
    await page.getByRole('button',{name:'Mancanti (10)'}).click();
    await choose(page,'Famiglia');
    await page.getByRole('button',{name:'Rifiuta proposta'}).click();
    await page.getByRole('button',{name:'Rifiutati (1)'}).click();
    await expect(page.getByRole('heading',{name:'Famiglia'})).toBeVisible();
    page.once('dialog',d=>d.dismiss());
    await page.getByRole('link',{name:'Torna al prodotto'}).click();
    await expect(page).toHaveURL(/botanica=1/);
    await save.click();
    await expect(page.getByText('Bozza salvata nell’Admin.',{exact:false})).toBeVisible();
    expect(current.generated.Irrigazione).toBe(texts.Irrigazione);
    expect(current.sourceWarnings).toEqual([warning]);
    await page.reload();
    await expect(page.getByRole('button',{name:'Accettati (0)'})).toBeVisible();
    await expect(page.getByRole('button',{name:'Rifiutati (0)'})).toBeVisible();
    await choose(page,'Irrigazione');
    const value=page.getByRole('textbox',{name:'Irrigazione',exact:true});
    await expect(value).toHaveValue('Testo verificato.');
    await page.getByText('Descrizione precedente e versioni salvate').click();
    const restore=page.getByRole('button',{name:'Recupera versione 1'});
    page.on('dialog',d=>d.accept());
    revision++;
    await restore.click();
    await expect(page.getByRole('alert')).toContainText('La bozza è cambiata');
    await expect(value).toHaveValue('Testo verificato.');
    revision--;
    await restore.click();
    await expect(page.getByText(/Bozza non salvata/)).toBeVisible();
    await choose(page,'Irrigazione');
    await expect(value).toHaveValue('Valore precedente.');
    expect(generated).toBe(1);
    expect(calls.filter(action=>/save|update|create|sync|publish/.test(action))).toEqual([]);
  });
}

test('Replay offline · 24 proposte del backend associato alla build e riapertura privata', async ({page}) => {
  const {generateMarcoSheet} = await import('../../supabase/functions/product-admin-ai/marco-sheet');
  const {factsFromText} = await import('../../supabase/functions/_shared/admin-ai-facts');
  const {isMarcoDocument} = await import('../../supabase/functions/_shared/marco-sheet');
  const history = JSON.parse(readFileSync(new URL('../tests/fixtures/woodbridge-2026-12-14.json', import.meta.url), 'utf8'));
  const {calls} = await simulate(page);
  let requests = 0, responses = 0;
  let saved = emptyMarcoDocument();
  await page.route('**/functions/v1/**', async route => {
    const p = route.request().postDataJSON();
    if (p.action === 'marco_save') {
      expect(p.productId ?? null).toBeNull();
      saved = p.document;
    }
    if (p.action !== 'marco_generate') return route.fallback();
    expect(p.productId ?? null).toBeNull();
    expect(p.document.notes).toBe(history.notes);
    requests++;
    const proposal = await generateMarcoSheet(p.document.name, factsFromText(p.document.notes,true,64),
      undefined, '', async () => {
        responses++;
        return {value:history.proposals, model:'offline', provider:'lovable', usageTokens:null};
      }, 'C', p.includeSeo);
    expect(Object.keys(proposal.texts)).toHaveLength(24);
    return route.fulfill({json:{ok:true,proposal}});
  });
  await page.goto('/admin/products/new');
  await page.getByLabel('Nome botanico').fill(history.name);
  await page.getByLabel('Descrizione originale o appunti').fill(history.notes);
  await page.getByRole('button',{name:'Genera scheda completa con AI'}).click();
  await expect(page.getByText('Proposte aperte · 24')).toBeVisible();
  await choose(page,'Irrigazione');
  const field = page.getByRole('region',{name:'Proposta Irrigazione',exact:true});
  await expect(field.getByText('Da controllare nel testo originale')).toBeVisible();
  const legacy = !('marcoPromptRevision' in await import('../../supabase/functions/product-admin-ai/marco-sheet'));
  if (legacy) await expect(field.getByText('Verifica del campo').first()).toBeVisible();
  else await expect(field.getByText('Verifica del campo')).toHaveCount(0);
  await field.locator('summary').click();
  await expect(field.getByText(/^Fonte 15 ·/)).toBeVisible();
  await field.getByRole('button',{name:'Accetta campo'}).click();
  await page.getByRole('button',{name:'Salva bozza',exact:true}).click();
  await expect(page.getByText('Bozza salvata nell’Admin.',{exact:false})).toBeVisible();
  expect(isMarcoDocument(saved)).toBe(true);
  expect(saved.citations?.Irrigazione).toEqual(history.proposals.Irrigazione.atoms);
  expect(saved.evidence?.Irrigazione?.join(' ')).toContain('irrigazione regolare');
  await page.reload();
  await choose(page,'Irrigazione');
  await expect(page.getByRole('textbox',{name:'Irrigazione',exact:true})).toHaveValue(history.proposals.Irrigazione.text);
  expect([requests,responses]).toEqual([1,1]);
  expect(calls.filter(action=>action==='marco_save')).toHaveLength(1);
  expect(calls.some(action=>/shopify|sync_field|save_new_product/.test(action))).toBe(false);
});

test('Appunti di prova · scheda privata con etichetta distinta, senza generazione', async ({page}) => {
  const {calls} = await simulate(page);
  const notes = readFileSync(new URL('../../docs/release/editor-botanico-marco/c2/appunti-woodbridge.txt', import.meta.url), 'utf8').trim();
  const name = "Hibiscus syriacus 'Woodbridge'";
  const label = 'Prova privata Woodbridge C.2';
  await page.goto('/admin/products/new');
  await page.getByLabel('Nome botanico').fill(name);
  await page.getByLabel('Etichetta interna della bozza').fill(label);
  await page.getByLabel('Descrizione originale o appunti').fill(notes);
  await page.getByRole('button',{name:'Salva bozza',exact:true}).click();
  await expect(page.getByText('Bozza salvata nell’Admin.',{exact:false})).toBeVisible();
  await page.reload();
  await page.getByRole('button',{name:'Nome e appunti originali'}).click();
  await expect(page.getByLabel('Nome botanico')).toHaveValue(name);
  await expect(page.getByLabel('Etichetta interna della bozza')).toHaveValue(label);
  await expect(page.getByLabel('Descrizione originale o appunti')).toHaveValue(notes);
  expect(calls.filter(action=>action==='marco_save')).toHaveLength(1);
  expect(calls.some(action=>/marco_generate|shopify|sync_field|save_new_product/.test(action))).toBe(false);
});

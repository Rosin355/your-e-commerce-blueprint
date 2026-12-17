import { expect, type Page, test } from '@playwright/test';
import { allMarcoFields, emptyMarcoDocument, marcoVersion } from '../../supabase/functions/_shared/marco-sheet';
const id = 'f668f1bb-e9d4-4d53-a448-7a5129f91ddc', gid = 'gid://shopify/Product/16064564724052';
const ten = {
  description:'Descrizione estesa',short_description:'Descrizione breve',key_benefits:'Punti di forza',
  key_features:'Caratteristiche principali',special_bullets:'Altri punti utili',care_info:'Informazioni di cura',
  come_prendersene_cura:'Come prendersene cura',conosci_meglio_la_tua_pianta:'Conosci meglio la tua pianta',
  attributi_prodotto:'Specifiche rapide',origini_e_habitat:'Origini e habitat',
};
type Scenario = 'faq'|'colors'|'colorsDenied'|'colorsMismatch'|'colorsPartial'|'ten'|'hydrangea'|'structured'|'ambiguous'|'palm'|'rose'|'partial'|'conflict'|'drift'|'forbidden'|'transition'|'warnings'|'gid'|'readback'|'saveError';
async function setup(page: Page, ai = true, scenario?: Scenario) {
  const plantColors = scenario?.startsWith('colors');
  const grants = scenario!=='colorsDenied';
  const colorKeys = ['colore_fiore','colore_foglia'];
  const palm = scenario === 'palm';
  const hydrangea = scenario==='hydrangea';
  const productName = scenario==='ambiguous' ? 'Pianta in offerta - Ø 19' : scenario==='structured' ? 'Hydrangea paniculata' : hydrangea ? 'Hydrangea Paniculata Mega Mindy - Ortensia' : palm ? 'Chamaedorea Elegans' : scenario ? 'Rosa Maizner Fastnacht' : 'Ibisco da giardino';
  const sku = hydrangea ? 'OG_118838' : palm ? 'OG_147243' : scenario ? 'OG_999567' : 'OG-SIM-024';
  const calendar = 'periodo_di_fioritura';
  const messages: string[] = [];
  const writes: string[] = [];
  const intents: string[] = [];
  const live: Record<string,unknown> = {
    short_description:'Un arbusto da fiore.',
    description:'<p>Fioritura estiva abbondante.</p>',
    [calendar]:scenario==='partial'?['Marzo']:['Maggio','Giugno'],
  };
  const local: Record<string,unknown> = {...live,[calendar]:['Maggio','Giugno']};
  const versions: Record<string,number> = {short_description:1, description:1, [calendar]:2};
  let drift = false;
  const keys = new Map<string,string>();
  let document = emptyMarcoDocument('Hibiscus syriacus', 'In estate richiede irrigazione regolare.');
  let revision = 2, state = 'review', version = 1, value = 'Un arbusto da fiore.';
  if (scenario) {
    document.name = productName;
    document.botanicalName = productName;
    if (palm) document.texts.Curiosità = 'Testo già salvato da conservare.';
    else {
      document.texts['Descrizione breve'] = 'Rosa dal profumo intenso.';
      document.texts['Descrizione lunga e dettagliata'] = 'Rosa a fioritura prolungata.';
      document.texts.Fioritura = 'Luglio';
      document.generated.Curiosità = 'Una proposta scartata.';
      revision = 3;
      state = scenario === 'transition' ? 'review' : 'ready';
      if (scenario === 'warnings') document.sourceWarnings = ['Fonte da controllare'];
    }
  }
  let readback = false, release: (()=>void)|undefined;
  if (hydrangea) {
    document=emptyMarcoDocument('', 'In estate richiede irrigazione regolare.');
    state='incomplete';
    live.description=local.description='<p>Un arbusto da fiore.</p><p>Fioritura estiva abbondante.</p>';
  }
  if (scenario==='ten') {
    document=emptyMarcoDocument(productName,'In estate richiede irrigazione regolare.');
    for (const [key,label] of Object.entries(ten)) {
      versions[key]=1;
      const shape = (s:string)=>key==='attributi_prodotto'?[{key:'Foglie',value:s}]:
        ['key_benefits','key_features','special_bullets'].includes(key)?[s]:s;
      local[key]=shape(label+' aggiornato');
      live[key]=shape(label+' precedente');
    }
  }
  if (plantColors) {
    document=emptyMarcoDocument(productName,'Appunti confermati del vivaio.');
    document.botanicalName=productName;
    for (const key of colorKeys) {
      local[key]=null;
      live[key]=null;
      versions[key]=0;
    }
  }
  if (scenario==='faq') {
    document=emptyMarcoDocument(productName,'Fonti controllate.');
    document.texts['Domande frequenti (Q&A)']='Prima domanda?\nPrima risposta.\n\nSeconda domanda?\nSeconda risposta.\n\nTerza domanda?\nTerza risposta.';
    document.warnings['Domande frequenti (Q&A)']='Verificare il presupposto nelle fonti.';
    local.faq=live.faq=null;
    versions.faq=0;
  }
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
  page.on('dialog', (d) => {
    messages.push(d.message());
    return d.message().includes('andranno perse') ? d.dismiss() : d.accept();
  });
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
          roles: scenario==='rose' ? ['admin','editor'] : ['editor'],
          ordinaryCatalog: true,
          canWrite: true,
          canSync: scenario !== 'forbidden',
          canUseAi: ai,
          supportsMarcoPdpFields: true,
          editableFieldKeys: scenario==='faq'?['faq','description']:scenario==='ten'?Object.keys(ten):['description', 'short_description', calendar, 'curiosita',...(plantColors && grants ? colorKeys : [])],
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
        if (readback) {
          readback=false;
          await new Promise<void>(resolve=>{release=resolve;});
        }
        return reply({
          product: {
            productId: id,
            sku,
            entityType: 'simple',
            isActive: true,
            updatedAt: '2026-12-15T08:00:00Z',
          },
          shopifyLive: {
            available: true,
            mapped: true,
            identityVerified: true,
            productId: drift && scenario==='gid' ? gid+'9' : gid,
            publicationStatus: 'ACTIVE',
            siteVisible: true, handle:'rosa-di-prova',
          },
          history: [],
          sections: [{
            key: 'content',
            fields: scenario==='ten' ? [
              {...field,key:'title',label:'Titolo',value:productName,capabilities:{currentValueExists:true}},
              ...Object.entries(ten).map(([key,label])=>({
                ...field,key,label,value:local[key],shopifyLiveValue:live[key],version:versions[key],
                editorType:key==='attributi_prodotto'?'json':Array.isArray(local[key])?'multiselect':'textarea',
                dataType:key==='attributi_prodotto'?'json':Array.isArray(local[key])?'array':'text',
                shopifyDestination:'custom.'+key,shopifyBaselineHash:'hash-'+key,
                syncState:local[key]===live[key]?'SYNCED':'PENDING_SYNC',
              })),
            ] : [
              ...(scenario==='faq'?[{
                ...field,key:'faq',label:'FAQ',editorType:'json',dataType:'json',aiAllowed:false,
                capabilities:{canUpdate:true,currentValueExists:versions.faq>0},
                version:versions.faq||null,expectedUpdateVersion:versions.faq,value:local.faq,
                shopifyDestination:'custom.faq_prodotto',shopifyBaselineHash:'hash-faq',
                shopifyLiveValue:live.faq,syncState:!versions.faq?'INTERNAL_ONLY':local.faq===live.faq?'SYNCED':'PENDING_SYNC',
              }]:[]),
              ...(plantColors ? colorKeys.map(key=>({
                ...field,key,label:key==='colore_fiore'?'Colore fiore':'Colore foglia',
                group:'botanical',manualOnly:true,aiAllowed:false,editorType:'text',appliesTo:'both',
                capabilities:{canUpdate:grants,manualOnly:true,currentValueExists:versions[key]>0},
                version:versions[key]||null,expectedUpdateVersion:versions[key],value:local[key],
                shopifyDestination:'custom.'+key,shopifyBaselineHash:'hash-'+key,shopifySyncAllowed:grants,
                shopifyLiveValue:live[key],syncState:!versions[key]?'INTERNAL_ONLY':local[key]===live[key]?'SYNCED':'PENDING_SYNC',
                shopifyVerifiedAt:live[key]?'2026-12-16T11:00:00Z':null,
              })):[]),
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
                value: productName,
                capabilities: { currentValueExists: true },
              },
              ...(scenario ? [
                {key:'short_description',label:'Descrizione breve',shopifyDestination:'custom.short_intro'},
                {key:'description',label:'Descrizione estesa',shopifyDestination:'product.descriptionHtml',editorType:'richtext'},
                {key:calendar,label:'Fioritura',shopifyDestination:'custom.periodo_di_fioritura',editorType:'month_multiselect',manualOnly:true},
              ].map(def=>({
                ...field,...def,value:local[def.key],shopifyLiveValue:live[def.key],version:versions[def.key],
                shopifyBaselineHash:drift && scenario==='drift' ? 'new-hash' : 'hash-'+def.key,
                syncState:JSON.stringify(local[def.key])===JSON.stringify(live[def.key])?'SYNCED':'PENDING_SYNC',
              })) : []),
              ...(scenario ? [{...field,key:'curiosita',label:'Curiosità',value:'Testo già salvato da conservare.',
                shopifyLiveValue:'Testo già salvato da conservare.',shopifyDestination:'custom.curiosita'}] : [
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
              ]),
            ],
          }],
        });
      case 'marco_open':
        return reply({
          botanicalName: scenario==='structured' ? 'Hydrangea macrophylla' : '',
          row: scenario==='ambiguous'||scenario==='structured' ? null : { document, revision: drift && scenario==='conflict' ? revision+1 : revision, state },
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
          palm ? (['Curiosità','seo_keywords','seo_slug','seo_title','seo_description'].includes(k)?'':'Testo simulato '+k) :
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
            assessments: map((k) => ({ status: palm && k==='Tossicità' ? 'REVIEW_REQUIRED' : generated[k] ? 'SUPPORTED' : 'MISSING', issues: [] })),
          },
        });
      }
      case 'marco_save':
        if (scenario==='saveError') return r.fulfill({json:{ok:false,error:{code:'VERSION_CONFLICT'}}});
        intents.push(p.intent);
        if (p.intent !== 'edit') expect(p.confirm).toBe(true);
        expect(p.version).toBe(revision);
        document = p.document;
        revision++;
        state = p.intent === 'ready' ? 'ready' : p.intent === 'review' ? 'reviewed' : 'review';
        return reply({ revision, state });
      case 'prepare_catalog_approval':
        if (scenario) {
          expect(p.confirm).toBe(true);
          const approvalId = 'approval-'+keys.size;
          keys.set(approvalId,p.command.idempotencyKey);
          return reply({approvalId});
        }
        return reply({ approvalId: 'qa' });
      case 'sync_field':
      case 'update_field':
        if (scenario) {
          const key = p.fieldKey;
          expect(p.confirm).toBe(true);
          expect(keys.get(p.approvalId)).toBe(p.idempotencyKey);
          expect(p.expectedShopifyHash).toBe('hash-'+key);
          expect(p.expectedVersion).toBe(versions[key]);
          writes.push(p.action+':'+key);
          if (p.action==='update_field') {
            expect(key).not.toBe(calendar);
            if(scenario==='colorsPartial' && key==='colore_foglia') return r.fulfill({json:{ok:false,error:{code:'VERSION_CONFLICT'}}});
            local[key]=p.value;
            return reply({result:{version:++versions[key]}});
          }
          if (scenario==='partial' && key==='description') return r.fulfill({json:{ok:true,result:{}}});
          if (scenario==='ten') readback=true;
          if (scenario!=='readback' && !(scenario==='colorsMismatch' && key==='colore_foglia')) live[key]=local[key];
          return reply({result:{syncState:'SYNCED'}});
        }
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
  await expect(page.getByRole('heading', { name: productName })).toBeVisible();
  return { calls, errors, messages, writes, intents, live, local, waiting:()=>!!release,
    resume:()=>{const fn=release;release=undefined;fn?.();}, changeRemote:()=>{drift=true;}, saved:()=>document };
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
    await page.getByText(/Informazioni di partenza per l’AI/).click();
    await page.getByRole('checkbox', { name: /Descrizione estesa/ }).check();
    await page.getByText(/Conferma informazioni/).click();
    await expect(page.getByLabel('Appunti del vivaio')).toHaveValue(/Fioritura estiva/);
    await page.getByText(/Informazioni di partenza per l’AI/).click();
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
  const send = review.getByRole('button', { name: 'Conferma aggiornamento Shopify' });
  await expect(send).toBeDisabled();
  await review.getByRole('checkbox').check();
  await expect(send).toBeEnabled();
  expect(calls.filter((a) => /sync_field|publish|draft|generate/.test(a))).toEqual([]);
  expect(errors).toEqual([]);
});

const shopify = (page:Page) => page.getByRole('button',{name:'Aggiorna Shopify',exact:true});
const panel = (page:Page) => page.getByRole('region',{name:'Sincronizzazione prodotto'});
const confirmSend = (page:Page) => panel(page).getByRole('button',{name:'Conferma aggiornamento Shopify'});

test('Chamaedorea · 18 accettate, 5 mancanti e una aperta, uscita protetta solo per dati temporanei',async({page})=>{
  const f=await setup(page,true,'palm');
  await page.getByRole('button',{name:/Migliora tutta/}).click();
  await expect(page.getByText(/5 dati mancanti/)).toBeVisible();
  for(const button of await page.locator('button[aria-controls^="group-"]').all()) await button.click();
  const picks=page.getByRole('checkbox',{name:/^Seleziona /});
  await expect(picks).toHaveCount(18);
  for(const pick of await picks.all()) await pick.check();
  await page.getByText('Accetta selezionate (18)').click();
  await page.getByRole('button',{name:'Salva bozza'}).click();
  await expect(page.getByText('Bozza salvata nell’Admin. Le modifiche non sono ancora state inviate a Shopify.')).toBeVisible();
  expect(f.saved().texts.Curiosità).toBe('Testo già salvato da conservare.');
  expect(f.saved().texts.Tossicità).toBeUndefined();
  await expect(shopify(page)).toBeDisabled();
  const leave=page.getByRole('link',{name:'Torna ai prodotti',exact:true}).first();
  await leave.click();
  expect(f.messages.at(-1)).toBe('I testi accettati sono stati salvati. Rimangono proposte AI da revisionare che andranno perse uscendo.');
  await page.getByRole('region',{name:'Proposta Tossicità',exact:true}).getByText('Rifiuta proposta').click();
  await expect(shopify(page)).toBeEnabled();
  const unload=()=>page.evaluate(()=>!window.dispatchEvent(new Event('beforeunload',{cancelable:true})));
  expect(await unload()).toBe(false);
  await page.getByRole('button',{name:/Chiudi proposte vuote/}).click();
  await expect(page.getByRole('textbox',{name:'Curiosità',exact:true})).toHaveValue('Testo già salvato da conservare.');
  await shopify(page).click();
  await expect(panel(page).getByText('Invia Curiosità')).toHaveCount(0);
  const count=f.messages.length;
  await leave.click();
  expect(f.messages).toHaveLength(count);
  await expect(page).toHaveURL(/\/admin\/products$/);
  expect(f.calls.filter(c=>c==='marco_generate')).toHaveLength(1);
  expect(f.writes).toEqual([]);
});

test('Rosa · Admin, revisione 3 pronta, due campi verificati, doppio clic e calendario invariato',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  const f=await setup(page,false,'rose');
  await shopify(page).click();
  const box=panel(page);
  await expect(box).toContainText('Campi modificati: 2');
  await expect(box).toContainText('Rosa Maizner Fastnacht');
  await expect(box).toContainText('Un arbusto da fiore.');
  await expect(box).toContainText('Rosa dal profumo intenso.');
  await expect(box.getByRole('checkbox',{checked:true})).toHaveCount(0);
  await expect(confirmSend(page)).toBeDisabled();
  await box.getByText('Seleziona tutti i campi idonei').click();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(0);
  await confirmSend(page).evaluate((b:HTMLButtonElement)=>{b.click(); b.click();});
  await expect(box).toContainText('2 di 2 campi sincronizzati e verificati.');
  expect(f.writes).toEqual(['update_field:short_description','sync_field:short_description','update_field:description','sync_field:description']);
  expect(f.intents).toEqual([]);
  expect(f.errors).toEqual([]);
  await expect(shopify(page)).toBeDisabled();
  await expect(page).toHaveURL('/admin/products/'+id);
});

test('Editor · salvataggio, transizioni esplicite e un solo campo dalla stessa pagina',async({page})=>{
  const f=await setup(page,false,'transition');
  await page.getByRole('button',{name:/^Descrizione breve /}).click();
  await page.getByRole('textbox',{name:'Descrizione breve',exact:true}).fill('Testo revisionato.');
  await expect(shopify(page)).toBeDisabled();
  await page.getByRole('button',{name:'Salva bozza'}).click();
  await shopify(page).click();
  await panel(page).getByLabel('Invia Descrizione breve').check();
  await expect(confirmSend(page)).toBeDisabled();
  await panel(page).getByLabel(/Ho verificato tutta/).check();
  expect(f.intents).toEqual(['edit']);
  await confirmSend(page).click();
  await expect(panel(page)).toContainText('1 di 1 campo sincronizzato e verificato.');
  expect(f.intents).toEqual(['edit','review','ready']);
  expect(f.writes).toEqual(['update_field:short_description','sync_field:short_description']);
  await expect(page).toHaveURL('/admin/products/'+id);
  await expect(page.getByText(/Rev\. 6/)).toBeVisible();
});

test('Esito parziale · primo verificato, secondo incerto, mesi manuali non inviati, nessun retry',async({page})=>{
  const f=await setup(page,false,'partial');
  await shopify(page).click();
  await panel(page).getByText('Seleziona tutti i campi idonei').click();
  await confirmSend(page).click();
  await expect(panel(page)).toContainText('1 di 3 campi sincronizzati e verificati.');
  await expect(panel(page).locator('[data-phase=uncertain]')).toContainText('Descrizione estesa');
  await expect(panel(page).locator('[data-phase=failed]')).toContainText('Fioritura');
  await expect(panel(page)).not.toContainText('100%');
  await expect(confirmSend(page)).toHaveCount(0);
  await capture(page,'parziale',true);
  await panel(page).getByText('Chiudi riepilogo').click();
  await shopify(page).click();
  await expect(panel(page).getByLabel('Invia Descrizione breve')).toHaveCount(0);
  await panel(page).getByLabel('Invia Fioritura').check();
  await confirmSend(page).click();
  await expect(panel(page)).toContainText('1 di 1 campo sincronizzato e verificato.');
  expect(f.writes.filter(k=>k.startsWith('sync_field'))).toEqual(['sync_field:short_description','sync_field:description','sync_field:periodo_di_fioritura']);
  expect(f.intents).toEqual([]);
});
for(const scenario of ['conflict','drift','gid'] as const) {
  test('Nessuna scrittura con confronto scaduto · '+scenario,async({page})=>{
    const f=await setup(page,false,scenario);
    await shopify(page).click();
    await panel(page).getByText('Seleziona tutti i campi idonei').click();
    f.changeRemote();
    await confirmSend(page).click();
    await expect(panel(page)).toContainText('Non aggiornato');
    expect(f.writes).toEqual([]);
    expect(f.intents).toEqual([]);
  });
}
test('Nessuna conferma di successo con ricevuta positiva ma rilettura diversa',async({page})=>{
  const f=await setup(page,false,'readback');
  await shopify(page).click();
  await panel(page).getByLabel('Invia Descrizione breve').check();
  await confirmSend(page).click();
  await expect(panel(page).locator('[data-phase=uncertain]')).toContainText('Descrizione breve');
  await expect(panel(page)).not.toContainText('100%');
  await expect(panel(page).locator('[data-phase=verified]')).toHaveCount(0);
  await expect(panel(page)).not.toContainText('Prodotto aggiornato su Shopify');
  await expect(page.getByText('Sincronizzazione completata',{exact:true})).toHaveCount(0);
  expect(f.writes).toEqual(['update_field:short_description','sync_field:short_description']);
});
test('Salvataggio in conflitto · la copia non salvata rimane protetta',async({page})=>{
  const f=await setup(page,false,'saveError');
  await page.getByRole('button',{name:/^Descrizione breve /}).click();
  const field=page.getByRole('textbox',{name:'Descrizione breve',exact:true});
  await field.fill('Modifica da conservare');
  await page.getByRole('button',{name:'Salva bozza'}).click();
  await expect(page.getByRole('button',{name:'Salva bozza'})).toBeEnabled();
  await expect(field).toHaveValue('Modifica da conservare');
  await expect(shopify(page)).toBeDisabled();
  expect(await page.evaluate(()=>!window.dispatchEvent(new Event('beforeunload',{cancelable:true})))).toBe(true);
  await field.fill('Rosa dal profumo intenso.');
  await expect(shopify(page)).toBeEnabled();
  expect(f.writes).toEqual([]);
});
test('Calendario · modifica manuale locale protetta e ritorno al valore iniziale',async({page})=>{
  const f=await setup(page,false,'rose');
  await page.getByRole('button',{name:/^Calendario stagionale /}).click();
  const card=page.locator('#campo-periodo_di_fioritura');
  await page.locator('#group-5').getByText(/Valori del catalogo e modifica diretta/).click();
  await card.getByRole('button',{name:/^Modifica /}).click();
  await card.getByText('Luglio',{exact:true}).click();
  await expect(shopify(page)).toBeDisabled();
  await page.getByRole('link',{name:'Torna ai prodotti',exact:true}).first().click();
  expect(f.messages.at(-1)).toMatch(/modifiche al catalogo non salvate/);
  await card.getByText('Luglio',{exact:true}).click();
  await expect(shopify(page)).toBeEnabled();
  expect(f.writes).toEqual([]);
});
for(const scenario of ['forbidden','warnings'] as const){
  test('Blocco invio · '+scenario,async({page})=>{
    const f=await setup(page,false,scenario);
    await expect(shopify(page)).toBeDisabled();
    expect(f.writes).toEqual([]);
  });
}

async function capture(page:Page,name:string,review=false) {
  await page.evaluate(()=>document.fonts.ready);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(0);
  if (!process.env.V4_UI_SHOTS) return;
  const path = process.env.V4_UI_SHOTS+'/'+name+'-'+page.viewportSize()!.width+'.png';
  if (review) await panel(page).screenshot({path,animations:'disabled'});
  else await page.screenshot({path,animations:'disabled',fullPage:true});
}

for (const width of [390,768,1280,1440]) {
  test('Hydrangea · conferma unica, due descrizioni e appunti '+width,async({page})=>{
    await page.setViewportSize({width,height:width===390?844:980});
    const f=await setup(page,true,'hydrangea');
    const name=page.getByLabel('Nome botanico e cultivar');
    const generate=page.getByRole('button',{name:/Migliora tutta/});
    await expect(generate).toBeDisabled();
    await expect(name).toBeVisible();
    await expect(name).toHaveValue("Hydrangea paniculata 'Mega Mindy'");
    await expect(page.getByText(/Suggerimento dal titolo/)).toBeVisible();
    await expect(page.getByRole('checkbox',{checked:true})).toHaveCount(0);
    const quick=page.getByRole('button',{name:'Seleziona le informazioni consigliate'});
    await quick.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('checkbox',{checked:true})).toHaveCount(2);
    const short=page.getByRole('checkbox',{name:/Descrizione breve/});
    await short.uncheck();
    await expect(short).not.toBeChecked();
    await short.check();
    await capture(page,'informazioni');
    await page.getByRole('button',{name:'Conferma informazioni'}).click();
    await expect(generate).toBeEnabled();
    await expect(generate).toBeFocused();
    await expect(page.getByRole('list',{name:'Fasi di lavoro'})).toContainText('Non avviata');
    await expect(page.locator('button[aria-controls^=group-]')).toHaveCount(9);
    await capture(page,'sezioni');
    await page.getByText(/Informazioni di partenza per l’AI/).click();
    const notes=page.getByLabel('Appunti del vivaio');
    const text=await notes.inputValue();
    expect(text.startsWith('In estate richiede irrigazione regolare.')).toBe(true);
    expect(text.split('Un arbusto da fiore.')).toHaveLength(2);
    expect(text).toContain('Fioritura estiva abbondante.');
    await notes.fill(text+'\nUna nuova informazione del vivaio.');
    await expect(generate).toBeDisabled();
    await page.getByRole('button',{name:'Conferma informazioni'}).click();
    await page.getByText(/Informazioni di partenza per l’AI/).click();
    await name.fill('Hydrangea paniculata');
    await expect(generate).toBeDisabled();
    expect(f.calls.filter(c=>/generate|save|sync|update/.test(c))).toEqual([]);
    expect(f.errors).toEqual([]);
  });

  test('Dieci riletture controllate · '+width,async({page})=>{
    await page.setViewportSize({width,height:width===390?844:980});
    await page.emulateMedia({reducedMotion:'reduce'});
    const f=await setup(page,false,'ten');
    await shopify(page).click();
    const box=panel(page);
    await expect(box).toContainText('Campi modificati: 10');
    await box.getByText('Seleziona tutti i campi idonei').click();
    await confirmSend(page).click();
    const bar=box.getByRole('progressbar');
    for(let n=0;n<10;n++){
      await expect.poll(f.waiting).toBe(true);
      await expect(bar).toHaveAttribute('aria-valuemax','10');
      await expect(bar).toHaveAttribute('aria-valuenow',String(n));
      await expect(box.getByText(n*10+'%',{exact:true})).toBeVisible();
      await expect(box.locator('[data-phase=verified]')).toHaveCount(n);
      await expect(box.locator('[data-phase=checking]')).toHaveCount(1);
      await expect(box.locator('[data-phase=waiting]')).toHaveCount(9-n);
      await expect(box).not.toContainText('100%');
      await expect(page.getByText('Sincronizzazione completata',{exact:true})).toHaveCount(0);
      if (n===4) await capture(page,'avanzamento',true);
      f.resume();
    }
    await expect(box).toContainText('10 di 10 campi sincronizzati e verificati.');
    await expect(box).toContainText('100%');
    await expect(box.locator('[data-phase=verified]')).toHaveCount(10);
    await expect(box.getByRole('link')).toHaveAttribute('href','/products/rosa-di-prova');
    await expect(page.getByText('Sincronizzazione completata',{exact:true})).toHaveCount(0);
    await capture(page,'ricevuta',true);
    await box.getByText('Chiudi riepilogo').click();
    await expect(page.getByRole('list',{name:'Fasi di lavoro'}).locator('li').last()).toContainText('Completato');
    expect(f.writes).toEqual(Object.keys(ten).map(k=>'sync_field:'+k));
    expect(f.errors).toEqual([]);
  });
}

for (const scenario of ['structured','ambiguous'] as const) {
  test('Identità da confermare · '+scenario, async({page})=>{
    const f=await setup(page,true,scenario);
    const input=page.getByLabel('Nome botanico e cultivar');
    await expect(input).toBeVisible();
    await expect(input).toHaveValue(scenario==='structured'?'Hydrangea macrophylla':'');
    const generate=page.getByRole('button',{name:/Migliora tutta/});
    await expect(generate).toBeDisabled();
    if (scenario==='ambiguous') await input.fill('Hibiscus syriacus');
    const notes=page.getByLabel('Appunti del vivaio');
    await notes.fill('a'.repeat(501));
    const confirm=page.getByRole('button',{name:'Conferma informazioni'});
    await expect(confirm).toBeDisabled();
    await notes.fill('In estate richiede irrigazione regolare.');
    await confirm.click();
    await expect(generate).toBeEnabled();
    expect(f.calls.filter(c=>/generate|save|sync|update/.test(c))).toEqual([]);
  });
}

const colorPicker=(page:Page)=>page.locator('details').filter({has:page.locator('summary').filter({hasText:'Colori della pianta'})});
async function openColors(page:Page) {
  const box=colorPicker(page);
  await box.locator('summary').click();
  return box;
}
async function pickColors(page:Page) {
  const box=await openColors(page);
  const flower=box.getByRole('group',{name:'Colore della fioritura'});
  const leaf=box.getByRole('group',{name:'Colore del fogliame'});
  await expect(flower.getByRole('checkbox')).toHaveCount(11);
  const rose=flower.getByLabel('Rosa',{exact:true});
  await rose.focus();
  await page.keyboard.press('Space');
  await flower.getByText('Rosa',{exact:true}).click();
  await expect(rose).not.toBeChecked();
  await flower.getByText('Rosa',{exact:true}).click();
  await flower.getByText('Bianco',{exact:true}).click();
  await leaf.getByText('Verde',{exact:true}).click();
  await expect(box.getByRole('checkbox',{checked:true})).toHaveCount(3);
  await expect(shopify(page)).toBeDisabled();
  return box;
}
for(const width of [390,1280]) {
  test('Colori V4 · salvataggio, riapertura, invio verificato '+width,async({page})=>{
    await page.setViewportSize({width,height:width===390?844:970});
    const f=await setup(page,false,'colors');
    const box=await pickColors(page);
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
    await capture(page,'admin-colori');
    await page.getByRole('button',{name:'Salva bozza'}).click();
    await expect(box.getByText('Da sincronizzare')).toHaveCount(2);
    expect(f.writes).toEqual(['update_field:colore_fiore','update_field:colore_foglia']);
    expect(f.local.colore_fiore).toBe('Bianco, Rosa');
    expect(f.local.colore_foglia).toBe('Verde');
    expect(f.live.colore_fiore).toBeNull();
    await page.reload();
    await openColors(page);
    await expect(box.getByRole('checkbox',{checked:true})).toHaveCount(3);
    await shopify(page).click();
    await expect(panel(page).getByRole('checkbox',{checked:true})).toHaveCount(0);
    await expect(panel(page)).toContainText('custom.colore_fiore');
    await expect(panel(page)).toContainText('custom.colore_foglia');
    await panel(page).getByText('Seleziona tutti i campi idonei').click();
    await confirmSend(page).click();
    await expect(panel(page)).toContainText('2 di 2 campi sincronizzati e verificati');
    await expect(panel(page).locator('[data-phase=verified]')).toHaveCount(2);
    await capture(page,'ricevuta-colori',true);
    expect(f.writes.slice(2)).toEqual(['sync_field:colore_fiore','sync_field:colore_foglia']);
    expect(f.calls.filter(c=>/generate|marco_save|publish|draft/.test(c))).toEqual([]);
    expect(f.errors).toEqual([]);
    expect(f.live.colore_fiore).toBe('Bianco, Rosa');
    expect(f.live.colore_foglia).toBe('Verde');
  });
}
test('Colori V4 · profilo non abilitato',async({page})=>{
  const f=await setup(page,false,'colorsDenied');
  const box=await openColors(page);
  await expect(box.getByRole('checkbox',{disabled:true})).toHaveCount(22);
  await expect(box.getByText(/Modifica non abilitata/)).toHaveCount(2);
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  await capture(page,'admin-lettura');
  expect(f.writes).toEqual([]);
});
test('Colori V4 · una modifica editoriale e i colori restano separati',async({page})=>{
  const f=await setup(page,false,'colors');
  await pickColors(page);
  await page.getByRole('button',{name:/^Descrizione breve /}).click();
  await page.getByRole('textbox',{name:'Descrizione breve',exact:true}).fill('Testo manuale.');
  await page.getByRole('button',{name:'Salva bozza'}).click();
  await expect(shopify(page)).toBeEnabled();
  expect(f.saved().texts['Descrizione breve']).toBe('Testo manuale.');
  expect(JSON.stringify(f.saved())).not.toContain('Bianco, Rosa');
  expect(f.writes).toHaveLength(2);
  expect(f.intents).toEqual(['edit']);
});
test('Colori V4 · conflitto al salvataggio del secondo colore',async({page})=>{
  const f=await setup(page,false,'colorsPartial');
  const box=await pickColors(page);
  await page.getByRole('button',{name:'Salva bozza'}).click();
  await expect(page.getByRole('alert').filter({hasText:'Colore della fioritura'})).toBeVisible();
  await expect(shopify(page)).toBeDisabled();
  await expect(box.getByRole('checkbox',{checked:true})).toHaveCount(3);
  expect(f.writes).toHaveLength(2);
  expect(f.local.colore_foglia).toBeNull();
});
test('Colori V4 · rilettura discorde al secondo campo',async({page})=>{
  const f=await setup(page,false,'colorsMismatch');
  await pickColors(page);
  await page.getByRole('button',{name:'Salva bozza'}).click();
  await shopify(page).click();
  await panel(page).getByText('Seleziona tutti i campi idonei').click();
  await confirmSend(page).click();
  await expect(panel(page).locator('[data-phase=uncertain]')).toContainText('Colore foglia');
  await expect(panel(page)).toContainText('50%');
  expect(f.writes).toHaveLength(4);
});

for (const width of [390,1280]) test('FAQ P0 · avviso e prima sincronizzazione ' + width,async({page})=>{
  await page.setViewportSize({width,height:890});
  const f=await setup(page,false,'faq');
  await shopify(page).click();
  const select=panel(page).getByRole('checkbox',{name:'Invia FAQ'});
  await expect(select).not.toBeChecked();
  await panel(page).getByText('Seleziona tutti i campi idonei').click();
  await expect(select).toBeChecked();
  await expect(confirmSend(page)).toBeDisabled();
  await expect(panel(page).getByText('Verificare il presupposto nelle fonti.')).toBeVisible();
  expect(f.writes).toEqual([]);
  await panel(page).getByRole('checkbox',{name:/Ho verificato le FAQ/}).check();
  await confirmSend(page).click();
  await expect.poll(()=>f.writes).toEqual(['update_field:faq','sync_field:faq']);
  expect(f.live.faq).toEqual(['Prima','Seconda','Terza'].map(s=>({question:s+' domanda?',answer:s+' risposta.'})));
  expect(f.intents).toEqual([]);
  expect(f.errors).toEqual([]);
});

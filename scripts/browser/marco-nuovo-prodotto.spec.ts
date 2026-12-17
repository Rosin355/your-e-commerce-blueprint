import {test, expect, type Page} from '@playwright/test';
import {emptyMarcoDocument} from '../../supabase/functions/_shared/marco-sheet';
import {projectDraft} from '../../supabase/functions/_shared/admin-draft-view';
const id='11111111-1111-4111-8111-111111111111';
const product='22222222-2222-4222-8222-222222222222';
const operation='33333333-3333-4333-8333-333333333333';
const url='/admin/products/new?bozza='+id;
const next='Continua alla creazione del prodotto';
const calendar='periodo_di_fioritura';
const action=(p:Page,name:string)=>p.getByRole('button',{name,exact:true});
const month=(p:Page,m:string)=>p.getByRole('checkbox',{name:'Fioritura: '+m,exact:true});
const months=(p:Page)=>p.getByText('Calendario',{exact:true}).click();
async function mock(page:Page, mode:'ready'|'review'|'other'|'conflict'|'timeout'|'sku'|'owner'|'linked'|'denied'|'mismatch'|'cancel'|'interrupted'|'warning'='ready') {
  const calls:string[]=[], writes:string[]=[], unexpected:string[]=[];
  const doc=emptyMarcoDocument('Yucca di prova','Fonte di prova');
  doc.texts['Descrizione lunga e dettagliata']='Testo verificato da conservare.';
  if(mode==='warning')doc.sourceWarnings=['Verificare il dato.'];
  doc.texts.Fioritura='Da gennaio a marzo.';
  doc.evidence={Fioritura:['Fonte di prova']};
  doc.citations={Fioritura:[0]};
  let state=mode==='review'?'review':'ready',revision=5,remote='LOCAL_DRAFT',saved:any=null,available=true;
  const keys=['description',calendar,'periodo_di_raccolta','periodo_di_messa_a_dimora','periodo_ottimale_di_potatura'];
  const defs=keys.map((key,i)=>({key,label:['Descrizione estesa','Fioritura','Raccolta','Messa a dimora','Potatura'][i],
    field_group:'botanical',data_type:i?'array':'text',editor_type:i?'multiselect':'richtext',visible:true,editable:true,validation_rules:{},manual_only:false}));
  await page.addInitScript(actor=>localStorage.setItem('sb-127-auth-token',JSON.stringify({
    access_token:'synthetic',refresh_token:'synthetic',token_type:'bearer',expires_at:Date.now()/1000+3600,user:{id:actor,aud:'authenticated'},
  })),mode==='other'?'other':mode==='owner'?'owner':'editor');
  page.on('dialog',d=>void (mode==='cancel' && d.message().includes('DRAFT Shopify') ? d.dismiss() : d.accept()));
  page.on('pageerror',e=>unexpected.push(e.message));
  await page.route('**/*',async r=>{
    const u=new URL(r.request().url());
    if(u.hostname!=='127.0.0.1')return r.abort();
    if(u.pathname.startsWith('/rest/v1/'))return r.fulfill({json:[]});
    if(!u.pathname.startsWith('/functions/v1/'))return r.continue();
    if(u.pathname.endsWith('woo-customer-archive'))return r.fulfill({json:false});
    const p=r.request().postDataJSON();calls.push(p.action);
    const ok=(x:object)=>r.fulfill({json:{ok:true,...x}});
    const fail=(code:string)=>r.fulfill({status:409,json:{ok:false,error:{code,message:code}}});
    switch(p.action){
      case 'get_admin_context':return ok({roles:mode==='owner'?['admin','editor']:['editor'],ordinaryCatalog:true,canWrite:true,
        editableFieldKeys:keys,canSync:true,canUseAi:false,operationalCapabilities:{drafts:true,draftShopify:true}});
      case 'catalog_categories':return ok({canAuthorDraft:true,canSaveDraft:true,canSendDraft:true,categories:[]});
      case 'list_editorial_collections':return ok({collections:[]});
      case 'get_field_definitions':return ok({definitions:defs});
      case 'list_products':return ok({items:[],nextCursor:null});
      case 'marco_list':return ok({items:p.offset===0?Array.from({length:30},(_,i)=>({id:String(i),product_id:product,name:'Esistente '+i,revision:2,state:'ready'})):
        mode==='other'?[]:[{id,product_id:null,name:doc.name,revision,state}]});
      case 'marco_open':
        if(mode==='other'||p.id!==id||p.productId!==null)return fail('FORBIDDEN');
        return ok({row:{document:doc,state,revision:available?revision:revision+1},catalogProductId:saved||mode==='linked'?product:null,history:[],original:''});
      case 'marco_save':
        expect(p.document).toEqual(JSON.parse(JSON.stringify(doc)));
        expect(p.confirm).toBe(true);expect(p.version).toBe(revision);
        state=p.intent==='review'?'reviewed':'ready';
        return ok({revision:++revision,state});
      case 'preview_new_product':
        if(mode==='sku')return fail('SKU_CONFLICT');
        if(mode==='conflict')available=false;
        return ok({canSave:true,shopifySkuVerified:true,warnings:['Codici verificati.']});
      case 'prepare_catalog_approval':
        expect(p.confirm).toBe(true);
        return ok({approvalId:'approval-'+p.command.action});
      case 'save_new_product':
        expect(p.approvalId).toBe('approval-'+p.action);
        expect(p.idempotencyKey).toBe(id);
        expect(p.draft.description).toContain('Testo verificato da conservare.');
        expect(p.draft.variants[0].sku).toBe(p.draft.sku);
        writes.push(p.action);saved=p.draft;
        if(mode==='interrupted')return r.abort();
        return ok({result:{productId:product,operationId:operation,state:remote}});
      case 'get_product':return ok({product:{productId:product,sku:mode==='mismatch'?'DIVERSO':saved?.sku,entityType:'simple',isActive:true,updatedAt:'2026-12-17T09:00:00Z'},
        shopifyLive:{mapped:remote==='VERIFIED_DRAFT',available:false,identityVerified:false},history:[],
        sections:[{key:'content',label:'Testi',fields:[{key:'title',label:'Titolo',value:doc.name,capabilities:{},validationRules:{}}]}]});
      case 'get_product_operations':return ok({canManageDraft:true,ordinaryCatalog:true,canSendDraft:mode!=='denied',canRecover:true,
        operations:[{id:operation,canOperate:true,state:remote,summary:projectDraft(saved??{},new Map()),admin_operation_events:[],created_at:'2026-12-17T09:00:00Z'}]});
      case 'create_shopify_draft':
      case 'recover_shopify_draft':
        expect(p.operationId).toBe(operation);expect(p.confirm).toBe(true);
        expect(p.approvalId).toBe('approval-'+p.action);writes.push(p.action);
        if(mode==='timeout'&&p.action==='create_shopify_draft'){remote='NEEDS_RECONCILIATION';return fail('NEEDS_RECONCILIATION');}
        remote='VERIFIED_DRAFT';return ok({result:{state:remote,productId:product},nativeVerification:[{fieldKey:'title',state:'VERIFIED'}]});
      default:unexpected.push(p.action);return r.abort();
    }
  });
  return {calls,writes,unexpected,saved:()=>saved,revision:()=>revision};
}
async function prepare(page:Page){
  await expect(page.getByLabel('Nome prodotto (obbligatorio)')).toHaveValue('Yucca di prova');
  await page.getByText('Descrizione estesa e sezioni botaniche',{exact:true}).click();
  await page.getByRole('region',{name:'Trasferimento scheda botanica'}).getByRole('button',{name:'Prepara questo campo'}).click();
  await page.getByLabel('Prezzo di vendita 1').fill('12.50');
}
async function preview(page:Page){
  await action(page,'Vai all’anteprima').click();
  await action(page,'Verifica anteprima').click();
}
const save=(page:Page)=>action(page,'Salva bozza nell’Admin');
async function confirmSave(page:Page){
  await page.getByRole('checkbox',{name:'Confermo i dati visualizzati.'}).click();
  await save(page).click();
}
async function fits(page:Page){
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
}
for (const width of [390,1280]) test('P0 · ripresa e calendario manuale '+width,async({page})=>{
  await page.setViewportSize({width,height:844});
  const f=await mock(page,width===390?'ready':'owner');
  await page.goto('/admin/products');
  await page.locator('#ricerca').fill('Yucca');
  await page.getByRole('link',{name:/Cerca «Yucca»/}).click();
  await page.getByRole('link',{name:/Continua modifica · Yucca/}).click();
  await expect(action(page,next)).toBeVisible();
  await months(page);
  await expect(month(page,'Gennaio')).not.toBeChecked();
  await month(page,'Luglio').click();await month(page,'Marzo').click();
  await fits(page);
  await page.reload();
  await months(page);await expect(month(page,'Marzo')).toBeChecked();
  await action(page,next).click();
  await prepare(page);
  await months(page);await expect(month(page,'Luglio')).toBeChecked();
  await fits(page);
  const source=page.getByRole('checkbox',{name:/Confermo la fonte e il valore di fioritura/});
  await source.click();await month(page,'Aprile').click();await expect(source).not.toBeChecked();
  await action(page,'Vai all’anteprima').click();
  await expect(page.getByText('Conferma la fonte di questo dato prima di salvare.')).toBeVisible();
  await source.click();await preview(page);await expect(save(page)).toBeDisabled();
  await confirmSave(page);
  const create=action(page,'Crea DRAFT Shopify');
  await expect(create).toBeVisible();await fits(page);
  expect(f.writes).toEqual(['save_new_product']);
  expect(f.saved().botanical).toEqual({[calendar]:['Marzo','Aprile','Luglio']});
  expect(f.saved().botanicalConfirmedKeys).toEqual([calendar]);
  expect(f.revision()).toBe(5);
  await create.evaluate(button => { (button as HTMLButtonElement).click(); (button as HTMLButtonElement).click(); });
  await expect(page.getByText('Campi riletti e verificati su Shopify')).toBeVisible();
  await expect(page.getByText(/Creazione e collegamento verificati/)).toBeVisible();
  await page.reload();await expect(page.getByText(/Creazione e collegamento verificati/)).toBeVisible();
  await expect(create).toHaveCount(0);expect(f.writes).toEqual(['save_new_product','create_shopify_draft']);
  expect(f.unexpected).toEqual([]);
});
for(const mode of ['review','other','timeout','conflict','sku','linked','denied','mismatch','cancel','interrupted','warning'] as const) test('P0 · '+mode,async({page})=>{
  const f=await mock(page,mode);
  if(mode==='other'){
    await page.goto('/admin/bozze-editoriali?private=1');
    await expect(page.getByText(/Nessuna bozza privata/)).toBeVisible();
    await page.goto(url);await expect.poll(()=>f.calls.includes('marco_open')).toBe(true);
    await expect(action(page,next)).toHaveCount(0);expect(f.writes).toEqual([]);return;
  }
  await page.goto(url);
  if(mode==='warning'){
    await expect(action(page,'Segna come revisionata')).toBeDisabled();
    await expect(action(page,next)).toHaveCount(0);expect(f.writes).toEqual([]);return;
  }
  if(mode==='review')await action(page,'Segna come revisionata').click();
  await action(page,next).click();
  if(mode==='linked'){
    await expect(page.getByText(/Apri il prodotto già associato/)).toBeVisible();
    await expect(save(page)).toHaveCount(0);expect(f.writes).toEqual([]);return;
  }
  await prepare(page);
  if(mode==='review'){expect(f.revision()).toBe(7);expect(f.writes).toEqual([]);return;}
  await preview(page);
  if(mode==='sku'){await expect(page.getByText(/Un codice è già in uso/)).toBeVisible();expect(f.writes).toEqual([]);return;}
  await confirmSave(page);
  if(mode==='conflict'){await expect(page.getByText(/revisione è cambiata/).first()).toBeVisible();expect(f.writes).toEqual([]);return;}
  if(mode==='interrupted'){
    await action(page,'Recupera salvataggio con la stessa richiesta').click();
    await expect(page).toHaveURL(new RegExp('/admin/products/'+product));
    expect(f.writes).toEqual(['save_new_product']);return;
  }
  if(mode==='cancel'){
    await action(page,'Crea DRAFT Shopify').click();
    await expect(action(page,'Crea DRAFT Shopify')).toBeEnabled();
    expect(f.writes).toEqual(['save_new_product']);return;
  }
  if(mode==='denied'||mode==='mismatch'){await expect(page.getByText(/Creazione Shopify non disponibile/)).toBeVisible();await expect(action(page,'Crea DRAFT Shopify')).toHaveCount(0);return;}
  await action(page,'Crea DRAFT Shopify').click();
  await expect(action(page,'Crea DRAFT Shopify')).toHaveCount(0);
  await action(page,'Recupera stato senza ricreare').click();
  await expect(page.getByText(/Creazione e collegamento verificati/)).toBeVisible();
  expect(f.writes).toEqual(['save_new_product','create_shopify_draft','recover_shopify_draft']);
  expect(f.unexpected).toEqual([]);
});

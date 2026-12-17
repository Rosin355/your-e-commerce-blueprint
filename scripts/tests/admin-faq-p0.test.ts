import test from 'node:test';
import assert from 'node:assert/strict';
import {serializeField} from '../../supabase/functions/product-admin-api/serializers.ts';
import {validateCommand} from '../../supabase/functions/_shared/admin-v2-validation.ts';
import {resolveShopifyTarget,serializeValueForShopify} from '../../supabase/functions/_shared/admin-v2-field-policy.ts';
import {performVerifiedShopifyFieldWrite,type ShopifyGraphQL} from '../../supabase/functions/_shared/admin-v2-shopify-field-sync.ts';
import type {FieldDefinition} from '../../supabase/functions/_shared/admin-v2-types.ts';
import {emptyMarcoDocument} from '../../supabase/functions/_shared/marco-sheet.ts';
import {marcoCatalogFields} from '../../src/adminv2/lib/marcoCatalog.ts';
import {parseFaqItems} from '../../src/components/storefront/pdpMetafields.ts';

const def = {key:'faq',visible:true,editable:true,publishable:true,manual_only:false,ai_allowed:true,
  field_group:'content',editor_type:'json',data_type:'json',applies_to:'both',validation_rules:{},
  shopify_mapping:{type:'metafield',namespace:'custom',key:'faq_prodotto'}} as FieldDefinition;
const pairs=[{question:'Dove?',answer:'In vaso.'},{question:'Quando?',answer:'A marzo.'}];
test('FAQ P0 · versione zero solo con scope editoriale, ruolo e prodotto attivo',()=>{
  const ctx={roles:['editor' as const],writeMode:'full' as const,writesEnabled:true,productActive:true,
    scopedActions:['update_field','sync_field'],scopedFieldKeys:['faq'],syncAllowed:true,aiFieldKeys:[]};
  for (const roles of [ctx.roles,[...ctx.roles,'admin' as const]]) {
    const field=serializeField(def,undefined,'variable',{...ctx,roles});
    assert.equal(field.expectedUpdateVersion,0);
    assert.ok(field.shopifySyncAllowed && !field.aiAllowed && field.shopifyDestination==='custom.faq_prodotto');
  }
  for(const delta of [{scopedFieldKeys:[]},{scopedActions:[]},{roles:[]},{productActive:false},{writeMode:'canary' as const}])
    assert.equal(serializeField(def,undefined,'simple',{...ctx,...delta}).expectedUpdateVersion,null);
  assert.equal(serializeField(def,undefined,'variation',ctx).expectedUpdateVersion,null);
  assert.ok(validateCommand('update_field',def,undefined,pairs,{expectedVersion:0,faqEditAllowed:true}).ok);
  assert.ok(!validateCommand('update_field',def,undefined,pairs,{expectedVersion:0}).ok);
  assert.ok(!validateCommand('update_field',def,undefined,pairs,{expectedVersion:1,faqEditAllowed:true}).ok);
  for(const value of [[],[{}],['test'],[{q:'x',a:'y'}],[{...pairs[0],x:1}],[{...pairs[0],answer:' '}],JSON.stringify(pairs)])
    assert.ok(!validateCommand('update_field',def,undefined,value,{expectedVersion:0,faqEditAllowed:true}).ok);
});
test('FAQ P0 · proiezione completa con fonti, nessuna perdita silenziosa',()=>{
  const doc=emptyMarcoDocument('Pianta','Appunti');
  const k='Domande frequenti (Q&A)';
  doc.texts[k]=doc.generated[k]=pairs.map(p=>p.question+'\n'+p.answer).join('\n\n');
  const faq=()=>new Map(marcoCatalogFields(doc)).get('faq');
  assert.equal(faq(),undefined);
  doc.citations={[k]:[0]}; doc.evidence={[k]:['Appunti']};
  assert.deepEqual(faq(),pairs);
  doc.texts[k]+='\n\nSenza risposta?';
  assert.equal(faq(),undefined);
});
test('FAQ P0 · prima scrittura CAS, verifica JSON, PDP, drift, nessun invio duplicato',async()=>{
  const productId='gid://shopify/Product/123',target=resolveShopifyTarget(def)!;
  let remote:string|null=null,writes=0;
  const graphql=(async (query:string,vars:Record<string,unknown>)=>{
    if(query.includes('mutation')) {
      const [m]=vars.metafields as Record<string,unknown>[];
      assert.equal(m.compareDigest,null);assert.equal(m.key,'faq_prodotto');assert.equal(m.type,'json');
      assert.deepEqual(JSON.parse(m.value as string),pairs);
      remote=JSON.stringify(pairs.map(({answer,question})=>({answer,question})));
      writes++;return {metafieldsSet:{userErrors:[]}};
    }
    const key='faq_prodotto',namespace='custom';
    return {product:{id:productId,metafield:remote===null?null:{namespace,key,value:remote,type:'json',compareDigest:'D'}},
      metafieldDefinitions:{nodes:[{key,namespace,type:{name:'json'},access:{storefront:'PUBLIC_READ'}}]}};
  }) as ShopifyGraphQL;
  const run=(expectedRemote:string|null)=>performVerifiedShopifyFieldWrite({productId,sku:'TEST',target,
    expected:serializeValueForShopify(def,pairs),graphql,hasExpectedRemote:true,expectedRemote,
    previousVerifiedAt:null,previousVerifiedValue:null});
  const result=await run(null);
  assert.deepEqual(parseFaqItems({type:'json',value:result.verifiedValue as string}),pairs);
  assert.equal((await run(remote)).writePerformed,false);
  await assert.rejects(run(null),{code:'STATE_DRIFT'});
  assert.equal(writes,1);
});

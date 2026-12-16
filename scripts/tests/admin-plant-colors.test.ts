import {test} from 'node:test';
import assert from 'node:assert/strict';
import {colors,serializeColors} from '../../src/lib/plantColors.ts';
import {COLOR_KEYS,COLOR_PALETTE,canonicalColor,knownColor,sendableColor} from '../../supabase/functions/_shared/admin-plant-colors.ts';
import {validateCommand} from '../../supabase/functions/_shared/admin-v2-validation.ts';
import {calculateFieldCapabilities} from '../../supabase/functions/product-admin-api/capabilities.ts';
import {colorBaselineHash,performVerifiedShopifyFieldWrite,type ShopifyGraphQL} from '../../supabase/functions/_shared/admin-v2-shopify-field-sync.ts';
import type {CurrentValueRow,FieldDefinition} from '../../supabase/functions/_shared/admin-v2-types.ts';

test('OG-TODO-01 · tutte le combinazioni non vuote coincidono con la palette frontend',()=>{
  assert.deepEqual(COLOR_PALETTE,colors);
  for(let n=1;n<2**colors.length;n++){
    assert.ok(canonicalColor(serializeColors(colors.filter((_,i)=>n & (1<<i)))));
  }
  for(const v of ['Rosa, Bianco','Rosa, Rosa','Bianco,Rosa','Rosa, ','Rosa\n','rosso','',null,['Verde'],{},2]) {
    assert.equal(canonicalColor(v),false);
  }
  assert.ok(knownColor('bianco; ROSA'));
  assert.ok(!knownColor('rosso porpora'));
});

for (const key of COLOR_KEYS) {
  const def={key,manual_only:true,ai_allowed:false,publishable:true,visible:true,editable:true,field_group:'botanical',
    data_type:'text',editor_type:'text',applies_to:'both',validation_rules:{},shopify_mapping:{key,type:'metafield',namespace:'custom'}} as FieldDefinition;
  const row={field_key:key,value_text:'Bianco',value_origin:'manual',version:1,is_locked:false,publish_blocked:false,review_status:'approved'} as CurrentValueRow;
  const ctx={roles:['editor' as const],writeMode:'full' as const,productActive:true,scopedActions:['update_field'],scopedFieldKeys:[key],writesEnabled:true};
  test(key+' · nessuna prima compilazione senza ambito e registro esatti',()=>{
    const options={expectedVersion:0,colorEditAllowed:true};
    assert.ok(validateCommand('update_field',def,undefined,'Bianco',options).ok);
    assert.ok(!validateCommand('update_field',def,undefined,'Bianco',{expectedVersion:0,allowLockedManual:true}).ok);
    assert.ok(!validateCommand('update_field',def,undefined,'Bianco',{...options,expectedVersion:1}).ok);
    assert.ok(!calculateFieldCapabilities(def,undefined,'variation',ctx).canUpdate);
    for(const patch of [{scopedFieldKeys:[]},{scopedActions:[]},{writesEnabled:false},{productActive:false}]) {
      assert.ok(!calculateFieldCapabilities(def,undefined,'simple',{...ctx,...patch}).canUpdate);
    }
    for (const patch of [{ai_allowed:true},{manual_only:false},{shopify_mapping:{...def.shopify_mapping,key:'altro'}},{publishable:false}]) {
      assert.ok(!validateCommand('update_field',{...def,...patch},undefined,'Verde',options).ok);
    }
  });
  test(key+' · storico e lock intatti anche per Admin, solo valori manuali approvati in uscita',()=>{
    assert.ok(sendableColor(row));
    for (const patch of [{is_locked:true},{value_text:'verde intenso'},{value_json:['Rosa']},{publish_blocked:true}]) {
      const current={...row,...patch};
      assert.ok(!validateCommand('update_field',def,current,'Verde',{expectedVersion:1,colorEditAllowed:true,allowLockedManual:true}).ok);
      assert.ok(!sendableColor(current));
    }
    assert.ok(!sendableColor({...row,value_origin:'ai'}));
    assert.ok(!sendableColor({...row,review_status:'legacy_unverified'}));
    for (const action of ['clear_field','confirm_legacy_value','reject_legacy_value'] as const) {
      assert.ok(!validateCommand(action,def,row,'Verde',{expectedVersion:1,colorEditAllowed:true,confirm:true}).ok);
    }
  });
}

test('OG-TODO-01 · modifica concorrente dopo conferma e prima della mutation', async()=>{
  const key='colore_fiore';
  const productId='gid://shopify/Product/123';
  const target={kind:'metafield',namespace:'custom',key,valueType:'single_line_text_field'} as const;
  const field={namespace:'custom',key,type:target.valueType,value:'Rosa',compareDigest:'A'};
  const expectedColorHash=await colorBaselineHash(productId,'SKU',key,field);
  let mutations=0;
  for(const patch of [{compareDigest:'B'},{value:'rosa chiaro'},{type:'json'},{compareDigest:''}]){
    const graphql=(async (query:string)=>{
      if(query.includes('mutation')) mutations++;
      return {product:{id:productId,metafield:{...field,...patch}},
        metafieldDefinitions:{nodes:[{key,namespace:'custom',type:{name:field.type},access:{storefront:'PUBLIC_READ'}}]}};
    }) as ShopifyGraphQL;
    await assert.rejects(performVerifiedShopifyFieldWrite({productId,sku:'SKU',target,expected:'Blu',expectedRemote:'Rosa',
      previousVerifiedAt:null,previousVerifiedValue:null,hasExpectedRemote:true,expectedColorHash,graphql}),
      {code:patch.compareDigest==='B'?'STATE_DRIFT':'BLOCK_SYNC'});
  }
  assert.equal(mutations,0);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {MARCO_PDP_FIELDS} from '../../supabase/functions/_shared/marco-pdp-fields.ts';
import {catalogAllowed} from '../../supabase/functions/_shared/admin-catalog-policy.ts';
import {calculateFieldCapabilities} from '../../supabase/functions/product-admin-api/capabilities.ts';
import type {FieldDefinition} from '../../supabase/functions/product-admin-api/types.ts';
import type {AuthContext} from '../../supabase/functions/_shared/admin-v2-types.ts';
const keys=['attributi_prodotto','origini_e_habitat','conosci_meglio_la_tua_pianta','come_prendersene_cura','care_info','curiosita'];
for (const key of keys) test('titolare e Marco: modifica e prima scrittura '+key,()=>{
 const def:FieldDefinition={key,label:key,field_group:'botanical',editor_type:key==='attributi_prodotto'?'json':'textarea',data_type:key==='attributi_prodotto'?'json':'text',visible:true,editable:true,ai_allowed:false,manual_only:key==='curiosita',publishable:true,required:false,protected_on_reimport:true,applies_to:'product',sort_order:1,help_text:null,validation_rules:{},shopify_mapping:{type:'metafield',namespace:'custom',key},review_policy:'none'};
 for (const roles of [['admin','editor'],['editor']] as const) {
  const auth:AuthContext={userId:'fixture',roles:[...roles],catalogGrant:{enabled:true,capabilities:['edit'],fieldKeys:keys}};
  assert.equal(catalogAllowed(auth,'edit',key),true);
  const c=calculateFieldCapabilities(def,undefined,'simple',{roles:[...roles],writesEnabled:true,writeMode:'full',scopedFieldKeys:keys,scopedActions:['update_field']});
  assert.equal(c.canUpdate,true);
  assert.equal(c.currentValueExists,false);
  assert.equal(c.updateBlockReason,'allowed');
  assert.equal(c.canSuggestAi,false);
  assert.equal(calculateFieldCapabilities(def,undefined,'simple',{roles:[...roles],writesEnabled:true,writeMode:'full',scopedFieldKeys:[]}).canUpdate,false);
 }
});
test('perimetro sei chiavi esatte e nessun privilegio implicito altri staff',()=>{
 assert.deepEqual([...MARCO_PDP_FIELDS],keys);
 assert.equal(catalogAllowed({userId:'other',roles:['editor'],catalogGrant:{enabled:true,capabilities:['edit'],fieldKeys:['title']}},'edit','care_info'),false);
 assert.equal(catalogAllowed({userId:'other',roles:['user'],catalogGrant:{enabled:true,capabilities:['edit'],fieldKeys:keys}},'edit','care_info'),false);
});

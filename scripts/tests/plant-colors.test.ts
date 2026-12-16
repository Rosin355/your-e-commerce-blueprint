import {test} from 'node:test';
import assert from 'node:assert/strict';
import {colorCounts, colors, matchesColors, readColors, serializeColors, colorKeys} from '../../src/lib/plantColors.ts';
import {resolveShopifyTarget,serializeValueForShopify} from '../../supabase/functions/_shared/admin-v2-field-policy.ts';
import type {FieldDefinition} from '../../supabase/functions/_shared/admin-v2-types.ts';
import {validColorTarget,eligibleField} from '../../src/adminv2/lib/marcoSync.ts';
import type {AdminField} from '../../src/adminv2/lib/adminApi';

test('Palette e andata/ritorno indipendenti dall’ordine di selezione',()=>{
  assert.equal(colors.length,11);
  assert.deepEqual(readColors(serializeColors([...colors].reverse())).selected,colors);
  assert.equal(serializeColors(['Rosa','Bianco','Rosa']),'Bianco, Rosa');
  assert.deepEqual(readColors(' rosso;Rosso | verde, ROSA ').selected,['Rosa','Rosso','Verde']);
  assert.deepEqual(readColors('rosso porpora, verde intenso').selected,[]);
});
test('Conteggio per prodotto, unione dei colori, nessuna deduzione da testo o variante',()=>{
  const mixed={node:{flowerColor:{value:'Bianco, Rosa'},leafColor:{value:'Verde, Bianco'}}};
  const none={node:{flowerColor:null,title:'Rosa',options:[{name:'Colore',values:['Blu']}]}};
  assert.deepEqual([...colorCounts([mixed,none])],[['Bianco',1],['Rosa',1],['Verde',1]]);
  assert.ok(matchesColors(none,[]));
  assert.ok(!matchesColors(none,['Blu','Rosa']));
  assert.ok(matchesColors(mixed,['Blu','Verde']));
  assert.ok(!matchesColors({node:{flowerColor:{value:'Blu',type:'list.metaobject_reference'}}},['Blu']));
});
for(const key of colorKeys){
  test('Mapping effettivo del registro · '+key,()=>{
    const definition={key,manual_only:true,ai_allowed:false,data_type:'text',editor_type:'text',publishable:true,
      shopify_mapping:{key,type:'metafield',namespace:'custom'}} as FieldDefinition;
    assert.deepEqual(resolveShopifyTarget(definition),{kind:'metafield',key,namespace:'custom',valueType:'single_line_text_field'});
    assert.equal(serializeValueForShopify(definition,serializeColors(['Blu','Rosa'])),'Rosa, Blu');
    const f={key,manualOnly:true,aiAllowed:false,dataType:'text',editorType:'text',shopifyDestination:'custom.'+key,
      shopifySyncSupported:true,shopifySyncAllowed:true,shopifyBaselineHash:'test',version:1,
      value:'Rosa, Blu',origin:'manual',capabilities:{currentValueExists:true,canUpdate:true}} as AdminField;
    assert.ok(validColorTarget(f) && eligibleField(f));
    for (const patch of [{origin:'ai'},{manualOnly:false},{aiAllowed:true},{shopifyDestination:'shopify.flower-color'},
      {shopifyLiveValue:'verde intenso'},{shopifySyncAllowed:false},{locked:true},{shopifyBaselineHash:null}]) {
      assert.equal(eligibleField({...f,...patch} as AdminField),false);
    }
  });
}

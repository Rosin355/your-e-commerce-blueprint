import { useState } from 'react';
import {
  colorKeys, plantColorLabels, readColors, serializeColors, type PlantColor, type PlantColorKey,
} from '../../lib/plantColors';
import { callAdminApi, callCatalogCommand, type AdminField, type ProductDetail } from '../lib/adminApi';
import { fieldWriteVersion } from '../lib/fieldWriteVersion';
import { validColorTarget } from '../lib/marcoSync';
import type { WorkspaceCatalog } from './MarcoProductWorkspace';

type Edit = { selected:PlantColor[]; version:number; hash:string; gid:string };
type Edits = Partial<Record<PlantColorKey,Edit>>;

export function initial(field:AdminField) {
  return readColors(field.capabilities.currentValueExists ? field.value : field.shopifyLiveValue);
}

export function blocked(c:WorkspaceCatalog,field:AdminField|undefined,edit?:Edit) {
  if (!field || !validColorTarget(field)) return 'Definizione colore non disponibile.';
  if (field.locked || field.capabilities.isLocked) return 'Valore protetto. Selezione in sola lettura.';
  if (!c.context.canWrite || !c.context.ordinaryCatalog || !c.context.editableFieldKeys?.includes(field.key) ||
      !field.capabilities.canUpdate || fieldWriteVersion(field)===null) return 'Modifica non abilitata per questo profilo.';
  if (field.publishBlocked || field.shopifySyncBlockReason || !field.shopifyBaselineHash ||
      !c.live.identityVerified || !c.live.productId || !c.live.available || !c.live.mapped) return 'Verifica del prodotto non disponibile.';
  if (initial(field).unknown.length || readColors(field.shopifyLiveValue).unknown.length) {
    return 'Valore storico fuori palette. Conservato senza conversione automatica.';
  }
  if (edit && (edit.version!==fieldWriteVersion(field) || edit.hash!==field.shopifyBaselineHash ||
      edit.gid!==c.live.productId)) return 'I dati sono cambiati. Annulla la selezione e ricontrolla il campo.';
  return '';
}

export function usePlantColors(c?:WorkspaceCatalog) {
  const [edits,setEdits] = useState<Edits>({});
  const pending=colorKeys.filter(key=>edits[key]);
  const lookup=(key:PlantColorKey)=>c?.colorFields.find(f=>f.key===key);
  function discard(key:PlantColorKey) {
    setEdits(current=>{const next={...current};delete next[key];return next;});
  }
  function select(key:PlantColorKey, selected:PlantColor[]) {
    const field=lookup(key);
    if (!field || !c || blocked(c,field,edits[key])) return;
    if (serializeColors(selected)===serializeColors(initial(field).selected)) return discard(key);
    const edit = {selected,version:fieldWriteVersion(field)!,hash:field.shopifyBaselineHash!,gid:c.live.productId!};
    setEdits(prev=>({...prev,[key]:edit}));
  }
  const dirty=!!pending.length;
  const invalid=pending.some(key=>!edits[key]!.selected.length || !c || blocked(c,lookup(key),edits[key]));
  function confirmSave() {
    if (!dirty) return true;
    if (invalid) return false;
    return window.confirm('Salvare nel catalogo Admin senza inviare a Shopify?\n'+pending.map(key=>
      plantColorLabels[key]+' · '+serializeColors(edits[key]!.selected)).join('\n'));
  }
  async function save() {
    if (!c || !dirty) return;
    const saved:string[]=[];
    try {
      for (const key of pending) {
        const edit=edits[key]!;
        const value=serializeColors(edit.selected);
        if (!value || blocked(c,lookup(key),edit)) throw Error('Selezione cambiata. Controlla il campo.');
        const productId=c.productId;
        const result=await callCatalogCommand<{result?:{version?:number}}>({
          action:'update_field',productId,fieldKey:key,value,
          expectedVersion:edit.version,expectedShopifyHash:edit.hash,
        },{reviewed:true,inline:true});
        const data=await callAdminApi<ProductDetail>({action:'get_product',productId},undefined,{inline:true});
        const after=data.sections.flatMap(s=>s.fields).find(f=>f.key===key);
        if (data.product.productId!==productId || data.product.sku!==c.sku || !data.shopifyLive.identityVerified ||
          data.shopifyLive.productId!==edit.gid || !after || !validColorTarget(after) ||
          after.value!==value || after.version!==edit.version+1 || after.reviewStatus!=='approved' ||
          (result.result?.version!=null && result.result.version!==after.version)) {
          throw Error('Rilettura del catalogo non confermata. Controlla lo storico.');
        }
        discard(key);
        saved.push(plantColorLabels[key]);
      }
    } catch (e) {
      const prefix=saved.length ? 'Salvato nell’Admin · '+saved.join(', ')+'. ' : '';
      throw Error(prefix+(e instanceof Error ? e.message : 'Salvataggio colori interrotto.'));
    } finally {
      await c.refresh();
    }
  }
  return {dirty,invalid,save,confirmSave,select,edits,discard};
}

export type ColorForm=ReturnType<typeof usePlantColors>;

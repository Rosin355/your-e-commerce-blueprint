import { Palette } from 'lucide-react';
import { PlantColors } from '../../components/PlantColors';
import { colorKeys, plantColorLabels } from '../../lib/plantColors';
import { matchesLive } from '../lib/marcoSync';
import type { WorkspaceCatalog } from './MarcoProductWorkspace';
import { blocked, initial, type ColorForm } from './usePlantColors';

export default function PlantColorSection({catalog:c,form}:{catalog:WorkspaceCatalog;form:ColorForm}) {
  const hasSelection=form.dirty;
  return <details className="rounded-xl border bg-card px-4 py-3 text-sm">
    <summary className="font-medium">
      <Palette aria-hidden className="mr-2 inline size-4 text-primary"/>Colori della pianta
      <span className="ml-2 text-xs font-normal text-muted-foreground">{hasSelection?'Modifiche non salvate':'Selezione manuale'}</span>
    </summary>
    <p className="mt-2 text-muted-foreground">Scegli uno o più colori per ogni parte della pianta. Salva la bozza prima di aggiornare Shopify.</p>
    {colorKeys.map(key=>{
      const field=c.colorFields.find(f=>f.key===key);
      const edit=form.edits[key];
      const reason=blocked(c,field,edit);
      const selected=edit?.selected ?? (field ? initial(field).selected : []);
      const status=edit ? 'Modifiche non salvate' : field?.syncState==='SYNC_ERROR' ? 'Invio da controllare' :
        field && c.live.identityVerified && field.syncState==='SYNCED' && field.shopifyVerifiedAt && matchesLive(field,field.value)
          ? 'Verificato su Shopify' : field && c.approved.some(i=>i.field.key===key) && c.canSync ?
          'Da sincronizzare' : field?.value ? 'Salvato nell’Admin' : field?.shopifyLiveValue ? 'Su Shopify' : 'Da compilare';
      return <div key={key} className="mt-4 border-t pt-4">
        <fieldset disabled={!!reason} className="min-w-0 disabled:[&_label]:cursor-not-allowed">
          <legend className="mb-2 font-semibold">{plantColorLabels[key]}</legend>
          <PlantColors selected={selected} onChange={values=>form.select(key,values)}/>
        </fieldset>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span role="status" className={edit?'text-amber-900':'text-muted-foreground'}>{status}</span>
          {edit && <button type="button" className="text-primary underline" onClick={()=>form.discard(key)}>Annulla selezione</button>}
        </div>
        {edit && !selected.length && <p role="alert">Scegli almeno un colore o annulla la modifica. La cancellazione del campo non è prevista.</p>}
        {reason && <p className="mt-1 text-xs text-muted-foreground">{reason}</p>}
        {field && (field.value || field.shopifyLiveValue) && <p className="mt-1 text-xs text-muted-foreground">
          Admin · {String(field.value || '—')} · Shopify · {String(field.shopifyLiveValue || '—')}
        </p>}
      </div>;
    })}
  </details>;
}

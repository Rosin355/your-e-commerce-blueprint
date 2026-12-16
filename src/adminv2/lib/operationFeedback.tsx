import { Loader2 } from 'lucide-react';
import { toast } from '@/components/ssntl/toast';
import { Island, IslandCompact } from '@/components/ssntl/island';

const operations = {
  update_field: ['Salvataggio in corso…','Modifiche salvate'],
  marco_save: ['Salvataggio della scheda…','Bozza botanica salvata'],
  save_new_product: ['Salvataggio della bozza…','Bozza salvata nell’Admin'],
  sync_field: ['Verifica Shopify in corso…','Sincronizzazione completata'],
  create_shopify_draft: ['Creazione della bozza Shopify…','Bozza Shopify verificata'],
  recover_shopify_draft: ['Verifica della bozza Shopify…','Bozza Shopify verificata'],
  upload_catalog_image: ['Caricamento immagine in corso…','Immagine disponibile'],
  marco_generate: ['Sto preparando la proposta botanica…','Proposta pronta per la revisione'],
  generate_ai_suggestion: ['Generazione AI in corso…','Proposta pronta per la revisione'],
  suggest_confirmed_field: ['Generazione AI in corso…','Proposta pronta per la revisione'],
  accept_ai_suggestion: ['Salvataggio in corso…','Proposta accettata'],
  reject_ai_suggestion: ['Rifiuto della proposta…','Proposta rifiutata'],
  marco_suspend: ['Aggiornamento della disponibilità AI…','Disponibilità AI aggiornata'],
  marco_limits: ['Salvataggio dei limiti…','Limiti salvati'],
  marco_costs: ['Lettura dei consumi…','Consumi aggiornati'],
  list_products: ['Ricerca prodotti in corso…', ''],
  get_product: ['Caricamento prodotto in corso…', ''],
  get_source_baseline: ['Caricamento dati del prodotto…', ''],
} as const;

const pending = new Map<symbol,string>();
const islandId = 'marco-activity';
function refreshActivity() {
  const active = [...pending.values()];
  if (!active.length) { toast.dismiss(islandId); return; }
  const label = active.length === 1 ? active[0] : active.length + ' operazioni in corso';
  toast.custom(() => <Island label="Operazioni in corso" announce={label}><IslandCompact>
    <Loader2 className="size-5 shrink-0 animate-spin" aria-hidden="true"/><strong>{label}</strong>
  </IslandCompact></Island>, {id:islandId,duration:Infinity,dismissible:false,closeButton:false});
}

export function operationError(cause: unknown) {
  const code = cause && typeof cause === 'object' && 'code' in cause ? cause.code : '';
  if (code === 'FORBIDDEN' || code === 'UNAUTHENTICATED') return 'Verifica l’accesso e i permessi del tuo account.';
  if (code === 'VERSION_CONFLICT' || code === 'STATE_DRIFT') return 'Il valore è cambiato. Rileggi la scheda prima di continuare.';
  if (['SYNC_VERIFY_FAILED','NEEDS_RECONCILIATION','REVIEW_REQUIRED'].includes(String(code))) return 'Verifica necessaria. Rileggi la stessa operazione prima di continuare.';
  return 'Operazione non confermata. Controlla la connessione e i dettagli della scheda.';
}

export async function notifyOperation<T>(body: Record<string,unknown>, run: () => Promise<T>, options: { explicit?: boolean; inline?: boolean } = {}): Promise<T> {
  const action = String(body.action);
  if (!Object.prototype.hasOwnProperty.call(operations,action)) return run();
  const [loading,success] = operations[action as keyof typeof operations];
  const id = ['marco',action,body.productId ?? body.operationId ?? body.id ?? body.requestKey ?? '',body.fieldKey ?? body.target ?? ''].join(':');
  if (action === 'marco_costs') {
    if (!options.explicit) {
      try { return await run(); }
      catch (cause) {
        toast.error('Lettura consumi non riuscita', {id, description:operationError(cause), duration:Infinity});
        throw cause;
      }
    }
    const request = run();
    toast.promise(request,{id,loading,success:() => ({message:success,duration:6000}),
      error:cause => ({message:'Lettura consumi non riuscita',description:operationError(cause),duration:Infinity})});
    return request;
  }
  const token = Symbol();
  if (!options.inline) {
    pending.set(token,loading);
    refreshActivity();
  }
  try {
    const result = await run();
    const response = result as {ok?:boolean;result?:{code?:string;state?:string;syncState?:string}};
    if (response == null || response.ok === false) throw new Error('Risposta non confermata.');
    if (!success) return result;
    if (action === 'sync_field' && response?.result?.syncState !== 'SYNCED' && response?.result?.code !== 'SYNCED' ||
      ['create_shopify_draft','recover_shopify_draft'].includes(action) && response?.result?.state !== 'VERIFIED_DRAFT') {
      throw Object.assign(new Error('Verifica necessaria. Rileggi la stessa operazione.'),{code:'NEEDS_RECONCILIATION'});
    }
    // Inline multi-field feedback replaces only the toast, never the receipt checks above.
    if (options.inline) return result;
    if (response?.result?.code === 'NO_CHANGE') {
      toast.info('Il valore era già aggiornato',{id});
      return result;
    }
    const previous = toast.getToasts().find(t=>t.id===id);
    const count = previous && 'type' in previous && previous.type==='success' ? Number(previous.description?.toString().match(/Operazioni confermate: (\d+)/)?.[1] ?? 1)+1 : 1;
    toast.success(success,{id,duration:6000,description:count>1 ? 'Operazioni confermate: '+count :
      action==='sync_field' ? 'Il campo approvato è stato verificato su Shopify.' : undefined});
    return result;
  } catch (error) {
    if (options.inline) throw error;
    if (error && typeof error === 'object' && (('code' in error && error.code === 'CANCELLED') || ('name' in error && error.name === 'AbortError'))) throw error;
    const uncertainShopify = ['sync_field','create_shopify_draft','recover_shopify_draft'].includes(action) &&
      !['FORBIDDEN','UNAUTHENTICATED','VERSION_CONFLICT','STATE_DRIFT','BLOCK_SYNC'].includes(String((error as {code?:string})?.code));
    const message = uncertainShopify ? 'Verifica necessaria. Controlla la ricevuta e rileggi lo stesso prodotto.' : operationError(error);
    toast.error(message.startsWith('Verifica necessaria')?'Verifica necessaria':'Operazione non riuscita',{id,description:message});
    throw error;
  } finally { if (pending.delete(token)) refreshActivity(); }
}

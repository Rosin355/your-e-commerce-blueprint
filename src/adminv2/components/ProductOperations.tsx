import NewProductSteps from './NewProductSteps';
import { useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { callAdminApi, callCatalogCommand } from '../lib/adminApi';
import { useAuth } from '@/hooks/useAuth';
import DraftVerificationError from './DraftVerificationError';
import DraftSummaryView from './DraftSummaryView';
import type { DraftSummary } from '../../../supabase/functions/_shared/admin-draft-view';
import type { ProductDetail } from '../lib/adminApi';
import { siteState } from '../lib/labels';
import { OPERATION_LABELS } from '../lib/operationalApi';
interface BotanicalReview { hash: string; entries: [string, unknown][]; completed: boolean; canConfirm: boolean }

function HistoricalBotany({ review, pending, confirm }: { review: BotanicalReview; pending: boolean; confirm: (keys: string[]) => void }) {
  const [checked, setChecked] = useState<string[]>([]);
  if (review.completed) return <p role="status">Conferma botanica registrata su questa bozza interna.</p>;
  return <fieldset disabled={!review.canConfirm || pending} className="space-y-2">
    <legend>Conferma i valori salvati prima dell’invio</legend>
    {review.entries.map(([key, value]) => <label key={key} className="flex gap-2">
      <input type="checkbox" checked={checked.includes(key)} onChange={e => {
        const selected = e.target.checked;
        setChecked(previous => selected ? [...previous, key] : previous.filter(item => item !== key));
      }} />
      {key.replace(/_/g, ' ')} · {typeof value === 'string' ? value : JSON.stringify(value)}
    </label>)}
    <Button disabled={checked.length !== review.entries.length} onClick={() => confirm(checked)}>Conferma sulla bozza interna</Button>
  </fieldset>;
}

export default function ProductOperations({ productId, live, creation, sku }: { sku?: string; creation?: string|null; productId: string; live: ProductDetail['shopifyLive'] }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ['admin', 'operations', productId, user?.id],
    queryFn: () =>
      callAdminApi<
        {
          canManageDraft: boolean;
          ordinaryCatalog?: boolean;
          canSendDraft: boolean;
          canRecover: boolean;
          approvedOperationId: string | null;
          operations: {
            id: string;
            state: string;
            canOperate?: boolean;
            botanicalReview?: BotanicalReview;
            summary?: DraftSummary;
            created_at: string;
            admin_operation_events: { state: string; created_at: string }[];
          }[];
        }
      >({ action: 'get_product_operations', productId }),
    enabled: Boolean(user),
    retry: false,
  });
  const creating = useRef<string | null>(null);
  const [uncertain,setUncertain] = useState<string>();
  const command = useMutation({
    mutationFn: (input: { action: string; operationId: string; expectedHash?: string; botanicalConfirmedKeys?: string[] }) =>
      callCatalogCommand<{
        nativeVerification?: { fieldKey: string; state: string }[];
        metafieldVerification?: { fieldKey: string; namespace: string; key: string; value: string; state: string }[];
      }>({ ...input }, {reviewed: !!creation && input.action==='create_shopify_draft' && query.data?.ordinaryCatalog===true}),
    onError: (error, input) => {
      if (creation && input.action==='create_shopify_draft' && (error as {code?:string}).code!=='CANCELLED') setUncertain(input.operationId);
    },
    onSettled: () => Promise.all([
      query.refetch(),
      queryClient.invalidateQueries({ queryKey: ['admin', 'product', productId, user?.id] }),
    ]).finally(()=>{creating.current=null;}),
  });
  const state = <p className='font-medium' role='status'>{siteState(live, query.data?.operations[0]?.state, live.mapped)}</p>;
  if (query.isError) {
    return (
      <p className='text-sm' role='status'>
        {siteState(live)}. Storico e riepilogo della bozza non disponibili in questo ambiente.
        {creation && <Button disabled={query.isFetching} onClick={()=>void query.refetch()}>Rileggi lo stato</Button>}
      </p>
    );
  }
  if (creation && query.isLoading) return <p role="status">Rilettura del prodotto salvato…</p>;
  if (creation && !query.data?.operations.some(op=>op.id===creation)) {
    return <p role="alert">Operazione non verificata. <Button onClick={()=>void query.refetch()}>Rileggi lo stato</Button></p>;
  }
  if (!query.data?.operations.length) return state;
  const canRecover = query.data.canRecover;
  const receipt = command.variables?.operationId === creation ? command.data : undefined;
  const verified = [
    ...(receipt?.nativeVerification ?? []).map(field => ({...field, label: field.fieldKey})),
    ...(receipt?.metafieldVerification ?? []).map(field => ({...field, label: field.namespace+'.'+field.key+' · '+field.value})),
  ].filter(field => field.state === 'VERIFIED');
  return (
    <section className='space-y-3 rounded-lg border p-4'>
      {state}
      {query.data.operations.filter(op=>!creation || op.id===creation).map((op) => (
        <div key={op.id} className='space-y-2'>
          {creation && <>
            <NewProductSteps current={3} complete={op.state==='VERIFIED_DRAFT'}/>
            <h2 className="text-lg font-semibold">Prodotto salvato nel catalogo interno</h2>
            {op.state==='LOCAL_DRAFT' && (op.canOperate && query.data.canManageDraft && query.data.canSendDraft && op.summary?.sku && op.summary.sku===sku && !live.mapped
              ? <p>Verifica il riepilogo e lo SKU. La conferma crea una sola bozza Shopify fuori vendita.</p>
              : <p role="status">Creazione Shopify non disponibile. Controlla l’account, le autorizzazioni e il collegamento al prodotto.</p>)}
          </>}
          <p className='text-sm'>Ultima operazione registrata · {OPERATION_LABELS[op.state] ?? 'Stato da verificare'}</p>
          <p className='text-sm'>{new Date(op.created_at).toLocaleString('it-IT')}</p>
          {op.summary ? <section className='space-y-2'>
            <h2 className='font-semibold'>Riepilogo della bozza interna salvata</h2>
            <p className='text-sm'>Dati registrati alla creazione. Le modifiche successive sono nei campi editoriali sotto. Le categorie mostrano la selezione salvata. I nomi sono quelli verificabili oggi nel catalogo o nella collezione collegata.</p>
            <DraftSummaryView saved draft={op.summary} />
          </section> : op.state === 'LOCAL_DRAFT' && <p role='status'>Riepilogo della bozza non disponibile per questa versione o account.</p>}

            {op.state === 'VERIFIED_DRAFT' && <p>Creazione e collegamento verificati. Per lo stato dei singoli campi consulta il confronto con Shopify.</p>}
            {op.botanicalReview && <HistoricalBotany key={op.id + op.botanicalReview.hash} review={op.botanicalReview} pending={command.isPending}
              confirm={keys => command.mutate({action:'save_new_product', operationId:op.id, expectedHash:op.botanicalReview?.hash, botanicalConfirmedKeys:keys})} />}
            {uncertain===op.id && op.state==='LOCAL_DRAFT' && <p role="alert">
              Esito da verificare. Nessuna seconda creazione automatica. <Button variant="outline" disabled={command.isPending || query.isFetching}
                onClick={async()=>{const result=await query.refetch(); if(result.isSuccess && result.data.operations.some(item=>item.id===op.id && item.state==='LOCAL_DRAFT')) setUncertain(undefined);}}>
                Rileggi lo stato prima di proseguire
              </Button>
            </p>}
            {uncertain!==op.id && (!creation || (op.canOperate===true && op.summary?.sku && op.summary.sku===sku && !live.mapped)) && op.canOperate !== false && (!op.botanicalReview || op.botanicalReview.completed) && query.data.canManageDraft && query.data.canSendDraft && (query.data.ordinaryCatalog || query.data.approvedOperationId === op.id) && op.state === 'LOCAL_DRAFT' && (
              <div className='space-y-2'>
                <Button variant="shopify"
                  disabled={command.isPending || !query.data.canSendDraft || (!query.data.ordinaryCatalog && query.data.approvedOperationId !== op.id)}
                  onClick={() => {
                    if (creating.current || command.isPending) return;
                    if (window.confirm(creation ? 'Creare un solo DRAFT Shopify per lo SKU '+op.summary?.sku+'? Il prodotto resterà fuori vendita.' : 'Creare una bozza Shopify senza pubblicarla?')) {
                      creating.current=op.id;
                      command.mutate({ action: 'create_shopify_draft', operationId: op.id });
                    }
                  }}
                >
                  {creation ? 'Crea DRAFT Shopify' : 'Crea bozza Shopify'}
                </Button>
              </div>
            )}
            {(!creation || op.canOperate===true) && op.canOperate !== false && query.data.canManageDraft && canRecover && (query.data.ordinaryCatalog || query.data.approvedOperationId === op.id) && ['IN_FLIGHT', 'NEEDS_RECONCILIATION'].includes(op.state) && (
              <div className='space-y-2'>
                <Button variant="shopify"
                  disabled={command.isPending || !canRecover || (!query.data.ordinaryCatalog && query.data.approvedOperationId !== op.id)}
                  onClick={() =>
                    command.mutate({ action: 'recover_shopify_draft', operationId: op.id })}
                >
                  Recupera stato senza ricreare
                </Button>
              </div>
            )}
          {creation === op.id && op.state === 'VERIFIED_DRAFT' && verified.length > 0 && (
            <details>
              <summary className="cursor-pointer">Campi riletti e verificati su Shopify</summary>
              <ul className="break-words">{verified.map(field =>
                <li key={field.fieldKey}>{field.label}</li>
              )}</ul>
            </details>
          )}
          <details><summary className='cursor-pointer'>Storico delle sincronizzazioni</summary>
            <ul className='text-sm'>
              {op.admin_operation_events.map((e, i) => (
                <li key={i}>
                  {OPERATION_LABELS[e.state] ?? 'Verifica richiesta'} —{' '}
                  {new Date(e.created_at).toLocaleString('it-IT')}
                </li>
              ))}
            </ul>
          </details>
        </div>
      ))}
      {command.isError && <DraftVerificationError error={command.error} />}
      <p className='text-sm'>
        Pubblicazione e inventario richiedono una verifica operativa separata.
      </p>
    </section>
  );
}

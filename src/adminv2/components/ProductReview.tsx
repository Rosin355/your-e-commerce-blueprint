import { ProductFaq } from '../../components/storefront/ProductFaq';
import { useEffect, useRef, useState } from 'react';
import ShopifyProgress, { type SyncProgress } from './ShopifyProgress';
import { Button } from '@/components/ui/button';
import type { DraftRow } from './MarcoBotanicalEditor';
import { eligibleField, matchesLive, sameValue } from '../lib/marcoSync';
import { type AdminField, callAdminAiApi, callAdminApi, callCatalogCommand, type ProductDetail } from '../lib/adminApi';
import { normalizeEditorValue, parseFaqValue } from '../lib/fieldValueCodecs';
import { fieldWriteVersion } from '../lib/fieldWriteVersion';
import ValueDisplay from './ValueDisplay';
import AiErrorNotice from './AiErrorNotice';

export type StagedField = { value: unknown; version: number | null; hash?: string; revision: number };
interface UnifiedReview {
  row: DraftRow;
  sku: string;
  progress?: SyncProgress;
  onProgress: (run?: SyncProgress) => void;
  onRevision: (row: Pick<DraftRow, 'revision' | 'state'>) => void;
  onSending: (active: boolean) => void;
}

export interface ReviewItem {
  botanical?: boolean;
  field: AdminField;
  change: StagedField;
  send: boolean;
}
async function verifyRevision(productId: string, snapshot: DraftRow) {
  const { row } = await callAdminAiApi<{row: DraftRow | null}>({
    action: 'marco_open', id: productId, productId, catalogTransfer: true,
  });
  if (!row || row.state !== snapshot.state || row.revision !== snapshot.revision ||
    !sameValue(row.document, snapshot.document)) {
    throw new Error('La revisione botanica è cambiata. Riapri la scheda prima di continuare.');
  }
}

// The confirmation applies to the whole saved revision. Never advance on a catalog-only send.
async function advanceRevision(productId: string, flow: UnifiedReview, inline: boolean) {
  let snapshot = flow.row;
  await verifyRevision(productId, snapshot);
  for (const intent of ['review', 'ready'] as const) {
    if (snapshot.state === 'ready' || (intent === 'review' && snapshot.state === 'reviewed')) continue;
    const { revision, state } = await callAdminAiApi<Pick<DraftRow,'revision'|'state'>>({
      action:'marco_save', id:productId, productId, document:snapshot.document,
      version:snapshot.revision, intent, confirm:true,
    }, {inline});
    if (revision !== snapshot.revision + 1 || state !== (intent === 'review' ? 'reviewed' : 'ready')) {
      throw new Error('Passaggio editoriale non confermato. Rileggi la revisione.');
    }
    snapshot = {...snapshot, revision, state};
    flow.onRevision({revision, state});
  }
  return snapshot;
}
function FaqPreview({ value }: { value: unknown }) {
  const parsed = parseFaqValue(value);
  if (parsed.kind !== 'supported' || !parsed.items.length) return <ValueDisplay value={value} label="FAQ" />;
  return <div className="my-2 rounded-lg border bg-background">
    <p className="p-4 font-medium text-primary">Anteprima · {parsed.items.length} FAQ</p>
    <ProductFaq items={parsed.items} expandAll />
  </div>;
}

export default function ProductReview(
  { productId, title, live: identity, items, onDone, onRefresh, savedOnly = false, openRequest, blocked, unified, onSaving }: {
    productId: string;
    title: string;
    live: ProductDetail["shopifyLive"];
    savedOnly?: boolean;
    openRequest?: number;
    blocked?: boolean;
    items: ReviewItem[];
    unified?: UnifiedReview;
    onSaving?: (saving: boolean) => void;
    onDone: (fieldKey: string) => void;
    onRefresh: () => Promise<unknown>;
  },
) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [done, setDone] = useState<string[]>([]);
  const [review, setReview] = useState<ReviewItem[]>();
  const [snapshot, setSnapshot] = useState<DraftRow>();
  const [confirmed, setConfirmed] = useState(false);
  const [verifiedSend,setVerifiedSend] = useState(false);
  const reviewIdentity = useRef<string|null>(null);
  const submitting = useRef(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [faqChecked, setFaqChecked] = useState(false);
  const handled = useRef(0);
  useEffect(() => {
    if (openRequest===undefined || submitting.current) return;
    if (review && (blocked || !identity.identityVerified || identity.productId!==reviewIdentity.current)) {
      setReview(undefined);
      setSelected([]);
    }
    if (!openRequest || handled.current===openRequest) return;
    handled.current = openRequest;
    if (blocked || busy || review || !items.length || !identity.identityVerified || !identity.productId || error) return;
    reviewIdentity.current = identity.productId;
    setFaqChecked(false);
    setSnapshot(unified?.row);
    setConfirmed(false);
    unified?.onProgress(undefined);
    setReview(items);
    setSelected([]);
    setDone([]);
    setVerifiedSend(false);
  },[openRequest,blocked,identity.productId,identity.identityVerified,busy,items,error,review,unified]);
  const chosen = review?.filter(item => !item.send || selected.includes(item.field.key)) ?? [];
  const faqWarning = snapshot?.document.warnings?.['Domande frequenti (Q&A)'];
  const needsFaqCheck = !!faqWarning && !faqChecked &&
    chosen.some(item => item.botanical && item.field.key === 'faq');
  const transfer = chosen.some(item => item.botanical);
  const transition = transfer && snapshot?.state !== 'ready';
  const stale = !!unified && (!sameValue(snapshot, unified.row) || !review?.every(item =>
    items.some(other => other.field.key === item.field.key && sameValue(other.change, item.change) &&
      other.botanical === item.botanical && other.field.shopifyDestination === item.field.shopifyDestination)));
  async function submit() {
    if (blocked || !review || submitting.current || error || !chosen.length || stale ||
      needsFaqCheck || (transition && !confirmed)) return;
    submitting.current = true;
    setBusy(true);
    unified?.onSending(true);
    onSaving?.(true);
    setDone([]);
    // Freeze the selection before the first request. Never derive progress from refreshed props.
    const fields = chosen.map(({field, change}) => ({
      key: field.key,
      label: field.key === 'faq' && Array.isArray(change.value) ? field.label + ' · ' + change.value.length + ' FAQ' : field.label,
    }));
    const inline = !!unified && fields.length > 1;
    let completed = 0;
    function progress(phase: SyncProgress['phase']) {
      unified?.onProgress({fields, verified:completed, phase});
    }
    progress('preparing');
    async function readProduct() {
      const detail = await callAdminApi<ProductDetail>({ action: 'get_product', productId }, undefined, {inline});
      const {product, shopifyLive: live} = detail;
      if (product.productId !== productId || (unified && (product.sku !== unified.sku ||
        !product.isActive || product.entityType === 'variation' || !live.mapped || !live.available ||
        !live.identityVerified || live.productId !== reviewIdentity.current))) {
        throw new Error('Identità prodotto cambiata.');
      }
      return {fields:detail.sections.flatMap(s => s.fields), live};
    }
    function checkField(item: ReviewItem, detail: Awaited<ReturnType<typeof readProduct>>) {
      const {field, change, send} = item;
      const before = detail.fields.find(f => f.key === field.key);
      if (!before?.capabilities.canUpdate || fieldWriteVersion(before) !== change.version ||
        before.shopifyBaselineHash !== change.hash ||
        (send && (!detail.live.identityVerified || detail.live.productId !== reviewIdentity.current ||
          !before.shopifySyncAllowed || !change.hash)) ||
        (unified && (!eligibleField(before) || before.shopifyDestination !== field.shopifyDestination ||
          !sameValue(before.value, field.value) || !sameValue(before.shopifyLiveValue, field.shopifyLiveValue) ||
          before.syncState !== field.syncState || before.reviewStatus !== field.reviewStatus ||
          (item.botanical && (before.manualOnly || before.capabilities.manualOnly))))) {
        throw new Error('Il confronto è cambiato. Rileggi ' + field.label + '.');
      }
      return before;
    }
    let activeField = '';
    let verifyingShopify = false;
    let sent = false;
    try {
      let current = unified ? await readProduct() : undefined;
      if (current) for (const item of chosen) checkField(item, current);
      const ready = unified && transfer ? await advanceRevision(productId, unified, inline) : undefined;
      for (const item of chosen) {
        const { field, change, send } = item;
        activeField = field.label;
        verifyingShopify = false;
        // The Shopify read-back also provides the next field's version and baseline.
        const detail = current ?? await readProduct();
        const before = checkField(item, detail);
        if (ready && item.botanical) await verifyRevision(productId, ready);
        let saved = before;
        let after = detail.live;
        const needsSave = !savedOnly || item.botanical;
        if (!needsSave) {
          if (!sameValue(saved.value,change.value)) throw new Error('Il valore approvato è cambiato. Rileggi ' + field.label + '.');
        } else {
          const normalized = normalizeEditorValue(before, change.value);
          if (normalized.ok === false) throw new Error(normalized.message);
          progress('saving');
          const receipt = await callCatalogCommand<{result?:{version?:number}}>({
            action: 'update_field',
            productId,
            fieldKey: field.key,
            value: normalized.value,
            expectedVersion: change.version,
            expectedShopifyHash: change.hash,
          }, { reviewed: true, inline });
          const refreshed = await readProduct();
          const updated = refreshed.fields.find(f => f.key === field.key);
          if (!updated || !sameValue(updated.value, normalized.value) ||
            (unified && (!eligibleField(updated) || updated.version !== (change.version ?? 0) + 1 ||
              (receipt.result?.version != null && updated.version !== receipt.result.version)))) {
            throw new Error('Controllare il salvataggio locale di ' + field.label + '.');
          }
          saved = updated;
          after = refreshed.live;
        }
        if (send) {
          if (
            !after.identityVerified || after.productId !== reviewIdentity.current || !saved.shopifySyncAllowed || saved.version === null ||
            saved.shopifyBaselineHash !== change.hash ||
            (savedOnly && ((!needsSave && saved.version !== change.version) || saved.publishBlocked || saved.reviewStatus !== "approved" || saved.shopifyDestination !== field.shopifyDestination))
          ) throw new Error('Shopify è cambiato dopo il salvataggio di ' + field.label + '.');
          if (ready && item.botanical) await verifyRevision(productId, ready);
          verifyingShopify = true;
          progress('sending');
          await callCatalogCommand({
            action: 'sync_field',
            productId,
            fieldKey: field.key,
            expectedVersion: saved.version,
            expectedShopifyHash: change.hash,
          }, {
            reviewed: true, inline,
            verifyReadback: unified ? async () => {
              progress('checking');
              current = await readProduct();
              const readback = current.fields.find(f => f.key === field.key);
              if (!readback || readback.shopifyDestination !== field.shopifyDestination ||
                !sameValue(readback.value, change.value) || readback.syncState !== 'SYNCED' ||
                !readback.shopifyBaselineHash || !matchesLive(readback, change.value)) {
                throw new Error('Rilettura Shopify non confermata.');
              }
            } : undefined,
          });
        }
        completed++;
        verifyingShopify = false;
        sent ||= send;
        if (unified) progress(completed===fields.length ? 'success' : 'preparing');
        else setDone(
          (old) => [...old, field.label + (send ? ' · aggiornamento verificato' : ' · salvato in Admin')],
        );
        onDone(field.key);
      }
      setVerifiedSend(sent);
      setReview(undefined);
    } catch (e) {
      const code = (e as {code?:string})?.code ?? '';
      const uncertain = verifyingShopify && !['FORBIDDEN','UNAUTHENTICATED','BLOCK_SYNC','STATE_DRIFT'].includes(code);
      progress(uncertain ? 'uncertain' : 'failed');
      setError([
        activeField && activeField+' ·', e instanceof Error ? e.message : 'Operazione interrotta.',
        !unified && uncertain && 'Esito incerto su Shopify: ' + activeField + '.',
        'Controlla lo storico e rileggi i valori prima di proseguire.',
      ].filter(Boolean).join(' '));
    } finally {
      try {
        await onRefresh();
      } finally {
        submitting.current = false;
        setBusy(false);
        unified?.onSending(false);
        onSaving?.(false);
      }
    }
  }
  if (unified?.progress) {
    const href = identity.siteVisible && identity.handle && identity.identityVerified &&
      identity.productId===reviewIdentity.current ? '/products/'+encodeURIComponent(identity.handle) : undefined;
    return <section id="invio-shopify" aria-label="Sincronizzazione prodotto">
      <ShopifyProgress run={unified.progress} title={title} error={error} href={href}
        close={()=>{
          if (submitting.current) return;
          setReview(undefined);
          setSelected([]);
          setError('');
          setVerifiedSend(false);
          unified.onProgress(undefined);
          document.getElementById('marco-sync')?.focus();
        }}/>
    </section>;
  }
  if (!items.length && !review && !done.length && !error && openRequest===undefined) return null;
  return (
    <section id={savedOnly?'invio-shopify':'revisione-catalogo'} tabIndex={-1} className={openRequest!==undefined && !review && !done.length && !error ? 'scroll-mt-32' : 'scroll-mt-32 space-y-3 rounded-lg border p-4'} aria-label={savedOnly ? 'Sincronizzazione prodotto' : 'Revisione modifiche'}>
      {(review || openRequest===undefined) && <h2 className='font-semibold'>{savedOnly ? 'Aggiorna il prodotto su Shopify' : 'Modifiche preparate'}</h2>}
      {openRequest===undefined && !review && !!items.length && (
        <Button
          variant='editorial'
          onClick={() => {
            reviewIdentity.current = identity.productId;
            setVerifiedSend(false);
            setReview(items);
            setSelected([]);
            setDone([]);
          }}
        >
          {savedOnly ? 'Controlla e invia '+items.length+(items.length===1?' campo':' campi')+' a Shopify' : 'Rivedi modifiche ('+items.length+')'}
        </Button>
      )}
      {review && (
        <>
          <p className="font-semibold">{title}</p>
          {review.some(i=>i.send) && <>
            <p>Identità Shopify verificata · {reviewIdentity.current} · Campi selezionati: {selected.length}</p>
            {identity.publicationStatus === 'ACTIVE' && <p>Il prodotto è già attivo. Le modifiche inviate possono essere visibili ai clienti.</p>}
          </>}
          {unified && <>
            <p>Campi modificati: {review.length}. L’invio procede un campo alla volta.</p>
            <Button variant="outline" className="h-auto whitespace-normal" disabled={busy || stale || !!error} onClick={() =>
              setSelected(selected.length === review.length ? [] : review.map(i=>i.field.key))}>
              {selected.length === review.length ? 'Deseleziona tutti' : 'Seleziona tutti i campi idonei'}
            </Button>
          </>}
          {review.some(i => i.send && i.field.key === 'faq') && !selected.includes('faq') && (
            <p className="text-sm text-amber-900" role="status">FAQ non selezionate. Per includerle scegli «Invia FAQ».</p>
          )}
          <ul className='space-y-3'>
            {review.map(({ field, change, send, botanical }) => (
              <li key={field.key} className='rounded border p-3'>
                {send && <label><input type="checkbox" disabled={busy || stale || !!error} checked={selected.includes(field.key)}
                  onChange={event => setSelected(keys => event.target.checked ? [...keys,field.key] : keys.filter(key => key !== field.key))}/> Invia {field.label}{field.key === 'faq' && Array.isArray(change.value) && ' (' + change.value.length + ')'}</label>}
                <strong className="block">{field.label}</strong>
                {botanical && field.key === 'faq' && faqWarning && (
                  <div className="my-2 rounded border border-amber-300 p-3 text-amber-900">
                    <p>{faqWarning}</p>
                    <label><input type="checkbox" checked={faqChecked} disabled={busy || stale || !!error}
                      onChange={event => setFaqChecked(event.target.checked)} />{' '}
                      Ho verificato le FAQ nelle fonti e risolto i dubbi segnalati.
                    </label>
                  </div>
                )}
                <p>{send ? 'Shopify · '+(field.shopifyDestination ?? field.label) : 'Solo Admin'}</p>
                <p>{send ? 'Valore Shopify corrente' : 'Valore attuale'}</p>
                <ValueDisplay
                  richText={field.editorType === 'richtext'}
                  value={send ? field.shopifyLiveValue : field.value}
                  label={field.label}
                />
                {botanical && !sameValue(field.value, field.shopifyLiveValue) && field.value != null &&
                  <><p>Valore da sostituire nel catalogo interno</p><ValueDisplay richText={field.editorType==='richtext'} value={field.value} label={field.label}/></>}
                <p>{botanical ? 'Nuovo valore dalla revisione ' + snapshot?.revision : savedOnly ? 'Valore approvato nell’Admin' : 'Valore da salvare nell’Admin'}</p>
                {field.key === 'faq' ? <FaqPreview value={change.value} /> : <ValueDisplay
                  richText={field.editorType === 'richtext'}
                  value={change.value}
                  label={field.label}
                />}
              </li>
            ))}
          </ul>
          {transition && <label className="block">
            <input type="checkbox" checked={confirmed} disabled={busy || stale || !!error}
              onChange={event=>setConfirmed(event.target.checked)} />{' '}
            {snapshot?.state === 'reviewed'
              ? 'Confermo che la scheda revisionata è pronta per la sincronizzazione.'
              : 'Ho verificato tutta la scheda e confermo di segnarla come revisionata e pronta per la sincronizzazione.'}
          </label>}
          {transfer && <p>La conferma salva nel catalogo e invia a Shopify solo i campi selezionati.</p>}
          {stale && !busy && !error && <p role="alert">Il confronto è cambiato. Chiudi e riapri il riepilogo.</p>}
          <div className='flex flex-wrap gap-2'>
            <Button
              variant='outline'
              disabled={busy}
              onClick={() => {
                setReview(undefined);
                setError('');
              }}
            >
              Chiudi riepilogo
            </Button>
            <Button
              variant='shopify'
              className={unified ? 'h-auto whitespace-normal' : undefined}
              disabled={blocked || stale || needsFaqCheck || (transition && !confirmed) || busy || !!error || (review.every(i=>i.send) && !selected.length) ||
                !review.every((i) =>
                  items.some((v) => v.field.key === i.field.key && v.change.revision === i.change.revision)
                )}
              onClick={() => void submit()}
            >
              {unified ? (busy ? 'Aggiornamento prodotto su Shopify...' : 'Conferma aggiornamento Shopify')
                : busy ? 'Operazione in corso…' : (savedOnly || selected.length || review.every(i=>i.send)) ? 'Conferma invio dei campi selezionati' : 'Conferma salvataggio interno'}
            </Button>
          </div>
        </>
      )}
      {verifiedSend && identity.siteVisible && identity.handle && identity.identityVerified &&
        identity.productId === reviewIdentity.current && <a className="underline" href={'/products/'+encodeURIComponent(identity.handle)}>Apri la pagina prodotto per verificare le modifiche</a>}
      {error && (unified ? <div role="alert" className="rounded border border-destructive p-3 text-sm">
        {error}
        {!review && <Button variant="link" onClick={()=>setError('')}>Chiudi esito</Button>}
      </div> : <AiErrorNotice>{error}</AiErrorNotice>)}
      {!!done.length && <ul role='status'>{done.map((s) => <li key={s}>{s}</li>)}</ul>}
    </section>
  );
}

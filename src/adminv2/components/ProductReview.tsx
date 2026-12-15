import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { type AdminField, callAdminApi, callCatalogCommand, type ProductDetail } from '../lib/adminApi';
import { normalizeEditorValue } from '../lib/fieldValueCodecs';
import { fieldWriteVersion } from '../lib/fieldWriteVersion';
import ValueDisplay from './ValueDisplay';
import AiErrorNotice from './AiErrorNotice';

export type StagedField = { value: unknown; version: number | null; hash?: string; revision: number };
interface Item {
  field: AdminField;
  change: StagedField;
  send: boolean;
}
function equal(a: unknown, b: unknown) {
  return JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
}
export default function ProductReview(
  { productId, title, live: identity, items, onDone, onRefresh, savedOnly = false, openRequest, blocked }: {
    productId: string;
    title: string;
    live: ProductDetail["shopifyLive"];
    savedOnly?: boolean;
    openRequest?: number;
    blocked?: boolean;
    items: Item[];
    onDone: (fieldKey: string) => void;
    onRefresh: () => Promise<unknown>;
  },
) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [done, setDone] = useState<string[]>([]);
  const [review, setReview] = useState<Item[]>();
  const [verifiedSend,setVerifiedSend] = useState(false);
  const reviewIdentity = useRef<string|null>(null);
  const submitting = useRef(false);
  const [selected, setSelected] = useState<string[]>([]);
  const handled = useRef(0);
  useEffect(() => {
    if (openRequest===undefined) return;
    if (blocked || !identity.identityVerified || identity.productId!==reviewIdentity.current) {
      setReview(undefined);
      setSelected([]);
    }
    if (!openRequest || handled.current===openRequest) return;
    handled.current = openRequest;
    if (blocked || busy || review || !items.length || !identity.identityVerified || !identity.productId || error) return;
    reviewIdentity.current = identity.productId;
    setReview(items);
    setSelected([]);
    setDone([]);
    setVerifiedSend(false);
  },[openRequest,blocked,identity.productId,identity.identityVerified,busy,items,error,review]);
  async function submit() {
    if (blocked || !review || submitting.current || error) return;
    submitting.current = true;
    setBusy(true);
    setDone([]);
    async function getField(key: string) {
      const detail = await callAdminApi<ProductDetail>({ action: 'get_product', productId });
      if (detail.product.productId !== productId) throw new Error('Identità prodotto cambiata.');
      return {
        field: detail.sections.flatMap((s) => s.fields).find((f) => f.key === key),
        live: detail.shopifyLive,
      };
    }
    let activeField = '';
    let verifyingShopify = false;
    let sent = false;
    try {
      for (const { field, change, send } of review.filter(item => !item.send || selected.includes(item.field.key))) {
        activeField = field.label;
        verifyingShopify = false;
        const { field: before, live } = await getField(field.key);
        if (
          !before?.capabilities.canUpdate || fieldWriteVersion(before) !== change.version ||
          before.shopifyBaselineHash !== change.hash ||
          (send && (!live.identityVerified || live.productId !== reviewIdentity.current || !before.shopifySyncAllowed || !change.hash))
        ) throw new Error('Il confronto è cambiato. Rileggi ' + field.label + '.');
        let saved = before;
        let after = live;
        if (savedOnly) {
          if (!equal(saved.value,change.value)) throw new Error('Il valore approvato è cambiato. Rileggi ' + field.label + '.');
        } else {
          const normalized = normalizeEditorValue(before, change.value);
          if (normalized.ok === false) throw new Error(normalized.message);
          await callCatalogCommand({
            action: 'update_field',
            productId,
            fieldKey: field.key,
            value: normalized.value,
            expectedVersion: change.version,
            expectedShopifyHash: change.hash,
          }, { reviewed: true });
          const refreshed = await getField(field.key);
          if (!refreshed.field || !equal(refreshed.field.value, normalized.value)) {
            throw new Error('Controllare il salvataggio locale di ' + field.label + '.');
          }
          saved = refreshed.field;
          after = refreshed.live;
        }
        if (send) {
          if (
            !after.identityVerified || after.productId !== reviewIdentity.current || !saved.shopifySyncAllowed || saved.version === null ||
            saved.shopifyBaselineHash !== change.hash ||
            (savedOnly && (saved.version !== change.version || saved.publishBlocked || saved.reviewStatus !== "approved" || saved.shopifyDestination !== field.shopifyDestination))
          ) throw new Error('Shopify è cambiato dopo il salvataggio di ' + field.label + '.');
          verifyingShopify = true;
          await callCatalogCommand({
            action: 'sync_field',
            productId,
            fieldKey: field.key,
            expectedVersion: saved.version,
            expectedShopifyHash: change.hash,
          }, { reviewed: true });
        }
        sent ||= send;
        setDone(
          (old) => [...old, field.label + (send ? ' · aggiornamento verificato' : ' · salvato in Admin')],
        );
        onDone(field.key);
      }
      setVerifiedSend(sent);
      setReview(undefined);
    } catch (e) {
      setError(
        activeField + ' · ' + (verifyingShopify ? 'Verifica necessaria. ' : '') +
        (e instanceof Error ? e.message : 'Esito incerto.') +
          ' Controlla lo storico e rileggi i valori prima di proseguire.',
      );
    } finally {
      try {
        await onRefresh();
      } finally {
        submitting.current = false;
        setBusy(false);
      }
    }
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
          <ul className='space-y-3'>
            {review.map(({ field, change, send }) => (
              <li key={field.key} className='rounded border p-3'>
                {send && <label><input type="checkbox" disabled={busy} checked={selected.includes(field.key)}
                  onChange={event => setSelected(keys => event.target.checked ? [...keys,field.key] : keys.filter(key => key !== field.key))}/> Invia {field.label}</label>}
                <strong className="block">{field.label}</strong>
                <p>{send ? 'Shopify · '+(field.shopifyDestination ?? field.label) : 'Solo Admin'}</p>
                <p>{send ? 'Valore Shopify corrente' : 'Valore attuale'}</p>
                <ValueDisplay
                  richText={field.editorType === 'richtext'}
                  value={send ? field.shopifyLiveValue : field.value}
                  label={field.label}
                />
                <p>{savedOnly ? 'Valore approvato nell’Admin' : 'Valore da salvare nell’Admin'}</p>
                <ValueDisplay
                  richText={field.editorType === 'richtext'}
                  value={change.value}
                  label={field.label}
                />
              </li>
            ))}
          </ul>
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
              disabled={blocked || busy || !!error || (review.every(i=>i.send) && !selected.length) ||
                !review.every((i) =>
                  items.some((v) => v.field.key === i.field.key && v.change.revision === i.change.revision)
                )}
              onClick={() => void submit()}
            >
              {busy ? 'Operazione in corso…' : (savedOnly || selected.length || review.every(i=>i.send)) ? 'Conferma invio dei campi selezionati' : 'Conferma salvataggio interno'}
            </Button>
          </div>
        </>
      )}
      {verifiedSend && identity.siteVisible && identity.handle && identity.identityVerified &&
        identity.productId === reviewIdentity.current && <a className="underline" href={'/products/'+encodeURIComponent(identity.handle)}>Apri la pagina prodotto per verificare le modifiche</a>}
      {error && <AiErrorNotice>{error}</AiErrorNotice>}
      {!!done.length && <ul role='status'>{done.map((s) => <li key={s}>{s}</li>)}</ul>}
    </section>
  );
}

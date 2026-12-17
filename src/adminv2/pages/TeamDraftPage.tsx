// P0 — Anteprima in sola lettura di una bozza botanica privata di un altro autore (solo Admin).
// Nessun comando di salvataggio, generazione, pubblicazione o sincronizzazione parte da questa pagina.
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { useAdminContext, useProductDetail } from '../hooks/useAdminData';
import { callAdminAiApi } from '../lib/adminApi';
import { marcoCatalogFields } from '../lib/marcoCatalog';
import { matchesLive, sameValue } from '../lib/marcoSync';
import { auditRows, SHOPIFY_AUDIT_LABELS, type AuditReadback, type AuditValue } from '../lib/teamDraftAudit';
import { formatDate } from '../components/TeamDrafts';
import {
  emptyMarcoDocument, marcoHeadings, type MarcoDocument, type MarcoState, stateLabels,
} from '../../../supabase/functions/_shared/marco-sheet';

interface TeamDraft {
  draft: { id: string; state: MarcoState; revision: number; updatedAt: string; author: string; own: boolean; document: unknown };
  history: { revision: number; saved_at: string; state: MarcoState }[];
  ambiguous: boolean;
  link: {
    operationId: string; productId: string; state: string; shopifyProductGid: string | null;
    createdAt?: string; updatedAt?: string; transferredKeys: string[];
    readback: (AuditReadback & { at: string | null })[]; values: AuditValue[];
  } | null;
}
const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const SHOPIFY_STATUS: Record<string, string> = {
  DRAFT: 'Bozza su Shopify · non pubblicata',
  ACTIVE: 'Attivo su Shopify',
  ARCHIVED: 'Archiviato su Shopify',
};
const yes = (value: boolean) => (value ? 'Sì' : 'No');
const record = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);
// Reading must not depend on the stricter save-time validation: an older revision stays consultable.
function readableDocument(value: unknown): MarcoDocument | undefined {
  if (!record(value) || typeof value.name !== 'string' || !record(value.texts)) return undefined;
  const base = emptyMarcoDocument(value.name, typeof value.notes === 'string' ? value.notes : '');
  return {
    ...base,
    ...value,
    notes: base.notes,
    generated: record(value.generated) ? value.generated : {},
    warnings: record(value.warnings) ? value.warnings : {},
    sourceWarnings: Array.isArray(value.sourceWarnings) ? value.sourceWarnings.filter((w) => typeof w === 'string') : [],
    seo: { ...base.seo, ...(record(value.seo) ? value.seo : {}) },
  } as MarcoDocument;
}

export default function TeamDraftPage() {
  const { draftId } = useParams();
  const { data: ctx, isLoading } = useAdminContext();
  const admin = ctx?.roles.includes('admin') === true;
  const valid = !!draftId && UUID.test(draftId);
  const [data, setData] = useState<TeamDraft>();
  const [error, setError] = useState('');
  useEffect(() => {
    if (!admin || !valid) return;
    let active = true;
    setData(undefined);
    setError('');
    callAdminAiApi<TeamDraft>({ action: 'marco_admin_open', id: draftId }, { inline: true })
      .then((result) => { if (active) setData(result); })
      .catch((cause) => { if (active) setError((cause as Error).message); });
    return () => { active = false; };
  }, [admin, valid, draftId]);
  const product = useProductDetail(admin ? data?.link?.productId : undefined);
  const document = useMemo(() => readableDocument(data?.draft.document), [data]);
  const live = product.data?.shopifyLive;
  const liveVerified = live?.available === true && live.mapped === true && live.identityVerified === true;
  const rows = useMemo(() => {
    if (!data?.link || !document) return [];
    return auditRows({
      projected: marcoCatalogFields(document),
      transferredKeys: data.link.transferredKeys,
      values: data.link.values,
      readback: data.link.readback,
      live: liveVerified ? product.data?.sections.flatMap((section) => section.fields) : undefined,
      matchesLive: (field) => matchesLive(field as Parameters<typeof matchesLive>[0], field.value),
      same: sameValue,
    });
  }, [data, document, liveVerified, product.data]);

  if (isLoading) return <p role="status">Verifica accesso…</p>;
  if (!admin) return <p role="alert">Consultazione riservata agli amministratori.</p>;
  if (!valid) return <p role="alert">Bozza non trovata.</p>;
  if (error) return <p role="alert">{error} <Link className="underline" to="/admin/bozze-editoriali">Torna alle bozze</Link></p>;
  if (!data) return <p role="status">Caricamento della bozza…</p>;
  const { draft, link } = data;
  const pending = rows.filter((row) => row.shopify === 'not_sent');
  return (
    <div className="max-w-3xl space-y-6 [overflow-wrap:anywhere]">
      <Link className="underline" to="/admin/bozze-editoriali">Torna alle bozze</Link>
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold">{document?.name || 'Scheda senza titolo'}</h1>
          <Badge variant="secondary">Sola lettura</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Autore: {draft.author} · {stateLabels[draft.state] ?? draft.state} · Revisione {draft.revision} · aggiornata {formatDate(draft.updatedAt)}
        </p>
        <p className="text-sm">
          Questa è la bozza privata dell’autore: la puoi leggere, non modificare. Solo l’autore la riapre da «Bozze salvate».
          {draft.own && <> <Link className="underline" to={'/admin/products/new?bozza=' + draft.id}>Apri la tua bozza</Link></>}
        </p>
      </header>

      <section aria-label="Collegamento al catalogo e a Shopify" className="space-y-2 rounded-lg border p-4">
        <h2 className="text-lg font-semibold">Catalogo e Shopify</h2>
        {data.ambiguous && <p role="alert">Più operazioni fanno riferimento a questa bozza: collegamento ambiguo, nessun aggancio automatico.</p>}
        {!link && !data.ambiguous && <p>Da questa bozza non è stato creato alcun prodotto.</p>}
        {link && (
          <>
            <dl className="grid gap-2 text-sm sm:grid-cols-2">
              <div><dt className="text-muted-foreground">Prodotto interno</dt><dd>{link.productId}</dd></div>
              <div><dt className="text-muted-foreground">Prodotto Shopify</dt><dd>{link.shopifyProductGid ?? 'Non creato'}</dd></div>
              <div><dt className="text-muted-foreground">Operazione di creazione</dt><dd>{link.state} · {formatDate(link.updatedAt)}</dd></div>
              <div>
                <dt className="text-muted-foreground">Stato attuale su Shopify</dt>
                <dd>
                  {product.isLoading ? 'Lettura in corso…'
                    : liveVerified ? SHOPIFY_STATUS[String(live?.publicationStatus)] ?? String(live?.publicationStatus ?? 'Non disponibile')
                    : 'Non rileggibile ora' + (live?.error ? ' · ' + live.error : '')}
                </dd>
              </div>
            </dl>
            <p className="text-sm">
              L’esistenza della bozza Shopify non dice quali testi contiene: il dettaglio è nella tabella qui sotto.
              La scheda botanica resta una bozza privata non agganciata al prodotto; il legame è l’operazione di creazione
              e non viene modificato da questa pagina.
            </p>
            <Link className="underline" to={'/admin/products/' + link.productId}>Apri il prodotto nel catalogo</Link>
          </>
        )}
      </section>

      {link && (
        <section aria-label="Stato campo per campo" className="space-y-2">
          <h2 className="text-lg font-semibold">Stato campo per campo</h2>
          {!liveVerified && !product.isLoading && (
            <p role="status" className="text-sm">Shopify non è rileggibile in questo momento: gli stati usano la verifica registrata alla creazione.</p>
          )}
          {pending.length > 0 && (
            <p role="status" className="text-sm font-medium">
              {pending.length} {pending.length === 1 ? 'campo della bozza non è mai stato trasferito' : 'campi della bozza non sono mai stati trasferiti'} al prodotto né a Shopify.
            </p>
          )}
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted">
                <tr>
                  <th scope="col" className="p-2">Campo</th>
                  <th scope="col" className="p-2">Salvato in Admin</th>
                  <th scope="col" className="whitespace-nowrap p-2">Approvato</th>
                  <th scope="col" className="p-2">Uguale alla bozza</th>
                  <th scope="col" className="p-2">Shopify</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.key} className="border-t align-top">
                    <th scope="row" className="p-2 font-medium">{row.label}</th>
                    <td className="p-2">{yes(row.saved)}</td>
                    <td className="p-2">{row.saved ? yes(row.approved) : '—'}</td>
                    <td className="p-2">{row.matchesDraft === null ? '—' : yes(row.matchesDraft)}</td>
                    <td className="p-2">{SHOPIFY_AUDIT_LABELS[row.shopify]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {!document ? <p role="alert">Il contenuto della bozza non è in un formato leggibile.</p> : (
        <section aria-label="Contenuto della bozza" className="space-y-4">
          <h2 className="text-lg font-semibold">Contenuto della bozza</h2>
          {document.sourceWarnings.length > 0 && (
            <div className="rounded-lg border p-4">
              <h3 className="font-semibold">Avvisi sulle fonti</h3>
              <ul className="list-disc pl-5 text-sm">
                {document.sourceWarnings.map((warning) => {
                  const resolution = document.sourceWarningResolutions?.find((r) => r.warning === warning);
                  return <li key={warning}>{warning}{resolution ? ' — Verificato: ' + resolution.reason : ' — Non ancora verificato'}</li>;
                })}
              </ul>
            </div>
          )}
          <details className="rounded-lg border p-4">
            <summary className="font-semibold">Fonti e fatti inseriti dall’autore</summary>
            <p className="mt-2 whitespace-pre-wrap text-sm">{document.notes || 'Nessuna fonte inserita.'}</p>
          </details>
          {marcoHeadings.map((heading) => {
            const text = document.texts[heading]?.trim();
            const generated = document.generated[heading]?.trim();
            return (
              <article key={heading} className="space-y-1 rounded-lg border p-4">
                <h3 className="font-semibold">{heading}</h3>
                {text ? <p className="whitespace-pre-wrap text-sm">{text}</p> : <p className="text-sm text-muted-foreground">Sezione vuota</p>}
                {text && <p className="text-xs text-muted-foreground">
                  {!generated ? 'Scritto a mano' : generated === text ? 'Proposta AI accettata senza modifiche' : 'Proposta AI modificata dall’autore'}
                </p>}
                {document.warnings[heading] && <p className="text-sm" role="note">Avviso: {document.warnings[heading]}</p>}
                {generated && generated !== text && (
                  <details><summary className="text-sm">Proposta AI originale</summary><p className="whitespace-pre-wrap text-sm">{generated}</p></details>
                )}
              </article>
            );
          })}
          <article className="space-y-1 rounded-lg border p-4">
            <h3 className="font-semibold">SEO</h3>
            <dl className="text-sm">
              {Object.entries({ 'Parola chiave': document.seo.keyword, 'Titolo SEO': document.seo.title, 'Descrizione SEO': document.seo.description, 'Slug suggerito': document.seo.slug }).map(([label, value]) => (
                <div key={label}><dt className="inline text-muted-foreground">{label}: </dt><dd className="inline">{value || 'Non compilato'}</dd></div>
              ))}
            </dl>
          </article>
        </section>
      )}

      <section aria-label="Revisioni salvate" className="space-y-2">
        <h2 className="text-lg font-semibold">Revisioni salvate</h2>
        <ul className="text-sm">
          {data.history.map((entry) => (
            <li key={entry.revision}>Revisione {entry.revision} · {stateLabels[entry.state] ?? entry.state} · {formatDate(entry.saved_at)}</li>
          ))}
          {!data.history.length && <li>Nessuna revisione registrata.</li>}
        </ul>
      </section>
    </div>
  );
}

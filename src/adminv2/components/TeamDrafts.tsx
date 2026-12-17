// P0 — Elenco in sola lettura delle bozze private del team. Il server lo concede solo al ruolo Admin.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { callAdminAiApi } from '../lib/adminApi';
import { type MarcoState, stateLabels } from '../../../supabase/functions/_shared/marco-sheet';

export interface TeamDraftItem {
  id: string;
  name: string;
  state: MarcoState;
  revision: number;
  updatedAt: string;
  author: string;
  ambiguous: boolean;
  linked: { productId: string; state: string; shopifyProductGid: string | null } | null;
}
export const formatDate = (value?: string | null) =>
  value ? new Date(value).toLocaleString('it-IT', { dateStyle: 'medium', timeStyle: 'short' }) : 'Data non disponibile';

export default function TeamDrafts() {
  const [items, setItems] = useState<TeamDraftItem[]>([]);
  const [offset, setOffset] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let active = true;
    setBusy(true);
    setError('');
    callAdminAiApi<{ items: TeamDraftItem[] }>({ action: 'marco_admin_list', offset }, { inline: true })
      .then((result) => { if (active) setItems(result.items ?? []); })
      .catch((cause) => { if (active) setError((cause as Error).message); })
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [offset, attempt]);
  return (
    <section aria-label="Bozze del team" className="space-y-3">
      <h2 className="text-xl font-semibold">Bozze del team</h2>
      <p className="text-sm text-muted-foreground">
        Schede botaniche private degli altri autori, in sola consultazione. Da qui non si salva, non si genera
        e non si invia nulla a Shopify.
      </p>
      {error ? <p role="alert">{error} <Button variant="outline" onClick={() => retry((n) => n + 1)}>Riprova</Button></p>
        : busy ? <p role="status">Caricamento…</p> : (
          <ul className="divide-y rounded-lg border bg-card">
            {items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0 flex-1 basis-60 space-y-1 [overflow-wrap:anywhere]">
                  <p className="text-sm text-muted-foreground">Autore: {item.author} · aggiornata {formatDate(item.updatedAt)}</p>
                  <h3 className="font-semibold">{item.name || 'Scheda senza titolo'}</h3>
                  <p className="text-sm">{stateLabels[item.state] ?? item.state} · Revisione {item.revision}</p>
                  <p className="text-sm">
                    {item.ambiguous ? 'Collegamento al catalogo ambiguo: nessun aggancio automatico.'
                      : item.linked ? 'Prodotto creato da questa bozza' + (item.linked.shopifyProductGid ? ' · bozza Shopify esistente' : ' · non ancora su Shopify')
                      : 'Nessun prodotto creato da questa bozza'}
                  </p>
                </div>
                <Button asChild variant="outline" className="min-h-11">
                  <Link aria-label={'Consulta · ' + item.name} to={'/admin/bozze-editoriali/team/' + item.id}>Consulta</Link>
                </Button>
              </li>
            ))}
            {!items.length && <li className="p-4" role="status">Nessuna bozza privata di altri autori in questa pagina.</li>}
          </ul>
        )}
      {(offset > 0 || items.length === 30) && (
        <div className="flex gap-2">
          <Button variant="outline" disabled={busy || offset === 0} onClick={() => setOffset(offset - 30)}>Precedenti</Button>
          <Button variant="outline" disabled={busy || items.length < 30} onClick={() => setOffset(offset + 30)}>Successive</Button>
        </div>
      )}
    </section>
  );
}

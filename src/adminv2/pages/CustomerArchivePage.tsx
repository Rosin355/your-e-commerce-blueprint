import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useQuery } from "@tanstack/react-query";
import { useArchiveAccess } from "../hooks/useAdminData";
import { parseArchiveCsv, type ArchiveBatch } from "../lib/wooArchiveCsv";

const marketingLabels = {
  unknown: "Non verificato", consented: "Consenso verificato", opposed: "Opposizione",
  unsubscribed: "Disiscritto", revoked: "Consenso revocato",
};
type MarketingStatus = keyof typeof marketingLabels;
type Row = { id: string; name: string; purchases: number; email: string; marketing_status: MarketingStatus };
type Listing = {
  total: number;
  accounts: number;
  buyers: number;
  purchases: number;
  rows: Row[];
};
type Detail = {
  id: string;
  first_name: string;
  last_name: string;
  marketing_status: MarketingStatus;
  evidence_ref: string | null;
  evidence_source: string | null;
  evidence_at: string | null;
  email: string;
  purchases: number;
};
type Selection = { query: string; filter: string; marketing: string; page: number };

function download(rows: Row[]) {
  const lines = [
    ["ID Woo", "Nome", "Email", "Conteggio ordini WooCommerce", "Stato marketing"],
    ...rows.map((r) => [r.id, r.name, r.email ?? "", String(r.purchases), marketingLabels[r.marketing_status] ?? marketingLabels.unknown]),
  ];
  const csv = lines.map((line) =>
    line.map((value) => {
      const safe = /^[\s\uFEFF]*[=+@-]|^[\t\r\n]/u.test(value)
        ? "'" + value
        : value;
      return '"' + safe.replace(/"/g, '""') + '"';
    }).join(",")
  ).join("\r\n");
  const url = URL.createObjectURL(
    new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "archivio-woocommerce.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function OwnerImport({ onDone }: { onDone: () => void }) {
  const owner = useQuery({
    queryKey: ["admin", "woo-archive-owner"],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke("woo-customer-archive", { body: { p_action: "owner_access" } });
      return !error && data === true;
    },
  });
  const [batch, setBatch] = useState<ArchiveBatch | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  if (owner.data !== true) return null;
  async function choose(file: File | undefined) {
    setBatch(null); setConfirmed(false); setMessage("");
    if (!file) return;
    try { setBatch(parseArchiveCsv(await file.text())); }
    catch (e) { setMessage(e instanceof Error ? e.message : "File non leggibile."); }
  }
  async function send() {
    if (!batch || !confirmed || sending) return;
    setSending(true); setMessage("");
    const { data, error } = await supabase.functions.invoke("woo-customer-archive/owner-import", { body: batch });
    setSending(false);
    if (error || !data) { setMessage("Import rifiutato: lotto non valido, già importato con contenuto diverso o accesso non autorizzato."); return; }
    const r = data as { outcome: string; customers: number };
    setBatch(null); setConfirmed(false);
    setMessage(r.outcome === "reconciled" ? `Archivio già allineato: ${r.customers} clienti, nessun duplicato.` : `Importati ${r.customers} clienti.`);
    onDone();
  }
  return (
    <section aria-label="Importa da CSV" className="space-y-3 rounded-lg border bg-card p-4">
      <h2 className="font-semibold">Importa da CSV</h2>
      <p className="text-sm">CSV WooCommerce con intestazioni woo_id,first_name,last_name,email,purchases. Il file è letto solo in questo browser; vengono inviati soltanto questi 5 campi. Marketing resta «Non verificato», nessuna newsletter.</p>
      <label className="block">File CSV
        <input type="file" accept=".csv,text/csv" className="block" onChange={(e) => void choose(e.target.files?.[0])} />
      </label>
      {batch && (
        <>
          <p role="status">{batch.customers} clienti · {batch.buyers} con acquisti · {batch.customers - batch.buyers} senza acquisti · {batch.purchases} acquisti totali</p>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
            Come titolare confermo la base del trattamento per entrambe le coorti (con e senza acquisti), solo consultazione interna, senza finalità di marketing.
          </label>
          <Button disabled={!confirmed || sending} onClick={() => void send()}>{sending ? "Importazione…" : "Importa"}</Button>
        </>
      )}
      {message && <p role="alert">{message}</p>}
    </section>
  );
}

function Archive() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [marketing, setMarketing] = useState("all");
  const [selection, select] = useState<Selection>({
    query: "",
    filter: "all",
    marketing: "all",
    page: 0,
  });
  const [result, setResult] = useState<Listing | null>(null);
  const [reload, setReload] = useState(0);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [detailError, setDetailError] = useState("");
  const detailRequest = useRef<AbortController | null>(null);
  const [purpose, setPurpose] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const current = useRef<AbortController | null>(null);
  const operation = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    current.current = controller;
    setResult(null);
    setDetail(null);
    detailRequest.current?.abort();
    setOpenId(null);
    setError("");
    setBusy(false);
    const run = async () => {
      const { data, error } = await supabase.functions.invoke("woo-customer-archive", { signal: controller.signal, body: {
        p_action: "list",
        p_query: selection.query,
        p_filter: selection.filter,
        p_marketing: selection.marketing,
        p_page: selection.page,
      } });
      if (controller.signal.aborted) return;
      if (error || !data) {
        setError("Archivio non disponibile o autorizzazione scaduta.");
      } else setResult(data as unknown as Listing);
    };
    void run();
    return () => {
      controller.abort();
      operation.current?.abort();
      detailRequest.current?.abort();
    };
  }, [selection, reload]);

  async function openDetail(id: string) {
    detailRequest.current?.abort();
    const controller = new AbortController();
    detailRequest.current = controller;
    setOpenId(id);
    setDetail(null);
    setDetailError("");
    const { data, error } = await supabase.functions.invoke("woo-customer-archive", { signal: controller.signal, body: {
      p_action: "detail",
      p_query: selection.query,
      p_filter: selection.filter,
      p_marketing: selection.marketing,
      p_id: Number(id),
    } });
    if (controller.signal.aborted || detailRequest.current !== controller) return;
    const d = data as unknown as Detail | null;
    if (error || !d || String(d.id) !== id) setDetailError("Scheda non disponibile o autorizzazione scaduta.");
    else setDetail(d);
  }

  function closeDetail() {
    detailRequest.current?.abort();
    detailRequest.current = null;
    setOpenId(null);
    setDetail(null);
    setDetailError("");
  }

  async function act(action: "detail" | "export", id?: string) {
    if (busy || !current.current || current.current.signal.aborted) return;
    const controller = new AbortController();
    operation.current = controller;
    setBusy(true);
    setError("");
    setDetail(null);
    try {
      const { data, error } = await supabase.functions.invoke("woo-customer-archive", { signal: controller.signal, body: {
        p_action: action,
        p_query: selection.query,
        p_filter: selection.filter,
        p_marketing: selection.marketing,
        p_purpose: action === "export" ? purpose : undefined,
        p_id: id ? Number(id) : undefined,
      } });
      if (controller.signal.aborted) return;
      if (error) {
        setResult(null);
        setError("Operazione non autorizzata o archivio non disponibile.");
        return;
      }
      if (action === "export") download((data as unknown as Listing).rows);
      else if (data) setDetail(data as unknown as Detail);
      else setError("Scheda non disponibile.");
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  return (
    <section className="space-y-5">
      <h1 className="text-2xl font-semibold">Clienti storici</h1>
      <OwnerImport onDone={() => setReload((n) => n + 1)} />
      {result && (
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Clienti WooCommerce", result.accounts],
            ["Clienti con acquisti", result.buyers],
            ["Clienti senza acquisti", result.accounts - result.buyers],
            ["Ordini storici dichiarati", result.purchases],
          ].map(([label, value]) => (
            <div className="rounded-lg border bg-card p-4" key={label}>
              <dt>{label}</dt>
              <dd className="text-2xl font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          setPurpose("");
          select({ query: query.trim(), filter, marketing, page: 0 });
        }}
      >
        <label>
          Nome, cognome, email o ID Woo<Input
            autoComplete="off"
            maxLength={200}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label>
          Acquisti storici<select
            className="block rounded border p-2"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">Tutti</option>
            <option value="with">Con acquisti</option>
            <option value="without">Senza acquisti</option>
          </select>
        </label>
        <label>Marketing newsletter
          <select className="block rounded border p-2" value={marketing} onChange={(e) => setMarketing(e.target.value)}>
            <option value="all">Tutti gli stati</option>
            <option value="eligible">Solo consenso verificato</option>
          </select>
        </label>
        <Button type="submit">Cerca</Button>
      </form>
      {error && <p role="alert">{error}</p>}
      {!result && !error && <p role="status">Caricamento archivio…</p>}
      {result && (
        <>
          <p>
            {result.total} risultati · Pagina {selection.page + 1} di{" "}
            {Math.max(1, Math.ceil(result.total / 50))}
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr>
                  <th>ID Woo</th>
                  <th>Nome e cognome</th>
                  <th>Email storica</th>
                  <th>Stato marketing</th>
                  <th>Ordini storici</th>
                  <th>Scheda</th>
                </tr>
              </thead>
              <tbody>
                {result.rows.map((r) => (
                  <tr key={r.id} className="border-t">
                    <td>{r.id}</td>
                    <td>{r.name || "Non disponibile"}</td>
                    <td>{r.email || "Non disponibile"}</td>
                    <td>{marketingLabels[r.marketing_status] ?? marketingLabels.unknown}</td>
                    <td>{r.purchases}</td>
                    <td>
                      <Button
                        type="button"
                        variant="ghost"
                        disabled={busy}
                        aria-label={"Apri scheda Woo " + r.id}
                        onClick={() => void openDetail(r.id)}
                      >
                        Apri
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!result.rows.length && <p>Nessun cliente per questi filtri.</p>}
          <div className="flex gap-2">
            <Button
              variant="outline"
              disabled={!selection.page || busy}
              onClick={() => select({ ...selection, page: selection.page - 1 })}
            >
              Precedente
            </Button>
            <Button
              variant="outline"
              disabled={(selection.page + 1) * 50 >= result.total || busy}
              onClick={() => select({ ...selection, page: selection.page + 1 })}
            >
              Successiva
            </Button>
          </div>
          <Dialog open={openId !== null} onOpenChange={(o) => { if (!o) closeDetail(); }}>
            <DialogContent aria-label="Scheda cliente">
              <DialogHeader>
                <DialogTitle>Scheda Woo {openId}</DialogTitle>
                <DialogDescription>Origine · WooCommerce</DialogDescription>
              </DialogHeader>
              {!detail && !detailError && <p role="status">Caricamento scheda…</p>}
              {detailError && <p role="alert" className="text-destructive">{detailError}</p>}
              {detail && (
                <div className="space-y-1">
                  <p>{[detail.first_name, detail.last_name].filter(Boolean).join(" ") || "Nome non disponibile"}</p>
                  <p>Email storica · {detail.email || "Non disponibile"}</p>
                  <p>Conteggio ordini WooCommerce · {detail.purchases}</p>
                  <p>Marketing · {marketingLabels[detail.marketing_status] ?? marketingLabels.unknown}</p>
                  {detail.evidence_ref && <p>Prova · {detail.evidence_ref} · {({
                    consent_record: "Registro dei consensi", customer_request: "Richiesta del cliente",
                    unsubscribe_record: "Registro disiscrizioni",
                  } as Record<string,string>)[detail.evidence_source ?? ""]}
                    {detail.evidence_at && " · " + new Date(detail.evidence_at).toLocaleDateString("it-IT")}</p>}
                  <p>Dettaglio transazioni non disponibile.</p>
                </div>
              )}
              <DialogFooter>
                <Button type="button" variant="outline" onClick={closeDetail}>Chiudi</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <section className="flex flex-wrap items-end gap-3 border-t pt-4">
            <label>
              Motivo dell’esportazione
              <select
                className="block rounded border p-2"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
              >
                <option value="">Seleziona motivo</option>
                <option value="verifica_archivio">Verifica archivio</option>
                {selection.marketing === "eligible" && <option value="verifica_newsletter">Verifica contatti newsletter</option>}
                <option value="assistenza_cliente">Assistenza cliente</option>
              </select>
            </label>
            <Button
              disabled={!purpose || busy}
              onClick={() => void act("export")}
            >
              Esporta {result.total} risultati
            </Button>
          </section>
        </>
      )}
    </section>
  );
}

export default function CustomerArchivePage() {
  const { user } = useAuth();
  const context = useArchiveAccess();
  if (context.isLoading) return <p role="status">Verifica accesso…</p>;
  if (!user || context.data !== true) {
    return (
      <p role="alert">La consultazione richiede un grant personale per l’archivio.</p>
    );
  }
  return <Archive key={user.id} />;
}

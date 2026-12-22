import { ChevronDown, ShieldCheck } from "lucide-react";
import GalleryEditor, { type RemoteImage } from "./GalleryEditor";
import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { callAdminApi, callCatalogCommand } from "../lib/adminApi";

type Data = {
  updatedAt: string;
  canModify?: boolean;
  images?: RemoteImage[];
  formats?: { id: string; name: string }[];
  variants?: { sku: string; format: string; price: string }[];
};
type Pending = {
  expectedUpdatedAt: string;
  before: string;
  after: string;
  command: Record<string, string>;
};
type AssetProps = { title?: string; productId: string; kind: "gallery" | "formats" };
export default function ProductAssetEditor(props: AssetProps) {
  const { user } = useAuth();
  return user ? <AssetForm key={user.id + props.productId + props.kind} {...props} actor={user.id} /> : null;
}
function AssetForm({ productId, kind, actor, title }: AssetProps & { actor: string }) {
  const gallery = kind === "gallery";
  const storageKey = "og-admin:review:" + actor + ":" + productId + ":" + kind;
  const [open, setOpen] = useState(gallery);
  const [old, setOld] = useState("");
  const [name, setName] = useState("");
  const [pending, setPending] = useState<Pending | null>(() => {
    try {
      const v = JSON.parse(sessionStorage.getItem(storageKey) ?? "null");
      const keys = gallery
        ? ["action", "change", "imageId", "libraryId"]
        : ["action", "optionValueId", "name"];
      return v &&
        typeof v.expectedUpdatedAt === "string" &&
        typeof v.before === "string" &&
        typeof v.after === "string" &&
        v.command?.action === (gallery ? "set_catalog_image" : "rename_catalog_format") &&
        Object.keys(v.command).every((k) => keys.includes(k) && typeof v.command[k] === "string")
        ? v
        : null;
    } catch {
      return null;
    }
  });
  const action = gallery ? "get_product_gallery" : "get_product_formats";
  const query = useQuery({
    queryKey: ["admin", action, actor, productId],
    enabled: open,
    retry: false,
    queryFn: () => callAdminApi<Data>({ action, productId }),
  });
  function store(value: Pending | null) {
    setPending(value);
    try {
      if (value) sessionStorage.setItem(storageKey, JSON.stringify(value));
      else sessionStorage.removeItem(storageKey);
    } catch {
      /* revisione disponibile nella scheda aperta */
    }
  }
  const send = useMutation({
    mutationFn: (review: Pending) =>
      callCatalogCommand({
        productId,
        ...review.command,
        expectedUpdatedAt: review.expectedUpdatedAt,
      }),
    onSuccess: () => {
      store(null);

      setName("");
      setOld("");
    },
    onSettled: () => query.refetch(),
  });
  const data = query.data;
  const format = data?.formats?.find((v) => v.id === old);
  const ready =
    !!format &&
    !!name.trim() &&
    !data?.formats?.some((v) => v.name.toLowerCase() === name.trim().toLowerCase());
  function review() {
    if (!data || !ready || !format || gallery) return;
    store({
      expectedUpdatedAt: data.updatedAt,
      command: { action: "rename_catalog_format", optionValueId: old, name: name.trim() },
      before: format.name,
      after: name.trim(),
    });
    send.reset();
  }
  return (
    <details
      className={gallery ? "og-photo-panel" : "rounded-lg border p-4"}
      open={open}
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary className="cursor-pointer font-semibold">
        {gallery ? (
          <>
            {data?.images?.[0]?.url && <img className="og-thumb" src={data.images[0].url} alt="" />}
            <span className="og-heading">
              <span className="og-product">{title}</span>Foto del prodotto
            </span>
            {!pending && !!data?.images?.length && (
              <span className="og-guard">
                <ShieldCheck size={21} />
                Le aggiunte conservano la copertina
              </span>
            )}
            <ChevronDown size={24} />
          </>
        ) : (
          "Modifica dei formati"
        )}
      </summary>
      {open && (
        <div className="mt-3 space-y-3">
          {query.isPending && <p role="status">Lettura del prodotto da Shopify…</p>}
          {query.isError && (
            <p role="alert" className="text-destructive">
              {query.error.message}
            </p>
          )}
          {data && !pending && (
            <>
              {data.canModify === false && (
                <p role="status">
                  Foto e formati consultabili. Per modificare questa famiglia è necessario l’accesso staff nel
                  pannello Shopify.
                </p>
              )}
              {gallery ? (
                <GalleryEditor
                  actor={actor}
                  images={data.images ?? []}
                  version={data.updatedAt}
                  writable={data.canModify !== false && !query.isError}
                  compare={(review) => {
                    store(review);
                    send.reset();
                  }}
                />
              ) : (
                <>
                  <ul>
                    {data.variants?.map((v) => (
                      <li key={v.sku}>
                        {v.format} · {v.price} €
                      </li>
                    ))}
                  </ul>
                  {data.formats?.length ? (
                    <>
                      <label className="block">
                        Formato attuale
                        <select
                          className="block w-full rounded border p-2"
                          value={old}
                          onChange={(e) => setOld(e.target.value)}
                        >
                          <option value="">Scegli un formato</option>
                          {data.formats.map((o) => (
                            <option value={o.id} key={o.id}>
                              {o.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label>
                        Nuovo nome del formato
                        <Input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
                      </label>
                    </>
                  ) : (
                    <p>Questa famiglia richiede la gestione delle opzioni multiple nel pannello Shopify.</p>
                  )}
                  <Button
                    type="button"
                    variant="editorial"
                    disabled={!ready || data.canModify === false}
                    onClick={review}
                  >
                    Salva e confronta la modifica
                  </Button>
                </>
              )}
            </>
          )}
          {pending && (
            <section aria-label="Confronto con Shopify" className="space-y-2">
              {gallery && (
                <h3 className="text-xl font-bold">
                  {pending.command.change === "add"
                    ? "Aggiungi una foto"
                    : pending.command.change === "remove"
                      ? "Rimuovi la foto"
                      : "Sostituisci la foto"}
                </h3>
              )}
              <p>Attuale su Shopify · {pending.before}</p>
              <p>Proposta salvata in questa sessione · {pending.after}</p>
              {data && pending.expectedUpdatedAt !== data.updatedAt && (
                <p role="alert" className="text-amber-900">
                  Prodotto cambiato. Riapri il confronto sui dati aggiornati.
                </p>
              )}
              <Button
                type="button"
                variant="outline"
                disabled={send.isPending}
                onClick={() => {
                  store(null);
                  void query.refetch();
                }}
              >
                {gallery ? "Annulla e torna alle foto" : "Riapri la modifica"}
              </Button>{" "}
              <Button
                type="button"
                variant="shopify"
                disabled={
                  !data ||
                  query.isError ||
                  data.canModify === false ||
                  data.updatedAt !== pending.expectedUpdatedAt ||
                  send.isPending
                }
                onClick={() => {
                  send.mutate(pending);
                }}
              >
                Invia aggiornamenti a Shopify
              </Button>
            </section>
          )}
          {send.isPending && <p role="status">Invio e rilettura da Shopify…</p>}
          {send.isSuccess && <p role="status">Aggiornato su Shopify. Valori riletti e verificati.</p>}
          {send.isError && (
            <p role="alert" className="text-destructive">
              {send.error.message}
            </p>
          )}
        </div>
      )}
    </details>
  );
}

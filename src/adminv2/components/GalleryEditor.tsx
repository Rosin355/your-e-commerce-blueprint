import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookImage, ChevronDown, Flower, Images, Info, Leaf, Plus, Settings2, X } from "lucide-react";
import { detailCaption, detailSubjects, detailConflict, type DetailSubject } from "../../lib/botanicalPhotos";
import { callAdminApi } from "../lib/adminApi";
import { uploadCatalogImage } from "./CatalogImages";
import "./galleryEditor.css";

export type RemoteImage = { id: string; url: string; alt: string; variant: boolean };
type Media = { id: string; url: string; alt: string };
type Slot = DetailSubject | "";
type Choice = { slot: Slot; version: string; old?: RemoteImage };
type Edit = Choice &
  (
    | { mode: "remove" | "library" | "replace" }
    | { mode: "file"; file: File }
    | { mode: "reuse"; media: Media }
  );
type Props = {
  actor: string;
  images: RemoteImage[];
  version: string;
  writable: boolean;
  compare: (p: {
    expectedUpdatedAt: string;
    before: string;
    after: string;
    command: Record<string, string>;
  }) => void;
};
const slots = [
  {
    id: "",
    title: "Galleria",
    note: "La foto apparirà solo nella galleria.",
    action: "Aggiungi foto",
    Icon: Images,
  },
  {
    id: "leaf",
    title: "Foglia",
    note: "Apparirà anche in «Tipologia foglia».",
    action: "Carica foglia",
    Icon: Leaf,
  },
  {
    id: "flower",
    title: "Fiore",
    note: "Apparirà anche in «Dettagli del fiore».",
    action: "Carica fiore",
    Icon: Flower,
  },
] as const;
function slotOf(image: RemoteImage | Media): Slot {
  return slots.find((s) => s.id && image.alt?.startsWith(detailSubjects[s.id] + " — "))?.id ?? "";
}
function fileError(file: File) {
  if (!["image/jpeg", "image/png"].includes(file.type)) return "Scegli una foto JPEG o PNG.";
  if (file.size > 5 * 1024 * 1024 || !file.size) return "Scegli un file valido fino a 5 MB.";
}
// Shopify shares image ALT between products. Only copy a library item when the
// chosen destination or description would otherwise edit that shared caption.
async function copySource(media: Media) {
  const cannotCopy = "Copia non disponibile. Scegli il file originale dal computer.";
  const url = new URL(media.url);
  if (url.origin !== "https://cdn.shopify.com" || url.username || url.password) throw Error(cannotCopy);
  const response = await fetch(url, {
    credentials: "omit",
    redirect: "error",
    referrerPolicy: "no-referrer",
    headers: { Accept: "image/jpeg,image/png" },
  }).catch(() => null);
  if (!response?.ok || Number(response.headers.get("content-length")) > 5242880) throw Error(cannotCopy);
  const blob = await response.blob();
  const file = new File([blob], "foto", { type: blob.type });
  if (fileError(file)) throw Error(cannotCopy);
  return file;
}
function LibraryTile({ media, choose }: { media: Media; choose: () => void }) {
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  return (
    <button type="button" disabled={status !== "ready"} onClick={choose}>
      {status === "failed" ? (
        <span className="og-missing">Foto non disponibile</span>
      ) : (
        <img
          src={media.url}
          alt=""
          loading="lazy"
          onLoad={() => setStatus("ready")}
          onError={() => setStatus("failed")}
        />
      )}
      {media.alt || "Foto senza descrizione"}
    </button>
  );
}
function Preview({ file }: { file: File }) {
  const [url, set] = useState("");
  useEffect(() => {
    const u = URL.createObjectURL(file);
    set(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  return url ? <img className="og-preview" alt="Anteprima della nuova foto" src={url} /> : null;
}
export default function GalleryEditor({ actor, images, version, writable, compare }: Props) {
  const [edit, set] = useState<Edit | null>(null);
  const [caption, describe] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const next = useRef<Choice | null>(null);
  const cache = useQueryClient();
  const libraryKey = ["admin", "own-media", actor];
  const library = useQuery({
    queryKey: libraryKey,
    enabled: writable && edit?.mode === "library",
    retry: false,
    queryFn: () => callAdminApi<{ media: Media[] }>({ action: "list_catalog_media" }),
  });
  const selected = edit?.mode === "reuse" ? edit.media : null;
  const file = edit?.mode === "file" ? edit.file : null;
  const alt = detailCaption(edit?.slot ?? "", caption);
  const copy = !!selected && alt !== selected.alt;
  const stale = !!edit && edit.version !== version;
  const invalid = file && fileError(file);
  const conflict = detailConflict(
    alt,
    images.filter((i) => i.id !== edit?.old?.id),
  );
  const error =
    !edit?.slot && Object.values(detailSubjects).some((s) => alt.startsWith(s + " — "))
      ? "Per aggiungere un dettaglio scegli la riga Foglia o Fiore."
      : stale
        ? "Il prodotto è cambiato. Annulla e scegli di nuovo la foto."
        : invalid ||
          (alt.length > 250
            ? "Accorcia il testo alternativo, compreso il titolo, a 250 caratteri."
            : conflict
              ? "Questo dettaglio è già presente. Usa Sostituisci."
              : selected && !copy && images.some((i) => i.url === selected.url)
                ? "Questa immagine è già nella galleria. Scegli una foto diversa."
                : null);
  const prepare = useMutation({
    retry: false,
    mutationFn: async () => {
      if (!edit || !writable || error) throw Error("Modifica non disponibile.");
      const { old, mode, version: expectedUpdatedAt } = edit;
      if (old && (old.variant || !images.some((i) => i.id === old.id && !i.variant)))
        throw Error("Foto protetta o non più disponibile.");
      const command: Record<string, string> = { action: "set_catalog_image", change: "add" };
      if (old) command.imageId = old.id;
      if (mode === "remove") {
        if (!old || images.length < 2) throw Error("Conserva almeno una foto.");
        command.change = "remove";
      } else {
        if (!alt || (!file && !selected)) throw Error("Scegli una foto e descrivila.");
        const media =
          selected && !copy
            ? selected
            : await uploadCatalogImage(file ?? (await copySource(selected!)), alt, "", undefined, true);
        if (media.alt !== alt || !media.id || images.some((i) => i.url === media.url))
          throw Error("Foto già presente o testo non corrispondente. Controlla la biblioteca.");
        command.libraryId = media.id;
        command.change = old ? "replace" : "add";
        if (file || copy) void cache.invalidateQueries({ queryKey: libraryKey });
      }
      return {
        expectedUpdatedAt,
        command,
        before: old ? old.alt || "Foto senza descrizione" : "Nessuna foto da sostituire",
        after: mode === "remove" ? "Rimuovi solo da questo prodotto" : alt,
      };
    },
    onSuccess: (review) => {
      dialog.current?.close();
      compare(review);
    },
  });
  const busy = prepare.isPending;
  function show(item: Edit) {
    if (busy || !writable) return;
    prepare.reset();
    describe(
      item.mode === "reuse" ? item.media.alt.replace(/^Dettaglio (?:della foglia|del fiore) — /, "") : "",
    );
    set(item);
    if (!dialog.current?.open) dialog.current?.showModal();
    if (dialog.current) dialog.current.scrollTop = 0;
  }
  function choose(choice: Choice) {
    next.current = choice;
    if (picker.current) {
      picker.current.value = "";
      picker.current.click();
    }
  }
  const active = slots.find((s) => s.id === edit?.slot);
  const title =
    edit?.mode === "remove"
      ? "Rimuovi la foto"
      : (edit?.old ? "Sostituisci" : "Aggiungi") + " · " + active?.title;
  return (
    <div className="og-gallery">
      <input
        ref={picker}
        type="file"
        hidden
        accept="image/jpeg,image/png"
        aria-label="Scegli immagine dal computer"
        disabled={!writable || busy}
        onChange={(e) => {
          const f = e.currentTarget.files?.[0];
          if (f && next.current) show({ ...next.current, mode: "file", file: f });
        }}
      />
      <div className="og-rows">
        {slots.map(({ id, title, note, action, Icon }) => {
          const current = id ? images.filter((i) => slotOf(i) === id) : [];
          const assigned = current[0];
          const blocked =
            !writable ||
            busy ||
            assigned?.variant ||
            current.length > 1 ||
            (!!id && images.length >= 20 && !assigned);
          const choice = { slot: id, version, old: assigned };
          return (
            <div key={id} className="og-row">
              {assigned ? (
                <img className="og-thumb" src={assigned.url} alt={assigned.alt} />
              ) : (
                <span className={"og-icon " + id}>
                  <Icon size={34} strokeWidth={1.7} />
                </span>
              )}
              <div className="og-label">
                <h3>{title}</h3>
                <p>
                  {current.length > 1
                    ? "Più foto assegnate. Controlla la galleria."
                    : assigned?.variant
                      ? "Foto associata a un formato."
                      : blocked && writable && !busy
                        ? "Dettagli disponibili nelle prime 20 immagini."
                        : assigned
                          ? "Foto già presente nella scheda."
                          : note}
                </p>
              </div>
              <div className="og-actions">
                <button
                  type="button"
                  className="og-primary"
                  disabled={blocked}
                  onClick={() => choose(choice)}
                >
                  {!assigned && <Plus size={22} />}
                  {assigned ? "Sostituisci " + title.toLowerCase() : action}
                </button>
                <button
                  type="button"
                  className="og-lib"
                  aria-label={"Biblioteca per " + title}
                  disabled={blocked}
                  onClick={() => show({ ...choice, mode: "library" })}
                >
                  <BookImage size={20} />
                  Biblioteca
                </button>
              </div>
            </div>
          );
        })}
      </div>
      <p className="og-note">
        <Info size={21} />
        JPEG o PNG fino a 5 MB. Prima dell’invio a Shopify vedrai un riepilogo.
      </p>
      {!!images.length && (
        <details className="og-manage">
          <summary>
            <Settings2 size={22} />
            Gestisci le foto esistenti
            <ChevronDown size={22} />
          </summary>
          {images.map((image, index) => {
            const choice = { old: image, slot: slotOf(image), version };
            return (
              <div className="og-existing" key={image.id}>
                <img className="og-thumb" src={image.url} alt={image.alt} />
                <div>
                  {index === 0 && <strong>Copertina · </strong>}
                  {image.alt || "Foto senza descrizione"}
                </div>
                {image.variant ? (
                  <span>Associata a un formato</span>
                ) : (
                  writable && (
                    <div className="og-actions">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => show({ ...choice, mode: "replace" })}
                      >
                        Sostituisci
                      </button>
                      {images.length > 1 && (
                        <button
                          type="button"
                          className="og-danger"
                          disabled={busy}
                          onClick={() => show({ ...choice, mode: "remove" })}
                        >
                          Rimuovi
                        </button>
                      )}
                    </div>
                  )
                )}
              </div>
            );
          })}
        </details>
      )}
      <dialog
        ref={dialog}
        aria-label={title}
        className="og-dialog"
        onCancel={(e) => {
          if (busy) e.preventDefault();
        }}
        onClose={() => set(null)}
      >
        {edit && (
          <>
            <div className="og-head">
              <h3>{title}</h3>
              <button
                type="button"
                aria-label="Chiudi"
                disabled={busy}
                onClick={() => dialog.current?.close()}
              >
                <X />
              </button>
            </div>
            {edit.old && (
              <div className="og-existing">
                <img className="og-thumb" alt={edit.old.alt} src={edit.old.url} />
                {edit.old.id === images[0]?.id
                  ? "Stai modificando la copertina. Controlla la nuova prima foto dopo la sincronizzazione."
                  : "Foto attuale · " + (edit.old.alt || "Senza descrizione")}
              </div>
            )}
            {edit.mode === "library" && (
              <>
                <h4>Le tue foto in biblioteca</h4>
                {library.isPending ? (
                  <p role="status">Apro la biblioteca…</p>
                ) : library.isError ? (
                  <p role="alert">Biblioteca non disponibile.</p>
                ) : library.data?.media.length ? (
                  <div className="og-grid">
                    {library.data.media
                      .filter((m) => m.url)
                      .map((m) => (
                        <LibraryTile
                          key={m.id + m.url}
                          media={m}
                          choose={() => show({ ...edit, mode: "reuse", media: m })}
                        />
                      ))}
                  </div>
                ) : (
                  <p>Non hai ancora caricato foto in biblioteca.</p>
                )}
              </>
            )}
            {(edit.mode === "replace" || edit.mode === "library") && (
              <div className="og-actions">
                <button type="button" className="og-primary" onClick={() => choose(edit)}>
                  Scegli dal computer
                </button>
                {edit.mode === "replace" && (
                  <button type="button" onClick={() => show({ ...edit, mode: "library" })}>
                    Biblioteca
                  </button>
                )}
              </div>
            )}
            {file && !invalid && <Preview file={file} />}
            {selected && <img className="og-preview" src={selected.url} alt={selected.alt} />}
            {selected && (
              <button
                type="button"
                className="og-lib"
                disabled={busy}
                onClick={() => show({ ...edit, mode: "library" })}
              >
                Scegli un’altra foto dalla biblioteca
              </button>
            )}
            {(file || selected) && !invalid && (
              <>
                <label>
                  Descrivi la foto <span>(testo alternativo)</span>
                  <input
                    type="text"
                    disabled={busy}
                    value={caption}
                    onChange={(e) => {
                      describe(e.target.value);
                      prepare.reset();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") e.preventDefault();
                    }}
                    placeholder="Una breve descrizione della foto"
                  />
                </label>
                {edit.slot && <p>Su Shopify · {alt || detailSubjects[edit.slot] + " — …"}</p>}
                {copy && <p>Per mantenere l’originale, verrà creata una copia con il nuovo testo.</p>}
                {file && (
                  <p>
                    La foto verrà caricata in biblioteca. Confermerai l’associazione al prodotto nel
                    riepilogo.
                  </p>
                )}
              </>
            )}
            {edit.mode === "remove" && (
              <p>La foto verrà scollegata solo da questo prodotto. Resterà in biblioteca.</p>
            )}
            {(error || prepare.error) && (
              <p className="og-error" role="alert">
                {error || prepare.error?.message}
              </p>
            )}
            <div className="og-actions">
              <button type="button" disabled={busy} onClick={() => dialog.current?.close()}>
                Annulla
              </button>
              {(file || selected || edit.mode === "remove") && (
                <button
                  type="button"
                  className={edit.mode === "remove" ? "og-danger" : "og-primary"}
                  disabled={!writable || busy || !!error || (edit.mode !== "remove" && !alt)}
                  onClick={() => prepare.mutate()}
                >
                  {busy
                    ? "Preparazione…"
                    : edit.mode === "remove"
                      ? "Rivedi rimozione"
                      : file || copy
                        ? "Carica e confronta"
                        : "Salva e confronta la modifica"}
                </button>
              )}
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}

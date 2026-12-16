import { type ReactNode, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  ArrowLeft,
  BookOpen,
  CalendarDays,
  ChevronDown,
  Droplets,
  Flower2,
  Leaf,
  ListChecks,
  MapPin,
  MessagesSquare,
  Save,
  Search,
  ShoppingBag,
  Sparkles,
  Text,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { factsFromText } from '../../../supabase/functions/_shared/admin-ai-facts';
import {
  allMarcoFields,
  isSeoField,
  type MarcoDocument,
  type MarcoField,
  type MarcoHeading,
  type MarcoState,
  seoFields,
  speciesName,
  stateLabels,
} from '../../../supabase/functions/_shared/marco-sheet';
import { canBatch, draftValue, editDraft, editorialGroups, sourceNotes } from '../lib/marcoWorkspace';
import { type Decisions, fieldLabel, type FieldProposal, Proposal, type Proposals } from './MarcoFieldReview';
import SourceWarningReview from './SourceWarningReview';
import type { AdminField, AdminContext, ProductDetail } from '../lib/adminApi';
import ProductReview, { type ReviewItem } from './ProductReview';
import { marcoSyncItems } from '../lib/marcoSync';
import type { DraftRow } from './MarcoBotanicalEditor';
import { formatDate } from '../lib/labels';

const icons = [Text, BookOpen, ListChecks, Leaf, Droplets, CalendarDays, MapPin, MessagesSquare, Search];

export interface WorkspaceCatalog {
  title: string;
  sku: string;
  photo?: string;
  format?: string;
  status: string;
  updatedAt: string;
  fields: AdminField[];
  renderField: (field: AdminField) => ReactNode;
  sources: { key: string; label: string; text: string; origin: string }[];
  commercial: ReactNode;
  transfer: (revision: number) => ReactNode;
  prepared: ReactNode;
  productId: string;
  live: ProductDetail['shopifyLive'];
  context: AdminContext;
  approved: ReviewItem[];
  refresh: () => Promise<unknown>;
  saving: boolean;
  canSync: boolean;
  editing: boolean;
  woodbridge: boolean;
  management: string;
}
type Props = {
  catalog: WorkspaceCatalog;
  doc: MarcoDocument;
  saved: MarcoDocument;
  version: number;
  state: MarcoState;
  history: { revision: number; state: MarcoState; saved_at?: string }[];
  busy: string;
  onRevision: (row: Pick<DraftRow,'revision'|'state'>) => void;
  onSending: (active: boolean) => void;
  dirty: boolean;
  error: string;
  message: string;
  canAi: boolean;
  prompt?: string;
  warnings: string[];
  pending: Proposals;
  decisions: Decisions;
  change: (doc: MarcoDocument) => void;
  generate: (h?: MarcoHeading) => void;
  save: (intent: 'edit' | 'review' | 'ready') => void;
  restore: (revision: number) => void;
  discardBlanks: (keys: MarcoField[]) => void;
  accept: (keys: MarcoField[]) => void;
  dismiss: (key: MarcoField) => void;
  edit: (key: MarcoField, text: string) => void;
};

function evidenceError(doc: MarcoDocument) {
  if (!speciesName(doc).trim()) return 'Inserisci il nome botanico.';
  if (!doc.notes.trim()) return 'Conferma i dati del catalogo o inserisci gli appunti del vivaio.';
  if (doc.notes.length > 12000) return 'Riduci gli appunti a 12.000 caratteri.';
  try {
    factsFromText(doc.notes, true, 64);
    return '';
  } catch (e) {
    return e instanceof Error ? e.message : 'Controlla gli appunti.';
  }
}

function Sources(
  { catalog, doc, change }: { catalog: WorkspaceCatalog; doc: MarcoDocument; change: Props['change'] },
) {
  const [importError, setImportError] = useState('');
  async function importNotes(file: File) {
    setImportError('');
    try {
      if (file.size > 12000) throw Error();
      const bytes = await file.arrayBuffer();
      const hash = Array.from(
        new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)),
        (b) => b.toString(16).padStart(2, '0'),
      ).join('');
      if (hash !== 'b174fc750dc7841539e89ba3bb67e30da6369a7e088f95201a8850f7143c522b') throw Error();
      if (
        window.confirm(
          'Usare le 19 righe autorizzate al posto degli appunti della copia di lavoro? Le versioni salvate restano nello storico.',
        )
      ) {
        change({ ...doc, notes: new TextDecoder().decode(bytes).trim() });
      }
    } catch {
      setImportError('Usa il file originale di 19 righe approvato per Woodbridge.');
    }
  }
  const [picked, setPicked] = useState<string[]>([]);
  const addition = sourceNotes(doc.notes, catalog.sources.filter((s) => picked.includes(s.key)));
  return (
    <details className='text-sm rounded-lg border bg-card px-4 py-3'>
      <summary className='cursor-pointer font-medium'>
        Nome, appunti e fonti · {catalog.sources.length} dati del catalogo
      </summary>
      <div className='mt-4 space-y-3'>
        <label className='block'>
          Nome botanico e cultivar<Input
            value={speciesName(doc)}
            maxLength={255}
            onChange={(e) =>
              change({
                ...doc,
                botanicalName: e.target.value,
                name: doc.name === speciesName(doc) || !doc.name ? e.target.value : doc.name,
              })}
          />
        </label>
        <p>
          Controlla specie e cultivar. Seleziona solo i dati che hai verificato e puoi usare per la generazione. I
          valori del catalogo richiedono conferma.
        </p>
        {catalog.woodbridge && /woodbridge/i.test(speciesName(doc)) &&
          /hibiscus\s+syriacus/i.test(speciesName(doc)) &&
          (
            <label className='block'>
              Appunti Woodbridge approvati · 19 righe
              <Input
                type='file'
                accept='.txt'
                onChange={(e) => {
                  const file = e.currentTarget.files?.[0];
                  e.currentTarget.value = '';
                  if (file) void importNotes(file);
                }}
              />
            </label>
          )}
        {importError && <p role='alert'>{importError}</p>}
        {catalog.sources.map((s) => (
          <label key={s.key} className='flex items-start gap-3 border-t pt-2'>
            <input
              type='checkbox'
              className='mt-1'
              checked={picked.includes(s.key)}
              onChange={(e) =>
                setPicked(e.target.checked ? [...picked, s.key] : picked.filter((k) => k !== s.key))}
            />
            <span className='min-w-0'>
              <strong>{s.label}</strong> · {s.origin}
              <span className='block whitespace-pre-line'>{s.text}</span>
            </span>
          </label>
        ))}
        {!!picked.length && (
          <Button
            variant='outline'
            disabled={addition.length > 12000 || addition === doc.notes}
            onClick={() => {
              change({ ...doc, notes: addition });
              setPicked([]);
            }}
          >
            Conferma e aggiungi agli appunti ({picked.length})
          </Button>
        )}
        {addition.length > 12000 && <p role='alert'>La selezione supera i 12.000 caratteri. Scegli meno dati.</p>}
        <label className='block'>
          Appunti del vivaio e fatti confermati
          <Textarea
            rows={6}
            value={doc.notes}
            maxLength={12000}
            onChange={(e) => change({ ...doc, notes: e.target.value })}
          />
        </label>
        <p className='text-muted-foreground'>
          Solo questi appunti alimentano le proposte. Una fonte per riga. Verifica anche gli appunti delle bozze
          precedenti prima di procedere.
        </p>
      </div>
    </details>
  );
}

export default function MarcoProductWorkspace(p: Props) {
  const { catalog: c, doc, saved, version, state, busy, dirty, pending, decisions, change, generate } = p;
  const [expanded, setExpanded] = useState<number[]>([]);
  const [selected, setSelected] = useState<Partial<Record<MarcoField, FieldProposal>>>({});
  const [request, setRequest] = useState(0);
  const [target, setTarget] = useState<MarcoHeading>();
  const openKeys = allMarcoFields.filter((k) => pending[k]);
  const picked = openKeys.filter((k) =>
    !p.warnings.length && selected[k] === pending[k] && canBatch(k, pending[k]!)
  );
  const review = openKeys.filter((k) => pending[k]?.assessment.status === 'REVIEW_REQUIRED');
  const gaps = openKeys.filter((k) => pending[k]?.assessment.status === 'MISSING' || !pending[k]?.original.trim());
  const decisionList = Object.values(decisions);
  const reason = !p.canAi ? 'Generazione non disponibile per questo profilo.' : evidenceError(doc);
  const emptyKeys = openKeys.filter(k => !pending[k]?.edited.trim() ||
    (pending[k]?.assessment.status === 'MISSING' && pending[k]?.edited === pending[k]?.original));
  const changed = dirty || openKeys.some(k => !emptyKeys.includes(k));
  const unresolved = p.warnings.some((w) => !doc.sourceWarningResolutions?.some((r) => r.warning === w));
  const row = { document: saved, revision: version, state };
  const items = c.canSync && !changed && !c.editing && !unresolved
    ? marcoSyncItems(c.fields, c.context, c.approved, row) : [];
  const groupedKeys = new Set(editorialGroups.flatMap((g) => g.catalog));
  const extra = c.fields.filter((f) => !groupedKeys.has(f.key));
  const toggle = (i: number) => setExpanded((old) => old.includes(i) ? old.filter((n) => n !== i) : [...old, i]);
  function improve(i: number, key: MarcoHeading) {
    setExpanded((old) => old.includes(i) ? old : [...old, i]);
    setTarget(key);
    generate(key);
  }
  function showSync() {
    const el = document.getElementById('invio-shopify');
    setRequest((n) => n + 1);
    requestAnimationFrame(() => {
      el?.focus();
      el?.scrollIntoView({ block: 'center' });
    });
  }
  const actionClass = 'h-10 shrink-0 gap-1.5 px-2 text-xs sm:px-3 sm:text-sm';
  return (
    <div className='mx-auto max-w-4xl space-y-4 text-foreground [overflow-wrap:anywhere] [&_summary]:cursor-pointer [&_button]:scroll-my-32 [&_textarea]:scroll-my-32 [&_summary:focus-visible]:outline-primary'>
      <nav className='flex flex-wrap justify-between gap-2 text-sm text-primary'>
        <Link to='/admin/products' className='inline-flex items-center gap-2'>
          <ArrowLeft size={16} />Torna ai prodotti
        </Link>
        <Link to='/admin/bozze-editoriali' className='inline-flex items-center gap-2'>
          <Archive size={16} />Bozze salvate
        </Link>
      </nav>
      <header className='flex items-center gap-3 sm:gap-5'>
        {c.photo
          ? <img alt='' src={c.photo} className='size-20 shrink-0 rounded-xl object-cover sm:size-24' />
          : (
            <div className='grid size-16 shrink-0 place-items-center rounded-lg bg-secondary text-primary'>
              <Flower2 />
            </div>
          )}
        <div className='min-w-0 space-y-1'>
          <h1 className='text-lg font-semibold leading-tight sm:text-2xl'>{c.title}</h1>
          {speciesName(doc) !== c.title && <p className='text-sm italic'>{speciesName(doc)}</p>}
          <p className='text-xs text-muted-foreground'>
            SKU {c.sku}
            {c.format && ' · ' + c.format}
            {c.updatedAt && ' · Aggiornato ' + formatDate(c.updatedAt)}
          </p>
          <div className='flex flex-wrap items-center gap-2 text-xs'>
            <span className='rounded-full bg-secondary px-2 py-1 text-primary'>{c.status}</span>
            <span>{dirty ? 'Modifiche da salvare' : stateLabels[state]}{version > 0 && ' · Rev. ' + version}</span>
          </div>
        </div>
      </header>

      <div className='space-y-2 text-center'>
        <Button
          className='h-auto min-h-12 w-full gap-2 whitespace-normal text-sm sm:text-base'
          disabled={!!busy || !!reason}
          onClick={() => {
            setTarget(undefined);
            generate();
          }}
        >
          <Sparkles size={19} aria-hidden='true' />
          {busy === 'generation' ? 'Generazione della scheda in corso…' : 'Migliora tutta la scheda con AI'}
        </Button>
        <p className='text-xs text-muted-foreground'>
          {reason || 'Una sola generazione per tutte le informazioni editoriali.'}
        </p>
      </div>
      <div className='sticky top-0 z-10 space-y-2 rounded-lg border bg-background p-2 shadow-sm'>
        <p className='text-xs text-muted-foreground sm:text-center'>
          {changed
            ? 'Salva la bozza e completa le decisioni aperte prima dell’invio.'
            : c.editing
            ? 'Completa le modifiche nel catalogo prima dell’invio.'
            : !c.canSync
            ? 'Invio non disponibile per il profilo o il prodotto corrente.'
            : unresolved
            ? 'Risolvi gli avvisi sulle fonti prima di inviare.'
            : items.length
            ? items.length + (items.length === 1 ? ' campo disponibile.' : ' campi disponibili.') + ' Confronta e scegli prima di inviare.'
            : 'Nessuna modifica idonea da inviare.'}
        </p>
        <div className='flex flex-wrap gap-2'>
          <Button
            variant='outline'
            className='flex-1 gap-1 px-2 text-xs sm:text-sm'
            disabled={!!busy || !doc.name.trim() || (!dirty && version > 0)}
            onClick={() => p.save('edit')}
          >
            <Save size={16} />Salva bozza
          </Button>
          <Button
            variant='shopify'
            className='flex-1 gap-1 px-2 text-xs sm:text-sm'
            disabled={!!busy || !items.length}
            onClick={showSync}
          >
            <ShoppingBag size={16} />Aggiorna Shopify
          </Button>
        </div>
      </div>
      <fieldset disabled={!!busy} className='min-w-0 space-y-3'>
        <Sources catalog={c} doc={doc} change={change} />
        {busy && busy !== 'sync' && (
          <p role='status' className='text-sm'>
            {busy === 'catalog' ? 'Salvataggio nel catalogo…'
              : busy === 'save'
              ? 'Salvataggio…'
              : busy === 'restore'
              ? 'Caricamento…'
              : target
              ? 'Generazione in corso · ' + target
              : 'Attendi la risposta AI senza chiudere la scheda.'}
          </p>
        )}
        {p.error && <p role='alert' className='rounded-lg border border-destructive p-3 text-sm'>{p.error}</p>}
        {p.message && <p role='status' className='text-sm text-primary'>{p.message}</p>}
        <SourceWarningReview
          warnings={p.warnings}
          resolutions={doc.sourceWarningResolutions ?? []}
          onResolve={(warning, reason) =>
            change({
              ...doc,
              sourceWarnings: p.warnings,
              sourceWarningResolutions: [...(doc.sourceWarningResolutions ?? []), { warning, reason }],
            })}
        />
        {(!!openKeys.length || !!decisionList.length) && (
          <section aria-label='Riepilogo proposte' className='space-y-2 rounded-lg bg-secondary p-3 text-sm'>
            <p>
              <strong>{openKeys.length - gaps.length} proposte disponibili</strong> · {review.length}{' '}
              da verificare · {gaps.length} dati mancanti · {decisionList.filter((d) =>
                d === 'accepted'
              ).length} accettate · {decisionList.filter((d) =>
                d === 'rejected'
              ).length} rifiutate
            </p>
            <p className='text-xs'>Salva i testi accettati. Le proposte aperte restano solo in questa sessione.</p>
            {!!emptyKeys.length && (
              <Button
                size='sm'
                variant='outline'
                onClick={() => p.discardBlanks(emptyKeys)}
              >
                Chiudi proposte vuote ({emptyKeys.length})
              </Button>
            )}
            {!!picked.length && (
              <Button
                size='sm'
                onClick={() => {
                  p.accept(picked);
                  setSelected({});
                }}
              >
                Accetta selezionate ({picked.length})
              </Button>
            )}
          </section>
        )}
        <section aria-label='Sezioni editoriali' className='divide-y overflow-hidden rounded-xl border bg-card'>
          {editorialGroups.map(({ title, fields, catalog }, i) => {
            const Icon = icons[i];
            const open = expanded.includes(i);
            const keys = fields.filter((k) =>
              pending[k]
            );
            const targets = fields.filter((k): k is MarcoHeading => !isSeoField(k));
            const current = c.fields.filter((f) => catalog.includes(f.key));
            const count = fields.filter((k) => draftValue(doc, k)).length;
            return (
              <div key={title} className='scroll-mt-32'>
                <div className='flex min-h-16 items-center gap-1 px-2 sm:gap-3 sm:px-4'>
                  <button
                    type='button'
                    className='flex min-w-0 flex-1 items-center rounded-md focus-visible:outline-primary gap-2 py-3 text-left text-sm font-medium sm:gap-3 sm:text-base'
                    aria-expanded={open}
                    aria-controls={'group-' + i}
                    onClick={() => toggle(i)}
                  >
                    <Icon className='size-4 shrink-0 text-primary sm:size-5' aria-hidden='true' />
                    <span className='min-w-0'>
                      {title}
                      <span className='block text-xs font-normal text-muted-foreground'>
                        {keys.length
                          ? keys.length + ' da esaminare'
                          : count
                          ? count + ' in bozza'
                          : current.some((f) => f.value || f.shopifyLiveValue)
                          ? 'In catalogo'
                          : 'Da compilare'}
                      </span>
                    </span>
                    <ChevronDown
                      aria-hidden='true'
                      size={16}
                      className={'ml-auto shrink-0 ' + (open ? 'rotate-180' : '')}
                    />
                  </button>
                  {!!targets.length && p.canAi && (
                    <Button
                      variant='outline'
                      disabled={!!reason}
                      className={actionClass}
                      aria-label={targets.length === 1
                        ? 'Migliora con AI · ' + title
                        : 'Migliora con AI · scegli un campo di ' + title}
                      onClick={() => {
                        if (targets.length === 1) improve(i, targets[0]);
                        else {
                          setExpanded((old) => old.includes(i) ? old : [...old, i]);
                          requestAnimationFrame(() => document.getElementById('pick-' + i)?.focus());
                        }
                      }}
                    >
                      <Sparkles size={14} aria-hidden='true' />
                      <span>
                        Migliora con AI{targets.length > 1 && (
                          <span className='block text-[11px] leading-3'>Scegli campo</span>
                        )}
                      </span>
                    </Button>
                  )}
                </div>
                <div id={'group-' + i} hidden={!open} className='space-y-4 px-3 pb-5 sm:px-5'>
                  {targets.length > 1 && p.canAi && (
                    <div className='space-y-2'>
                      <p tabIndex={-1} id={'pick-' + i} className='text-sm'>
                        Migliora un solo campo per richiesta
                      </p>
                      <div className='flex flex-wrap gap-2'>
                        {targets.map((k) => (
                          <Button
                            key={k}
                            variant='outline'
                            size='sm'
                            disabled={!!reason}
                            onClick={() => improve(i, k)}
                          >
                            {k}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                  {!targets.length && (
                    <p className='text-sm'>
                      Le proposte SEO sono incluse nella generazione completa. Keyword e slug sono suggerimenti
                      privati. L’indirizzo resta invariato.
                    </p>
                  )}
                  {catalog.includes('periodo_di_fioritura') && (
                    <p className='text-sm'>
                      I periodi proposti sono testo. Imposta i mesi manualmente nel catalogo.
                    </p>
                  )}
                  {current.length > 0 && (
                    <details className='rounded-lg bg-muted/50 p-3 text-sm'>
                      <summary>Valori del catalogo e modifica diretta ({current.length})</summary>
                      <div className='mt-3 space-y-2'>{current.map(c.renderField)}</div>
                    </details>
                  )}
                  {fields.map((k) => {
                    const field = pending[k], label = fieldLabel(k), before = draftValue(saved, k);
                    return (
                      <section key={k} className='space-y-2 border-t pt-3 text-sm'>
                        <h3 className='font-semibold'>
                          {label}
                          {decisions[k] === 'accepted'
                            ? ' · Accettata'
                            : decisions[k] === 'rejected'
                            ? ' · Rifiutata'
                            : ''}
                        </h3>
                        {before !== draftValue(doc, k) && (
                          <p className='text-muted-foreground'>
                            Prima della modifica · {before || 'Nessun testo salvato'}
                          </p>
                        )}
                        <label className='block'>
                          Testo della bozza
                          <Textarea
                            aria-label={label}
                            rows={k === 'Descrizione lunga e dettagliata' ? 7 : 2}
                            value={draftValue(doc, k)}
                            maxLength={isSeoField(k) ? seoFields[k].max : 8000}
                            onChange={(e) => change(editDraft(doc, k, e.target.value))}
                          />
                        </label>
                        {field && (
                          <div className='space-y-3 rounded-lg bg-muted/50 p-3'>
                            {!p.warnings.length && canBatch(k, field) && (
                              <label className='flex items-center gap-2'>
                                <input
                                  type='checkbox'
                                  checked={picked.includes(k)}
                                  onChange={(e) =>
                                    setSelected({ ...selected, [k]: e.target.checked ? field : undefined })}
                                />Seleziona {label}
                              </label>
                            )}
                            <Proposal
                              h={k}
                              field={field}
                              edit={(text) => p.edit(k, text)}
                              decide={(ok) => ok ? p.accept([k]) : p.dismiss(k)}
                            />
                          </div>
                        )}
                        {doc.warnings[k] && <p className='text-amber-900'>{doc.warnings[k]}</p>}
                        {doc.generated[k] && (
                          <details>
                            <summary>Testo AI originale e fonti della bozza</summary>
                            <p className='whitespace-pre-line'>{doc.generated[k]}</p>
                            {doc.evidence?.[k]?.map((s, j) => (
                              <p key={j}>Fonte {doc.citations?.[k]?.[j]} · {s}</p>
                            ))}
                          </details>
                        )}
                      </section>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </section>
        <details className='rounded-lg border bg-card p-3 text-sm'>
          <summary>Dati commerciali e altri campi</summary>
          <div className='mt-3 space-y-3'>
            {c.commercial}
            {extra.map(c.renderField)}
            <Link className='inline-block underline' to={c.management}>Gestione avanzata</Link>
          </div>
        </details>
        <details className='text-sm'>
          <summary>Storico e dettagli della revisione</summary>
          {p.prompt && <p>Profilo editoriale · {p.prompt}</p>}
          {p.history.filter((r) => r.revision < version).map((r) => (
            <Button
              key={r.revision}
              variant='link'
              onClick={() => p.restore(r.revision)}
            >
              Recupera versione {r.revision}
            </Button>
          ))}
          {p.history.length < 2 && <p>Nessuna versione precedente.</p>}
        </details>
        <div className='space-y-2 text-sm'>
          {openKeys.length > emptyKeys.length
            ? <p>Concludi le decisioni prima di approvare la revisione.</p>
            : unresolved
            ? <p>Controlla gli avvisi sulle fonti e registra la motivazione prima di approvare.</p>
            : state === 'ready' && !dirty
            ? (
              <>
                <p>Usa Aggiorna Shopify per l’invio diretto. Puoi anche preparare singoli campi nel catalogo interno.</p>
                {c.transfer(version)}
              </>
            )
            : state === 'reviewed' && !dirty
            ? <Button variant='outline' onClick={() => p.save('ready')}>Pronta per sincronizzazione</Button>
            : (
              <Button
                variant='outline'
                disabled={!Object.values(doc.texts).some((t) => t?.trim())}
                onClick={() => p.save('review')}
              >
                Segna come revisionata
              </Button>
            )}
        </div>
        {c.prepared}
        <ProductReview savedOnly openRequest={request} productId={c.productId}
          title={c.title} live={c.live} items={items} onDone={() => {}} onRefresh={c.refresh}
          blocked={changed || c.editing || unresolved || !c.canSync || (!!busy && busy !== 'sync')}
          unified={{row, sku:c.sku, onRevision:p.onRevision, onSending:p.onSending}}/>
      </fieldset>
    </div>
  );
}

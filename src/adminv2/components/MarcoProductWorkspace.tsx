import { readEditorialFaq, faqHeading, containsEditorialFaq } from '../lib/editorialFaq';
import { ProductFaq } from '../../components/storefront/ProductFaq';
import PlantColorSection from './PlantColorSection';
import type { ColorForm } from './usePlantColors';
import { isPlantColor } from '../../lib/plantColors';
import { type ReactNode, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle, CheckCircle2, Circle, CircleDot,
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
import { canBatch, draftValue, editDraft, editorialGroups, sourceNotes, recordedSourcesCurrent, commercialName, titleSuggestion } from '../lib/marcoWorkspace';
import { type Decisions, fieldLabel, type FieldProposal, Proposal, type Proposals } from './MarcoFieldReview';
import SourceWarningReview from './SourceWarningReview';
import type { AdminField, AdminContext, ProductDetail } from '../lib/adminApi';
import ProductReview, { type ReviewItem } from './ProductReview';
import type { SyncProgress } from './ShopifyProgress';
import { marcoSyncItems, matchesLive } from '../lib/marcoSync';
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
  colorFields: AdminField[];
  renderField: (field: AdminField) => ReactNode;
  sources: { key: string; label: string; text: string; origin: string; recommended?: boolean }[];
  commercial: ReactNode;
  gallery?: ReactNode;
  categories?: ReactNode;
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
  editingKeys: string[];
  woodbridge: boolean;
  management: string;
}
type Props = {
  catalog: WorkspaceCatalog;
  colors: ColorForm;
  structuredName: string;
  aiError: boolean;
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
  change: (doc: MarcoDocument) => boolean;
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
  if (commercialName(speciesName(doc))) return 'Usa soltanto il nome botanico e la cultivar.';
  if (!doc.notes.trim()) return 'Conferma i dati del catalogo o inserisci gli appunti del vivaio.';
  if (doc.notes.length > 12000) return 'Riduci gli appunti a 12.000 caratteri.';
  try {
    factsFromText(doc.notes, true, 64);
    return '';
  } catch (e) {
    return e instanceof Error ? e.message : 'Controlla gli appunti.';
  }
}

function Sources({
  catalog, doc, change, ready, picked, setPicked, confirmInfo, name, hint, disabled, open, setOpen
}: Pick<Props,'catalog'|'doc'|'change'> & {
  ready:boolean; picked:string[]; setPicked:(keys:string[])=>void; confirmInfo:(next:MarcoDocument)=>void;
  name:string; hint:string; disabled:boolean; open:boolean; setOpen:(open:boolean)=>void;
}) {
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
      const notes = sourceNotes(doc.notes,[{label:'',origin:'',text:new TextDecoder().decode(bytes)}]);
      if (notes.length>12000) {
        setImportError('Gli appunti superano 12.000 caratteri. Riducili prima di aggiungere il file.');
        return;
      }
      factsFromText(notes,true,64);
      change({...doc,notes});
    } catch {
      setImportError('Usa il file originale di 19 righe approvato per Woodbridge.');
    }
  }
  const addition = sourceNotes(doc.notes, catalog.sources.filter((s) => picked.includes(s.key)));
  const next = {
    ...doc, notes: addition, botanicalName: name.trim(),
    name: doc.name === speciesName(doc) || !doc.name ? name.trim() : doc.name,
  };
  const problem = evidenceError(next);
  const suggested = catalog.sources.filter(s=>s.recommended);
  return (
    <details open={open} onToggle={e=>setOpen(e.currentTarget.open)}
      className="rounded-lg border bg-card px-4 py-3 text-sm">
      <summary className="cursor-pointer font-medium">
        Informazioni di partenza per l’AI
        <span className="ml-2 text-xs font-normal text-muted-foreground">{ready ? 'Confermate' : 'Da confermare'}</span>
      </summary>
      <fieldset disabled={disabled} className="mt-4 min-w-0 space-y-4">
        <label className="block font-medium">
          Nome botanico e cultivar
          <Input className="mt-1" value={name} maxLength={255} aria-describedby="plant-identity"
            onChange={e=>{
              const value = e.target.value;
              change({...doc, botanicalName:value, name:doc.name===speciesName(doc) || !doc.name ? value : doc.name});
            }}/>
        </label>
        <p id="plant-identity" className="!mt-1 text-xs text-muted-foreground">
          {hint || 'Controlla specie e cultivar. Escludi formato, misure e SKU.'}
        </p>
        <div className="space-y-2 border-t pt-3">
          <div className="flex flex-wrap items-center gap-2">
            {!!suggested.length && <Button variant="outline" className="h-auto whitespace-normal py-2"
              onClick={()=>setPicked([...new Set([...picked,...suggested.map(s=>s.key)])])}>
              Seleziona le informazioni consigliate
            </Button>}
            <Button disabled={!!problem || ready} onClick={()=>{
              if (change(next)) confirmInfo(next);
            }}>Conferma informazioni</Button>
            <span className="text-xs tabular-nums text-muted-foreground" aria-live="polite">
              {picked.length===1 ? '1 fonte selezionata' : picked.length+' fonti selezionate'}
            </span>
          </div>
          <p role="status" className="text-xs text-muted-foreground">
            {problem || (ready ? 'Informazioni confermate per questa pianta.' :
              'Confermi la pianta e aggiungi agli appunti le fonti selezionate, senza avviare l’AI.')}
          </p>
        </div>
        {!!catalog.sources.length && <div className="space-y-2">
          <h3 className="font-medium">Fonti del catalogo</h3>
          <p className="text-xs text-muted-foreground">
            {suggested.length===2 && 'Usa insieme descrizione breve ed estesa se entrambe pertinenti. '}
            Seleziona solo dati verificati e autorizzati. Controlla anche i testi AI.
          </p>
          <div className="divide-y rounded-md border px-3">
            {catalog.sources.map(s=>(
              <div key={s.key} className="py-2.5">
                <label className="flex cursor-pointer items-start gap-3">
                  <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-primary"
                    checked={picked.includes(s.key)} onChange={e=>setPicked(e.target.checked ?
                      [...picked,s.key] : picked.filter(k=>k!==s.key))}/>
                  <span className="min-w-0">
                    <span className="font-medium">{s.label}</span>
                    <span className="ml-2 text-xs text-muted-foreground">{s.origin}</span>
                    {s.text.length<=150 && <span className="block whitespace-pre-line text-sm">{s.text}</span>}
                  </span>
                </label>
                {s.text.length>150 && <details className="ml-7">
                  <summary className="text-xs text-primary underline">Leggi il testo completo</summary>
                  <p className="mt-1 whitespace-pre-line">{s.text}</p>
                </details>}
              </div>
            ))}
          </div>
        </div>}
        <label className="block font-medium">
          Appunti del vivaio <span className="font-normal text-muted-foreground">· facoltativi con le fonti</span>
          <Textarea rows={3} className="mt-1 font-normal" value={doc.notes} maxLength={12000}
            onChange={e=>change({...doc,notes:e.target.value})}/>
        </label>
        {catalog.woodbridge && /woodbridge/i.test(name) && /hibiscus\s+syriacus/i.test(name) &&
          <label className="block">Appunti Woodbridge approvati · 19 righe
            <Input type="file" accept=".txt" onChange={e=>{
              const file=e.currentTarget.files?.[0];
              e.currentTarget.value='';
              if (file) void importNotes(file);
            }}/>
          </label>}
        {importError && <p role="alert">{importError}</p>}
      </fieldset>
    </details>
  );
}

const steps = ['Informazioni di partenza','Generazione AI','Revisione e salvataggio','Sincronizzazione Shopify'];
const states = {
  todo: [Circle,'Da completare','text-muted-foreground'],
  active: [CircleDot,'In corso','text-blue-800'],
  done: [CheckCircle2,'Completato','text-green-800'],
  warning: [AlertTriangle,'Richiede attenzione','text-amber-900'],
} as const;

function Workflow({phases}:{phases:(keyof typeof states)[]}) {
  return <ol aria-label="Fasi di lavoro" className="grid grid-cols-2 gap-3 rounded-lg border bg-card p-3 lg:grid-cols-4">
    {steps.map((label,i)=>{
      const [Mark, status, color] = states[phases[i]];
      return <li key={label} className="min-w-0 text-xs">
        <span className="font-medium">{i+1}. {label}{i===1 && <span className="font-normal text-muted-foreground"> · facoltativa</span>}</span>
        <span className={'mt-1 flex items-center gap-1.5 '+color}>
          <Mark className="size-3.5 shrink-0" aria-hidden/>
          {i===1 && phases[i]==='todo' && phases[2]!=='todo' ? 'Non avviata' : status}
        </span>
      </li>;
    })}
  </ol>;
}

function infoKey(doc: MarcoDocument, sources: WorkspaceCatalog['sources']) {
  const relevant = sources.filter(s=>s.key==='nome_botanico' || doc.notes.includes(' · '+s.label+'] '));
  return JSON.stringify([speciesName(doc),doc.notes,relevant.map(s=>[s.key,s.text,s.origin])]);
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
  const [progress,setProgress] = useState<SyncProgress>();
  const [receipt,setReceipt] = useState<SyncProgress>();
  function trackProgress(run?:SyncProgress) {
    setProgress(run);
    if (run) setReceipt(run);
  }
  const [sources,setSources] = useState<string[]>([]);
  const [confirmed,setConfirmed] = useState(() => version && !evidenceError(saved) &&
    recordedSourcesCurrent(saved.notes,c.sources) &&
    (saved.botanicalName || speciesName(saved)!==c.title) ? infoKey(saved,c.sources) : '');
  const ready = !!confirmed && !sources.length && confirmed===infoKey(doc,c.sources);
  const [infoOpen,setInfoOpen] = useState(!ready);
  useEffect(()=>{
    if (!ready) setInfoOpen(true);
  },[ready]);
  const structured = p.structuredName;
  const suggest = doc.botanicalName===undefined && (!speciesName(doc) || speciesName(doc)===c.title);
  const name = suggest ? structured || titleSuggestion(c.title) : speciesName(doc);
  const hint = !ready && suggest && name && !structured
    ? 'Suggerimento dal titolo, da verificare. Correggi specie e cultivar prima di confermare.' : !ready && name && name===structured
    ? 'Nome del catalogo, da verificare prima della conferma.' : '';
  const reason = !p.canAi ? 'Generazione non disponibile per questo profilo.' : ready ? ''
    : 'Controlla e conferma le informazioni di partenza. La modifica manuale resta disponibile.';
  const emptyKeys = openKeys.filter(k => !pending[k]?.edited.trim() ||
    (pending[k]?.assessment.status === 'MISSING' && pending[k]?.edited === pending[k]?.original));
  const changed = dirty || openKeys.some(k => !emptyKeys.includes(k));
  const unresolved = p.warnings.some((w) => !doc.sourceWarningResolutions?.some((r) => r.warning === w));
  const row = { document: saved, revision: version, state };
  const items = c.canSync && !changed && !c.editing && !unresolved
    ? marcoSyncItems(c.fields, c.context, c.approved, row) : [];
  const faq = readEditorialFaq(doc);
  const faqField = c.fields.find(f => f.key === 'faq');
  const faqPending = faq.items.length > 0 && !changed && !c.editing && !unresolved &&
    !items.some(item => item.field.key === 'faq') &&
    (!faqField || !c.live.identityVerified || !containsEditorialFaq(faqField.shopifyLiveValue, faq.items));
  const groupedKeys = new Set(editorialGroups.flatMap((g) => g.catalog));
  const extra = c.fields.filter((f) => !groupedKeys.has(f.key) && !isPlantColor(f.key));
  const toggle = (i: number) => setExpanded((old) => old.includes(i) ? old.filter((n) => n !== i) : [...old, i]);
  function improve(i: number, key: MarcoHeading) {
    setExpanded((old) => old.includes(i) ? old : [...old, i]);
    setTarget(key);
    generate(key);
  }
  function save(intent: 'edit'|'review'|'ready') {
    // A saved name and notes are reused on reopen. Confirm changed inputs even if
    // the operator skipped the preparation panel and went straight to Save.
    if (!ready && !evidenceError(doc) && (speciesName(doc)!==speciesName(saved) || doc.notes!==saved.notes)) {
      if (!window.confirm('Confermi il nome botanico e gli appunti attuali per questa bozza? Le fonti non aggiunte restano escluse.')) return;
      setConfirmed(infoKey(doc,c.sources));
    }
    p.save(intent);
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
          {speciesName(doc) && speciesName(doc) !== c.title && <p className='text-sm italic'>{speciesName(doc)}</p>}
          <p className='text-xs text-muted-foreground'>
            SKU {c.sku}
            {c.format && ' · ' + c.format}
            {c.updatedAt && ' · Aggiornato ' + formatDate(c.updatedAt)}
          </p>
          <div className='flex flex-wrap items-center gap-2 text-xs'>
            <span className='rounded-full bg-secondary px-2 py-1 text-primary'>{c.status}</span>
            <span>{dirty || p.colors.dirty ? 'Modifiche da salvare' : stateLabels[state]}{version > 0 && ' · Rev. ' + version}</span>
          </div>
        </div>
      </header>

      <Workflow phases={[
        unresolved ? 'warning' : ready ? 'done' : sources.length || doc.notes!==saved.notes || speciesName(doc)!==speciesName(saved) ? 'active' : 'todo',
        p.error && p.aiError ? 'warning' : busy==='generation' || busy===target ? 'active' :
          openKeys.length || decisionList.length || Object.keys(doc.generated).length ? 'done' : 'todo',
        unresolved || (p.error && !p.aiError) || review.length ? 'warning' : changed || c.editing || busy==='save' || busy==='catalog' ? 'active' :
          version && (state==='ready' || state==='reviewed') ? 'done' : 'todo',
        faq.issue || faqPending || receipt?.phase==='failed' || receipt?.phase==='uncertain' || c.fields.some(f=>f.syncState==='SYNC_ERROR') ? 'warning' : busy==='sync' ? 'active' :
          receipt?.phase==='success' && c.canSync && c.live.identityVerified && !items.length && !changed && !c.editing && !unresolved &&
          receipt.fields.every(({key})=>c.fields.some(f=>f.key===key && f.syncState==='SYNCED' && matchesLive(f,f.value))) ? 'done' : 'todo',
      ]}/>
      <Sources catalog={c} doc={doc} name={name} hint={hint} disabled={!!busy}
        open={infoOpen} setOpen={setInfoOpen} ready={ready} picked={sources} setPicked={setSources}
        change={next=>{
          if (!change(next)) return false;
          setConfirmed('');
          return true;
        }}
        confirmInfo={next=>{
          setSources([]);
          setConfirmed(infoKey(next,c.sources));
          setInfoOpen(false);
          requestAnimationFrame(()=>document.getElementById('marco-generate')?.focus());
        }}/>
      <div className='space-y-2 text-center'>
        <Button
          id="marco-generate"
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
          {p.canAi && !ready && !infoOpen && <button className="ml-1 font-medium text-primary underline"
            onClick={()=>{setInfoOpen(true);requestAnimationFrame(()=>document.querySelector<HTMLInputElement>(
              'input[aria-describedby="plant-identity"]')?.focus());}}>Completa le informazioni</button>}
        </p>
      </div>
      <div className='sticky top-0 z-10 space-y-2 rounded-lg border bg-background p-2 shadow-sm'>
        <p className='text-xs text-muted-foreground sm:text-center'>
          {changed
            ? openKeys.some(k=>!emptyKeys.includes(k)) ? 'Completa le decisioni aperte e salva la bozza prima dell’invio.' : 'Salva la bozza prima dell’invio.'
            : c.editing
            ? p.colors.dirty ? 'Salva i colori nella bozza prima dell’invio.' : 'Completa le modifiche nel catalogo prima dell’invio.'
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
            disabled={!!busy || p.colors.invalid || (!p.colors.dirty && (!doc.name.trim() || (!dirty && version > 0)))}
            onClick={() => save('edit')}
          >
            <Save size={16} />Salva bozza
          </Button>
          <Button
            variant='shopify'
            className='flex-1 gap-1 px-2 text-xs sm:text-sm'
            disabled={!!busy || !items.length}
            id="marco-sync"
            onClick={showSync}
          >
            <ShoppingBag size={16} />Aggiorna Shopify
          </Button>
        </div>
      </div>
      <fieldset disabled={!!busy} className='min-w-0 space-y-3'>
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
        {c.fields.filter(f => f.key === 'difficolta_di_coltivazione').map(c.renderField)}
        <PlantColorSection catalog={c} form={p.colors}/>
        {c.gallery}
        {c.categories}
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
            const nested = current.filter(f => f.key !== 'difficolta_di_coltivazione');
            const modified = fields.some(k=>draftValue(doc,k)!==draftValue(saved,k)) ||
              catalog.some(k=>c.editingKeys.includes(k));
            const hasDraft = version>0 && fields.some(k=>draftValue(saved,k));
            const sending = items.some(item=>catalog.includes(item.field.key));
            const inCatalog = current.filter(f=>f.value || f.shopifyLiveValue);
            const synced = !changed && !c.editing && !unresolved && c.live.identityVerified && inCatalog.length && inCatalog.every(f=>
              f.syncState==='SYNCED' && matchesLive(f,f.value) && (f.shopifyVerifiedAt ||
                receipt?.fields.slice(0,receipt.verified).some(v=>v.key===f.key)));
            const isFaq = fields.includes(faqHeading);
            const status = isFaq && (faq.issue || faqPending) ? 'FAQ da revisionare' : modified ? 'Modifiche non salvate' :
              keys.some(k=>review.includes(k) || gaps.includes(k)) ? 'Da revisionare' :
              keys.length ? 'Proposte AI disponibili' :
              hasDraft && state!=='ready' && state!=='reviewed' ? 'Salvato nell’Admin · Da revisionare' :
              sending ? 'Da sincronizzare' : synced ? 'Sincronizzato' : hasDraft ? 'Salvato nell’Admin' :
              inCatalog.length ? 'In catalogo' : 'Da compilare';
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
                      {title}{isFaq && faq.items.length > 0 && ' · ' + faq.items.length}
                      <span className={'mt-0.5 flex items-center gap-1 text-xs font-normal '+
                        (status==='Sincronizzato' ? 'text-green-800' : modified || status.includes('revisionare') ?
                          'text-amber-900' : sending || keys.length ? 'text-blue-800' : 'text-muted-foreground')}>
                        {status==='Sincronizzato' && <CheckCircle2 size={13} aria-hidden/>}
                        {status}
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
                  {isFaq && faq.issue && <p className="rounded-md bg-amber-50 p-3 text-amber-950" role="status">
                    {faq.issue} Il testo originale resta nella bozza.
                  </p>}
                  {isFaq && faq.items.length > 0 && <details className="rounded-lg border bg-background">
                    <summary className="cursor-pointer p-4 font-medium">Anteprima delle FAQ della bozza · {faq.items.length}</summary>
                    <ProductFaq items={faq.items} />
                  </details>}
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
                  {nested.length > 0 && (
                    <details className='rounded-lg bg-muted/50 p-3 text-sm'>
                      <summary>Valori del catalogo e modifica diretta ({nested.length})</summary>
                      <div className='mt-3 space-y-2'>{nested.map(c.renderField)}</div>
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
                            rows={k === faqHeading || k === 'Descrizione lunga e dettagliata' ? 7 : 2}
                            value={k === faqHeading && faq.items.length && !draftValue(doc, k).trimStart().startsWith('[')
                              ? draftValue(doc, k).replace(/\\r\\n|\\n/g, '\n')
                              : draftValue(doc, k)}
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
            ? <Button variant='outline' onClick={() => save('ready')}>Pronta per sincronizzazione</Button>
            : (
              <Button
                variant='outline'
                disabled={!Object.values(doc.texts).some((t) => t?.trim())}
                onClick={() => save('review')}
              >
                Segna come revisionata
              </Button>
            )}
        </div>
        {c.prepared}
        {(faq.issue || faqPending) && !busy && (
          <p role="status" className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-950">
            <strong>FAQ escluse dall’invio. </strong>
            {faq.issue || 'Confronta le FAQ della bozza con il catalogo e Shopify prima di procedere.'}
          </p>
        )}
        <ProductReview savedOnly openRequest={request} productId={c.productId}
          title={c.title} live={c.live} items={items} onDone={() => {}} onRefresh={c.refresh}
          blocked={changed || c.editing || unresolved || !c.canSync || (!!busy && busy !== 'sync')}
          unified={{row, progress, onProgress:trackProgress, sku:c.sku, onRevision:p.onRevision, onSending:p.onSending}}/>
      </fieldset>
    </div>
  );
}

import { useId, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { callAdminApi, callCatalogCommand, type AdminContext } from '../lib/adminApi';
import { categoryChanges, matchCategories, toggleCategory, type EditorialCollection } from '../lib/editorialCategories';

type Read = { updatedAt: string; selected: string[]; collections: EditorialCollection[]; preserved?: number };

/**
 * Manual editorial collections of one product. The same box serves the botanical sheet and
 * advanced management; its confirmation is separate from saving texts and is checked by the server.
 */
export default function EditorialCategories({ productId, context, embedded = false }: {
  productId: string;
  context: AdminContext | undefined;
  /** Inside "Operazioni su Shopify" the surrounding panel already provides frame and title. */
  embedded?: boolean;
}) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const heading = useId(), searchId = useId();
  const [draft, setDraft] = useState<{ updatedAt: string; ids: string[] }>();
  const [search, setSearch] = useState('');
  const [reviewing, setReviewing] = useState(false);
  const allowed = Boolean(user) && context?.ordinaryCatalog === true && context.operationalCapabilities?.categories === true;
  const read = useQuery({
    queryKey: ['admin', 'editorial', productId, user?.id], enabled: allowed, retry: false, staleTime: 30000,
    queryFn: () => callAdminApi<Read>({ action: 'get_catalog_collections', productId }),
  });
  const confirm = useMutation({
    mutationFn: (body: { expectedUpdatedAt: string; collectionIds: string[] }) =>
      callCatalogCommand<{ result: { state: string } }>({ action: 'set_catalog_collections', productId, ...body }, { reviewed: true }),
    onSuccess: async () => { setDraft(undefined); await read.refetch(); },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['admin', 'product', productId, user?.id] }),
  });
  if (!allowed) return null;

  const data = read.data;
  const collections = data?.collections ?? [];
  const current = data?.selected ?? [];
  const chosen = draft?.ids ?? current;
  const changes = categoryChanges(collections, current, chosen);
  const changed = changes.added.length > 0 || changes.removed.length > 0;
  const conflict = Boolean(draft && data && draft.updatedAt !== data.updatedAt);
  const canSend = context?.canSync === true;
  const busy = confirm.isPending;
  const visible = matchCategories(collections, search);
  const names = (list: EditorialCollection[]) => list.map((c) => c.title).join(', ');
  const cancel = () => { setDraft(undefined); confirm.reset(); };
  const reload = () => { cancel(); void read.refetch(); };
  const Title = embedded ? 'h3' : 'h2';

  return <section aria-labelledby={heading} className={embedded ? 'space-y-3' : 'space-y-3 rounded-lg border bg-card p-4'}>
    <div className='flex flex-wrap items-baseline justify-between gap-2'>
      <Title id={heading} className={embedded ? 'font-semibold' : 'text-lg font-semibold'}>Categorie</Title>
      {data && <Button variant='link' className='h-auto p-0' disabled={busy || read.isFetching} onClick={reload}>Aggiorna da Shopify</Button>}
    </div>
    <p className='text-sm text-muted-foreground'>
      Collezioni editoriali manuali del sito. La conferma è separata dal salvataggio dei testi e riguarda soltanto le categorie scelte qui.
    </p>
    {read.isPending && <p role='status'>Lettura delle categorie da Shopify…</p>}
    {read.isError && <div role='alert' className='space-y-2 rounded-md border border-destructive p-3 text-sm'>
      <p>{read.error.message}</p>
      <Button variant='outline' disabled={read.isFetching} onClick={() => void read.refetch()}>Riprova</Button>
    </div>}
    {data && <>
      <div className='space-y-1 text-sm'>
        <p className='font-medium'>Categorie attuali</p>
        {changes.selected.length
          ? <ul className='flex flex-wrap gap-1.5' aria-label='Categorie attuali'>{changes.selected.map((c) => <li key={c.id}><Badge variant='secondary'>{c.title}</Badge></li>)}</ul>
          : <p className='text-muted-foreground'>Nessuna categoria editoriale assegnata.</p>}
        {changes.preserved > 0 && <p className='text-muted-foreground'>
          Altre associazioni Shopify non gestite da questo riquadro · {changes.preserved}. Restano invariate.
        </p>}
      </div>
      {collections.length > 6 && <div className='space-y-1'>
        <label htmlFor={searchId} className='text-sm font-medium'>Cerca una categoria</label>
        <Input id={searchId} type='search' value={search} onChange={(e) => setSearch(e.target.value)} placeholder='Per esempio: frutto' />
      </div>}
      <fieldset className='space-y-1' disabled={busy || !canSend || conflict}>
        <legend className='text-sm font-medium'>Scegli le categorie {search.trim() && <span className='font-normal text-muted-foreground'>· {visible.length} di {collections.length}</span>}</legend>
        {!collections.length && <p className='text-sm text-muted-foreground'>Nessuna categoria editoriale disponibile.</p>}
        {collections.length > 0 && !visible.length && <p role='status' className='text-sm text-muted-foreground'>Nessuna categoria corrisponde alla ricerca.</p>}
        <div className='grid max-h-72 gap-x-4 overflow-y-auto sm:grid-cols-2'>
          {visible.map((c) => <label key={c.id} className='flex min-h-11 items-center gap-2 text-sm'>
            <Checkbox checked={chosen.includes(c.id)}
              onCheckedChange={(checked) => { confirm.reset(); setDraft({ updatedAt: draft?.updatedAt ?? data.updatedAt, ids: toggleCategory(chosen, c.id, checked === true) }); }} />
            {c.title}
          </label>)}
        </div>
      </fieldset>
      {!canSend && <p role='status' className='text-sm text-muted-foreground'>Questo account può consultare le categorie ma non inviarle a Shopify.</p>}
      {conflict && <div role='alert' className='space-y-2 rounded-md border border-destructive p-3 text-sm'>
        <p>Il prodotto è cambiato su Shopify durante la scelta. Ricarica lo stato attuale e ripeti la selezione: nulla è stato inviato.</p>
        <Button variant='outline' onClick={reload}>Ricarica le categorie attuali</Button>
      </div>}
      {changed && !conflict && <div role='status' className='space-y-1 rounded-md bg-secondary p-3 text-sm'>
        <p className='font-medium'>Modifiche da confermare</p>
        {changes.added.length > 0 && <p>Da aggiungere · {names(changes.added)}</p>}
        {changes.removed.length > 0 && <p>Da rimuovere · {names(changes.removed)}</p>}
      </div>}
      <div className='flex flex-wrap gap-2'>
        <Button variant='shopify' disabled={!changed || conflict || busy || !canSend} onClick={() => setReviewing(true)}>Conferma categorie</Button>
        <Button variant='outline' disabled={!draft || busy} onClick={cancel}>Annulla modifiche</Button>
      </div>
    </>}
    {busy && <p role='status'>Invio e verifica delle categorie in corso…</p>}
    {confirm.isError && <div role='alert' className='space-y-2 rounded-md border border-destructive p-3 text-sm'>
      <p>{confirm.error.message}</p>
      <Button variant='outline' onClick={reload}>Ricarica le categorie attuali</Button>
    </div>}
    {confirm.isSuccess && !draft && <p role='status' className='text-sm text-primary'>Categorie aggiornate e rilette da Shopify.</p>}
    <AlertDialog open={reviewing} onOpenChange={setReviewing}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Confermare le categorie su Shopify?</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className='space-y-2 text-sm'>
              {changes.added.length > 0 && <p>Da aggiungere · {names(changes.added)}</p>}
              {changes.removed.length > 0 && <p>Da rimuovere · {names(changes.removed)}</p>}
              <p>Testi, prezzi, disponibilità e ogni altra associazione del prodotto restano invariati. Il server registra la conferma e rilegge Shopify.</p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Torna alla scelta</AlertDialogCancel>
          <AlertDialogAction onClick={() => { if (draft && changed && !conflict) confirm.mutate({ expectedUpdatedAt: draft.updatedAt, collectionIds: changes.ids }); }}>
            Conferma e invia
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </section>;
}

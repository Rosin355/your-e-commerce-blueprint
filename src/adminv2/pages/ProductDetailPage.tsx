import { MARCO_PDP_FIELDS, attributeRows, isMarcoPdpField } from '../../../supabase/functions/_shared/marco-pdp-fields';
import MarcoCatalogTransfer from '../components/MarcoCatalogTransfer';
import MarcoBotanicalEditor, {marcoEnabled} from '../components/MarcoBotanicalEditor';
import { isPlantColor } from '../../lib/plantColors';
import { useState } from 'react';
import { catalogEvidence, productFormat } from '../lib/marcoWorkspace';
import { callAdminApi } from '../lib/adminApi';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import ExistingSheetAssistant from '../components/ExistingSheetAssistant';
import AiErrorNotice from '../components/AiErrorNotice';
import { isTechnicalProduct } from '../../../supabase/functions/_shared/admin-operational-core';
import { fieldWriteVersion } from '../lib/fieldWriteVersion';
import WorkflowGuide from '../components/WorkflowGuide';
import ProductReview from '../components/ProductReview';
import ProductLifecycle from '../components/ProductLifecycle';
import ProductAssetEditor from '../components/ProductAssetEditor';
import CatalogActions from '../components/CatalogActions';
import EditorialCategories from '../components/EditorialCategories';
import ProductOperations from '../components/ProductOperations';
import { ADMIN_READ_ONLY_RELEASE, readOnlyField, READ_ONLY_RELEASE_NOTICE } from '../lib/readOnlyRelease';
// F6 — Scheda prodotto in sola lettura, organizzata per sezioni.
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import type { AdminField, ProductSummary } from '../lib/adminApi';
import { isEditorValueSupported } from '../lib/fieldValueCodecs';
import FieldCard from '../components/FieldCard';
import {
  useAdminContext,
  useAcceptAiSuggestion,
  useAiSuggestions,
  useFieldCommand,
  useFieldSync,
  useGenerateAiSuggestion,
  useProductDetail,
  useRejectAiSuggestion,
} from '../hooks/useAdminData';
import { ENTITY_LABEL, formatDate, INVENTORY_NOTICE, siteState } from '../lib/labels';

const SHOPIFY_SYNC_LABEL: Record<string, string> = {
  synced: 'Sincronizzato',
  pending: 'In attesa',
  error: 'Errore',
  never: 'Mai sincronizzato',
};

export default function ProductDetailPage() {
  const { productId } = useParams<{ productId: string }>();
  return <ProductEditor key={productId} productId={productId} />;
}

function ProductEditor({ productId }: {productId: string | undefined}) {
  const cache = useQueryClient();
  const { user } = useAuth();
  const { data, isLoading, isError, error, refetch } = useProductDetail(productId);
  const { data: context } = useAdminContext();
  const [params]=useSearchParams();
  const [working,setWorking]=useState<Record<string,unknown>>({});
  function workingValue(key:string,value:unknown,editing:boolean) {
    setWorking(previous=>{const next={...previous}; if(editing)next[key]=value;else delete next[key];return next;});
  }
  const [prepared, setPrepared] = useState<Record<string,{value: unknown; version: number | null; hash?: string; revision:number}>>({});
  const [savingPrepared, setSavingPrepared] = useState(false);
  const command = useFieldCommand(productId);
  const fieldSync = useFieldSync(productId);
  const aiSuggestions = useAiSuggestions(productId, context?.canUseAi === true);
  const generateAi = useGenerateAiSuggestion(productId);
  const rejectAi = useRejectAiSuggestion(productId);
  const acceptAi = useAcceptAiSuggestion(productId);

  const assetRead=!!(marcoEnabled && user && productId && context?.ordinaryCatalog && context.canWrite &&
    data?.product.productId===productId && data.product.isActive && data.product.entityType!=='variation' &&
    data.shopifyLive.mapped && data.shopifyLive.identityVerified && !params.has('gestione') && !params.has('catalogo'));
  const summary=cache.getQueriesData<{items: ProductSummary[]}>({queryKey:['admin','products',user?.id]})
    .flatMap(([,list])=>list?.items??[]).find(item=>item.productId===productId);
  const knownFormats=summary?.variants?.map(v=>v.format).filter(Boolean).join(' · ');
  const formats=useQuery({
    queryKey:['admin','get_product_formats',user?.id,productId], staleTime:60000,retry:false,
    enabled:assetRead && !!context?.canRenameFormats && !knownFormats,
    queryFn:()=>callAdminApi<{variants?:{format:string}[]}>({action:'get_product_formats',productId}),
  });
  const gallery=useQuery({
    queryKey:['admin','get_product_gallery',user?.id,productId],staleTime:60000,retry:false,
    enabled:assetRead && !!context?.canManageGallery && !summary?.mainImage,
    queryFn:()=>callAdminApi<{images?:{url:string}[]}>({action:'get_product_gallery',productId}),
  });
  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-10 w-64" />
        {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
      </div>
    );
  }

  if (isError || !data) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" aria-hidden="true" />
        <AlertTitle>Prodotto non disponibile</AlertTitle>
        <AlertDescription>
          {(error as Error)?.message}{' '}
          <button className="underline" onClick={() => refetch()}>Riprova</button>
        </AlertDescription>
      </Alert>
    );
  }

  const { product, sections, history, shopifyLive } = data;
  const titleField = sections
    .flatMap((s) => s.fields)
    .find((f) => f.key === 'title' || f.key === 'name');
  const title = (titleField?.value as string) || (titleField?.shopifyLiveValue as string) || 'Scheda prodotto';
  const technical = isTechnicalProduct([product.sku], title, product.productId, sections.flatMap(s => s.fields).find(f => f.key === 'tags')?.value);
  const canManageAssets = !ADMIN_READ_ONLY_RELEASE && context?.ordinaryCatalog &&
    product.entityType !== 'variation' && shopifyLive.available && shopifyLive.mapped && shopifyLive.identityVerified;


  const allFields = sections.flatMap(section => section.fields);
  const catalogValues = shopifyLive.mapped || allFields.some(f=>f.key==='description' && f.capabilities.currentValueExists && f.value!=null);
  const simple = marcoEnabled && context?.ordinaryCatalog && catalogValues && !params.has('gestione') && !ADMIN_READ_ONLY_RELEASE;
  const calendar = (f: AdminField) => f.editorType === 'month_multiselect' || f.key.startsWith('periodo_');
  const groups = simple ? [
    {name:'Testi', fields:allFields.filter(f=>['title','description','short_description','optimized_description','promo_text'].includes(f.key))},
    {name:'Botanica', fields:allFields.filter(f=>!calendar(f) && (isPlantColor(f.key) || f.group==='botanical' || isMarcoPdpField(f.key) || ['faq','key_features','key_benefits','special_bullets','curiosita','nome_botanico','nome_comune'].includes(f.key)))},
    {name:'SEO', fields:allFields.filter(f=>f.key.startsWith('seo_') || ['tags','handle'].includes(f.key))},
    {name:'Calendario', fields:allFields.filter(calendar)},
  ] : [
    { name: 'Contenuti del prodotto', keys: ['title', 'description', 'short_description'] },
    { name: 'Botanica', keys: [...MARCO_PDP_FIELDS] },
    { name: 'Ricerca e navigazione', keys: ['seo_title', 'seo_description', 'tags'] },
  ].map(group => ({ ...group, fields: allFields.filter(f => group.keys.includes(f.key) &&
    context?.canWrite && !ADMIN_READ_ONLY_RELEASE && f.capabilities.canUpdate && fieldWriteVersion(f) !== null &&
    isEditorValueSupported(f, f.capabilities.currentValueExists ? f.value : f.shopifyLiveValue ?? f.value)) }));
  const mainFields = new Set(groups.flatMap(group => group.fields));
  const verifiedSync = context?.canSync === true && shopifyLive.identityVerified === true && Boolean(shopifyLive.productId);
  const savedFields = [...mainFields].flatMap(field => {
    if (field.value == null || (typeof field.value === "string" && !field.value.trim()) ||
        (Array.isArray(field.value) && !field.value.length) || !field.capabilities.canUpdate || !field.capabilities.currentValueExists || !field.version ||
        !field.shopifySyncAllowed || !field.shopifyDestination || !field.shopifyBaselineHash ||
        field.publishBlocked || field.reviewStatus !== 'approved' || !(field.syncState === 'PENDING_SYNC' ||
          (field.syncState === 'INTERNAL_ONLY' && field.origin === 'manual' &&
           JSON.stringify(field.value) !== JSON.stringify(field.shopifyLiveValue))) ||
        Object.prototype.hasOwnProperty.call(working,field.key) || prepared[product.productId+field.key]) return [];
    return [{field, send:true, change:{value:field.value,version:field.version,hash:field.shopifyBaselineHash,revision:field.version}}];
  });
  const long = allFields.find(f => f.key === 'description');
  function prepareField(field: AdminField, value: unknown, version=fieldWriteVersion(field), hash=field.shopifyBaselineHash) {
    workingValue(field.key,undefined,false);
    const id = product.productId + field.key;
    setPrepared(previous => ({ ...previous, [id]: {value, version, hash, revision:(previous[id]?.revision ?? 0) + 1} }));
  }
  const images = allFields.find(f => f.key === 'image_urls');
  const urls=images?.value ?? (shopifyLive.identityVerified ? images?.shopifyLiveValue : undefined);
  const photo=summary?.mainImage || (Array.isArray(urls) ? urls[0] : undefined) ||
    (assetRead && context?.canManageGallery ? gallery.data?.images?.[0]?.url : undefined);
  const formatField=allFields.find(f=>['format','formato'].includes(f.key));
  const attributes=allFields.find(f=>f.key==='attributi_prodotto');
  const format=productFormat([
    ...(summary?.variants?.map(v=>v.format) ?? []),
    ...(assetRead && context?.canRenameFormats ? formats.data?.variants?.map(v=>v.format) ?? [] : []),
  ],formatField?.value ?? (shopifyLive.identityVerified && formatField?.shopifyLiveValue),
    (shopifyLive.identityVerified && attributes?.shopifyLiveValue) || attributes?.value);
  const unified=!!(simple && context?.canWrite && context.editableFieldKeys?.includes('description') &&
    product.isActive && product.entityType!=='variation' && !technical && !params.has('catalogo') &&
    !params.has('gestione') && !params.has('scheda') && !params.has('revisione') && !params.has('botanica'));
  if (((!catalogValues && !params.has('catalogo')) || params.has('botanica')) && marcoEnabled && !params.has('gestione') && !ADMIN_READ_ONLY_RELEASE && context?.ordinaryCatalog &&
    context.canWrite && context.editableFieldKeys?.includes('description') && product.isActive && product.entityType!=='variation') {
    const catalogSources = allFields.flatMap(field => {
      if (!isMarcoPdpField(field.key) || !field.capabilities.canUpdate || !context.editableFieldKeys?.includes(field.key)) return [];
      const value = field.capabilities.currentValueExists ? field.value : field.shopifyLiveValue;
      if (value == null || !isEditorValueSupported(field,value)) return [];
      const text = field.key === 'attributi_prodotto'
        ? attributeRows(value)?.map(row => row.key + ': ' + row.value).join('\n') : value;
      return typeof text === 'string' && text.trim() ? [{label:field.label, text}] : [];
    });
    return <MarcoBotanicalEditor sku={product.sku} format={typeof format === 'string' ? format : undefined}
      photo={typeof photo === 'string' && /^(?:https:\/\/|\/(?!\/))/.test(photo) ? photo : undefined}
      catalogSources={catalogSources} key={product.productId} id={product.productId} productId={product.productId} title={title}
      owner={context.roles.includes('admin')} canAi={context.canUseAi===true && long?.aiAllowed===true}
      management={'/admin/products/'+product.productId+'?gestione=1'}/>;
  }
  const galleryEditor = canManageAssets && context?.canManageGallery
    ? <ProductAssetEditor key={product.productId+'-gallery'} productId={product.productId} title={title} kind="gallery"/>
    : null;
  const operations = <>
      {ADMIN_READ_ONLY_RELEASE ? <p>{siteState(shopifyLive)}</p> : <ProductOperations key={product.productId+':'+user?.id} productId={product.productId} sku={product.sku} live={shopifyLive} creation={params.get('creazione')} />}
      {!ADMIN_READ_ONLY_RELEASE && shopifyLive.mapped && shopifyLive.identityVerified && product.entityType !== 'variation' && <CatalogActions key={product.productId} productId={product.productId} categoriesInSheet={Boolean(simple)} technical={technical} showPublication={shopifyLive.publicationStatus==='DRAFT' || (shopifyLive.publicationStatus==='ACTIVE' && shopifyLive.siteVisible===false)} context={context} />}
      {!ADMIN_READ_ONLY_RELEASE && context?.ordinaryCatalog && context.canSync && context.lifecycleActions && <ProductLifecycle key={product.productId} productId={product.productId} allowed={canManageAssets?context.lifecycleActions:[]} status={shopifyLive.publicationStatus} visible={shopifyLive.siteVisible} />}
      {canManageAssets && <>
        {galleryEditor}
        {context?.canRenameFormats && <ProductAssetEditor key={product.productId+'-formats'} productId={product.productId} kind="formats"/>}
      </>}

  </>;
  const renderField = (field: AdminField) => (
    <FieldCard
      key={product.productId + field.key + (prepared[product.productId + field.key]?.revision ?? 0)}
      simple={unified || Boolean(simple && mainFields.has(field))}
      prepared={prepared[product.productId + field.key]}
      onStage={context?.ordinaryCatalog && mainFields.has(field) ? (value,version,hash)=>prepareField(field,value,version,hash):undefined}
      onWorkingValue={mainFields.has(field)?(value,editing)=>workingValue(field.key,value,editing):undefined}
      advanced={!mainFields.has(field)}
      field={ADMIN_READ_ONLY_RELEASE ? readOnlyField(field) : field}
      onSaved={() => setPrepared(prev => {
        const next = {...prev}; delete next[product.productId + field.key]; return next;
      })}
      onCommand={command.mutateAsync}
      onSync={fieldSync.mutateAsync}
      syncEnabled={!unified && !(simple && mainFields.has(field)) && !ADMIN_READ_ONLY_RELEASE && context?.canSync === true && (!context.ordinaryCatalog || shopifyLive.identityVerified === true) && field.shopifySyncAllowed === true}
      onConflict={async () => { await refetch(); if (context?.canUseAi && !ADMIN_READ_ONLY_RELEASE) await aiSuggestions.refetch(); }}
      aiSuggestion={unified ? undefined : aiSuggestions.data?.find((item) => item.fieldKey === field.key)}
      onGenerateAi={!unified && context?.canUseAi && aiSuggestions.isSuccess ? async input => { await generateAi.mutateAsync(input); } : undefined}
      onRejectAi={async (suggestionId) => { await rejectAi.mutateAsync(suggestionId); }}
      onAcceptAi={async (input) => { await acceptAi.mutateAsync(input); }}
    />
  );
  if (unified && context) {
    const sources=catalogEvidence(allFields,context.editableFieldKeys??[],!!shopifyLive.identityVerified,html=>{
      const template=document.createElement('template');
      template.innerHTML=html.replace(/<\/(?:li|div|p|h[1-6])>|<br\s*\/?>/gi,'\n');
      template.content.querySelectorAll('script,style').forEach(n=>n.remove());
      return template.content.textContent??'';
    });
    const management='/admin/products/'+product.productId+'?gestione=1';
    const available=[...mainFields].filter(f=>!['handle','tags','optimized_description'].includes(f.key));

    const selected=available.flatMap(field=>{
      const change=prepared[product.productId+field.key];
      return change && !(field.key in working)?[{field,change,send:false}]:[];
    });
    const approved=savedFields.filter(item=>available.includes(item.field));
    const id=product.productId;
    return <MarcoBotanicalEditor key={id} id={id} productId={id} title={title}
      owner={context.roles.includes('admin')} management={management}
      canAi={!!context.canUseAi && long?.aiAllowed===true && !long.locked && !long.manualOnly}
      workspace={{
        title, sku:product.sku, management, sources, fields:available, colorFields:allFields.filter(f=>isPlantColor(f.key)), renderField,
        woodbridge:id==='295f278c-e74f-4305-a35b-e3f7aa259146' && product.sku==='OG_124436-02' &&
          shopifyLive.identityVerified && shopifyLive.productId==='gid://shopify/Product/15357626253652',
        photo:typeof photo==='string' && /^(?:https:\/\/|\/(?!\/))/.test(photo)?photo:undefined,
        format:typeof format==='string'?format:undefined,
        status:!shopifyLive.identityVerified?'Shopify da verificare':
          shopifyLive.publicationStatus==='ACTIVE'?'Attivo su Shopify':shopifyLive.publicationStatus==='DRAFT'?'Bozza Shopify':siteState(shopifyLive),
        editingKeys:available.filter(f=>f.key in working || prepared[id+f.key]).map(f=>f.key),
        updatedAt:product.updatedAt, editing:!!Object.keys(working).length || !!Object.keys(prepared).length,
        gallery: galleryEditor ?? (canManageAssets && context?.canManageGallery === false
          ? <p className="text-sm text-muted-foreground">Foto di foglia e fiore · questo account non è abilitato alla modifica della galleria.</p>
          : null),
        categories: shopifyLive.mapped && shopifyLive.identityVerified
          ? <EditorialCategories key={id+'-categories'} productId={id} context={context}/> : null,
        commercial:<p>SKU {product.sku} · Prezzo {shopifyLive.price ?? 'non disponibile'} · {siteState(shopifyLive)}</p>,
        transfer:revision=><MarcoCatalogTransfer workspace key={revision} id={id} productId={id} revision={revision}
          definitionFor={k=>available.find(f=>f.key===k)}
          allowed={k=>!(k in working) && (!isMarcoPdpField(k) || context.supportsMarcoPdpFields===true) &&
            available.some(f=>f.key===k && f.capabilities.canUpdate && fieldWriteVersion(f)!==null &&
              f.shopifySyncAllowed && isEditorValueSupported(f,f.value ?? f.shopifyLiveValue))}
          current={k=>{const f=available.find(f=>f.key===k);return working[k] ?? prepared[id+k]?.value ?? f?.value ?? f?.shopifyLiveValue;}}
          prepare={(k,v)=>{const f=available.find(f=>f.key===k);if(f)prepareField(f,v);}}/>,
        prepared:<ProductReview onSaving={setSavingPrepared} productId={id} title={title} live={shopifyLive} items={selected} onRefresh={refetch}
          onDone={key=>setPrepared(prev=>{const next={...prev};delete next[id+key];return next;})}/>,
        productId:id, live:shopifyLive, context, approved, refresh:refetch, saving:command.isPending || savingPrepared,
        canSync:verifiedSync && shopifyLive.available && shopifyLive.mapped && product.productId===productId,
      }}/>;
  }
  return (
    <div className="space-y-5">
      <Link
        to="/admin/products"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Torna ai prodotti
      </Link>


      <header className="space-y-2">
        <h1 className="text-xl font-semibold">{title}</h1>
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span>Aggiornato il {formatDate(product.updatedAt)}</span>
          <Badge variant={product.isActive ? 'secondary' : 'outline'}>
            {product.isActive ? 'Record interno presente' : 'Record interno disattivato'}
          </Badge>
        </div>
        <p className="rounded-md bg-muted p-2 text-xs text-muted-foreground">
          {ADMIN_READ_ONLY_RELEASE ? READ_ONLY_RELEASE_NOTICE : context?.canWrite
            ? 'Il salvataggio aggiorna prima l’Admin. Shopify cambia soltanto dopo un’azione esplicita di sincronizzazione.'
            : (context?.readOnlyReason ?? 'Questa scheda è in sola lettura.')}
        </p>
      </header>

      {marcoEnabled && context?.ordinaryCatalog && context.canWrite && !ADMIN_READ_ONLY_RELEASE && Number(params.get('revisione'))>0 &&
        <MarcoCatalogTransfer key={product.productId+params.toString()} id={params.get('scheda') || product.productId}
          productId={params.has('scheda') ? null : product.productId} destination={params.has('scheda') ? product.productId : undefined} revision={Number(params.get('revisione'))}
          definitionFor={k=>allFields.find(f=>f.key===k)}
          allowed={k=>(!isMarcoPdpField(k) || context.supportsMarcoPdpFields===true) && allFields.some(f=>f.key===k && f.capabilities.canUpdate && fieldWriteVersion(f)!==null && f.shopifySyncAllowed && isEditorValueSupported(f,f.value ?? f.shopifyLiveValue))}
          current={k=> {const f=allFields.find(f=>f.key===k);return working[k] ?? prepared[product.productId+k]?.value ?? f?.value ?? f?.shopifyLiveValue;}}
          prepare={(k,v)=>{const f=allFields.find(f=>f.key===k);if(f)prepareField(f,v);}}/>}
      {!simple && <section aria-label="Percorso prodotto" className="rounded-lg border bg-card p-4">
        <h2 className="font-semibold">Stato e prossima azione</h2>
        <p>{shopifyLive.mapped && shopifyLive.publicationStatus !== 'DRAFT'
          ? 'Modifica interna → Confronto Shopify → Aggiornamento verificato'
          : 'Bozza interna → Bozza Shopify → Verifica commerciale → Pubblicazione sul sito'}</p>
        {context?.ordinaryCatalog && shopifyLive.mapped && !shopifyLive.identityVerified && <p role="status" className="text-amber-900">Prima dell’invio verifica il collegamento fra SKU, varianti e ID Shopify.</p>}
        {technical && <p className="mt-2 rounded bg-amber-100 p-2 text-amber-950">Prodotto tecnico. La pubblicazione è bloccata.</p>}
      </section>}
      {!simple && operations}
      {simple && <details className="rounded-lg border p-4"><summary>Dati commerciali</summary>
        <p>SKU {product.sku} · Prezzo {shopifyLive.price ?? 'non disponibile'}</p><p>{siteState(shopifyLive)}</p></details>}
      {simple && context?.canWrite && <WorkflowGuide action={
        Object.keys(working).length ? <a href={'#campo-'+Object.keys(working)[0]} className="underline">Torna al campo in modifica</a> :
        Object.keys(prepared).length ? <a href="#revisione-catalogo" className="underline">Controlla i valori preparati</a> :
        verifiedSync && savedFields.length ? <a href="#invio-shopify" className="underline">Vai al riepilogo Shopify</a> :
        params.has('revisione') ? <a href="#trasferimento-botanico" className="underline">Vai ai campi della revisione</a> :
        context.editableFieldKeys?.includes('description') && product.isActive && product.entityType!=='variation' &&
        <Link className="font-semibold underline" to="?botanica=1">Apri scheda botanica privata</Link>}>
        {Object.keys(working).length ? 'Controlla il testo in modifica e salvalo nel catalogo Admin.' :
         Object.keys(prepared).length ? 'Controlla e salva nel catalogo i valori preparati dalla revisione.' :
         verifiedSync && savedFields.length ? 'Le modifiche salvate sono disponibili nel riepilogo Shopify. Seleziona i campi da inviare.' :
         params.has('revisione') ? 'Controlla nel trasferimento quali valori sono disponibili per questa revisione e per il tuo account.' :
         'Questa è la scheda del prodotto esistente. I campi modificabili riportano il comando Modifica.'}
      </WorkflowGuide>}
      {simple && <p role="status">{Object.keys(working).length ? 'Bozza non salvata · '+allFields.filter(f=>Object.prototype.hasOwnProperty.call(working,f.key)).map(f=>f.label).join(', ') :
        allFields.some(f=>f.syncState==='SYNC_ERROR') ? 'Errore da risolvere' :
        allFields.some(f=>f.syncState==='PENDING_SYNC') ? 'Modifiche da sincronizzare' :
        shopifyLive.syncStatus==='synced' && shopifyLive.identityVerified ? 'Sincronizzato e verificato' :
        shopifyLive.syncStatus==='error' ? 'Errore da risolvere' : 'Modifiche salvate nell’Admin'}</p>}
      {simple && shopifyLive.mapped && shopifyLive.identityVerified && product.entityType !== 'variation' &&
        <EditorialCategories key={product.productId+'-categories'} productId={product.productId} context={context}/>}
      {!ADMIN_READ_ONLY_RELEASE && context?.canUseAi && aiSuggestions.isLoading && <p role="status">Recupero delle proposte salvate…</p>}
      {context?.canUseAi && aiSuggestions.isError && <AiErrorNotice>Lettura delle proposte non riuscita. Puoi modificare la bozza manualmente.{' '}
        <button className="underline" onClick={() => void aiSuggestions.refetch()}>Rileggi le proposte salvate</button>
      </AiErrorNotice>}

      {!simple && context?.canUseAi && long && mainFields.has(long) && long.aiAllowed && !long.manualOnly &&
        <ExistingSheetAssistant key={product.productId} fields={allFields} title={title} liveVerified={shopifyLive.identityVerified===true}
          activeValues={{...Object.fromEntries(allFields.flatMap(f=>{const p=prepared[product.productId+f.key];return p?[[f.key,p.value]]:[];})),...working}}
          stage={prepareField}/>}
      {simple && verifiedSync && <ProductReview savedOnly key={product.productId+'-saved'}
        productId={product.productId} title={title} live={shopifyLive} onRefresh={refetch} onDone={() => {}}
        items={savedFields}/>}
      {groups.filter(group => simple || group.fields.length).map((group, index) => <details key={group.name} open={index === 0} className="rounded-lg border p-4">
        <summary className="cursor-pointer font-semibold">{group.name}</summary>
        <div className="mt-3 grid gap-3 lg:grid-cols-2">{group.fields.length ? group.fields.map(renderField) : <p>Nessun campo disponibile su questo prodotto.</p>}</div>
      </details>)}
      {context?.ordinaryCatalog && context.canWrite && <ProductReview key={product.productId} productId={product.productId} title={title} live={shopifyLive}
        items={allFields.flatMap(field=>{const change=prepared[product.productId+field.key];
          return change && !Object.prototype.hasOwnProperty.call(working,field.key)?[{field,change,send:!simple && verifiedSync && field.shopifySyncAllowed===true && Boolean(change.hash)}]:[];})}
        onDone={key=>setPrepared(prev=>{const next={...prev};delete next[product.productId+key];return next;})}
        onRefresh={refetch}/>}
      <details className="space-y-3 rounded-lg border p-4">
        <summary className="cursor-pointer font-semibold">{simple?'Dettagli avanzati':'Opzioni avanzate · Dati tecnici e permessi'}</summary>
        {simple && operations}
        {simple && context?.canWrite && context.editableFieldKeys?.includes('description') && product.isActive &&
          product.entityType !== 'variation' && <Link className="underline" to="?botanica=1">Riapri l’Editor botanico</Link>}
        {product.parentProductId && <Link className="underline" to={`/admin/products/${product.parentProductId}`}>Torna al prodotto padre {product.parentSku}</Link>}
        <div className="space-x-2 text-sm">{product.sku} · {ENTITY_LABEL[product.entityType] ?? product.entityType}</div>
      <details className="rounded-lg border bg-card p-4"><summary className="cursor-pointer">Avanzato · lettura Shopify</summary>
        <div className="mb-2 flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">Valore Shopify live</h2>
          <Badge variant={shopifyLive.available ? 'secondary' : 'outline'}>
            {shopifyLive.available ? 'Connesso in sola lettura' : 'Non disponibile'}
          </Badge>
        </div>
        {shopifyLive.available ? (
          <dl className="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-6">
            <div><dt className="text-xs text-muted-foreground">Handle</dt><dd>{shopifyLive.handle ?? '—'}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Stato prodotto Shopify</dt><dd>{shopifyLive.publicationStatus ?? '—'}</dd></div>
            <div><dt className="text-xs text-muted-foreground">ID Shopify</dt><dd className="break-all">{shopifyLive.productId ?? '—'}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Prezzo</dt><dd>{shopifyLive.price ?? '—'}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Prezzo barrato</dt><dd>{shopifyLive.compareAtPrice ?? '—'}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Stato sync corrente</dt><dd>{SHOPIFY_SYNC_LABEL[shopifyLive.syncStatus ?? 'never'] ?? shopifyLive.syncStatus}</dd></div>
          </dl>
        ) : <p className="text-sm text-muted-foreground">{shopifyLive.error}</p>}
      </details>

        {sections.map(section => {
          const fields = section.fields.filter(field => !mainFields.has(field));
          return fields.length > 0 && <details key={section.key}>
            <summary className="cursor-pointer">{section.label} · {fields.length} {fields.length === 1 ? 'campo' : 'campi'}</summary>
            {section.key === 'inventory' && <p>{INVENTORY_NOTICE}</p>}
            <div className="grid gap-3 lg:grid-cols-2">{fields.map(renderField)}</div>
          </details>;
        })}
        <Accordion type="multiple">
        <AccordionItem value="history">
          <AccordionTrigger className="text-base font-semibold">Cronologia modifiche</AccordionTrigger>
          <AccordionContent>
            {!history?.length ? (
              <p className="text-sm text-muted-foreground">Nessuna modifica registrata.</p>
            ) : (
              <ul className="space-y-2">
                {history.map((h) => (
                  <li key={h.id} className="rounded-md border bg-card p-2 text-sm">
                    <span className="font-medium">{h.field_key}</span>{' '}
                    <span className="text-muted-foreground">
                      · {h.change_type} · {h.actor_label ?? 'Sistema'} · {formatDate(h.created_at)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </AccordionContent>
        </AccordionItem>
      </Accordion>
      </details>
    </div>
  );
}

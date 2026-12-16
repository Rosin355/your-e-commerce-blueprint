import { PlantColors } from '@/components/PlantColors';
import { colorCounts, matchesColors, type PlantColor } from '@/lib/plantColors';
import { useStorefrontSeo } from "@/hooks/useStorefrontSeo";
import { CatalogProductCard } from "@/components/storefront/CatalogProductCard";
import { Button } from "@/components/ui/button";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ChevronRight, Loader2 } from "lucide-react";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { Footer } from "@/components/Footer";
import {
  fetchCollectionByHandle,
  ShopifyCollectionMeta,
  ShopifyProduct,
} from "@/lib/shopify";

const CollectionPage = () => {
  const navigate = useNavigate();
  const { handle = "" } = useParams<{ handle: string }>();
  const [collection, setCollection] = useState<ShopifyCollectionMeta | null>(null);
  const [products, setProducts] = useState<ShopifyProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected,setSelected] = useState<PlantColor[]>([]);
  const [visible,setVisible] = useState(60);
  const [attempt,setAttempt] = useState(0);
  const [notFound, setNotFound] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setLoading(true);
    setProducts([]);
    setCollection(null);
    setSelected([]);
    setVisible(60);
    setNotFound(false);
    setApiError(null);
    async function load() {
      const byId = new Map<string,ShopifyProduct>();
      const seen = new Set<string>();
      let cursor: string|null = null;
      do {
        const res = await fetchCollectionByHandle(handle,60,cursor,controller.signal);
        if (!active) return;
        if (!res.collection) {
          if (cursor) throw new Error('Collezione cambiata durante la lettura');
          setNotFound(true);
          return;
        }
        if (!cursor) setCollection(res.collection);
        for (const product of res.products) byId.set(product.node.id,product);
        // Keep the first cards visible while completing the colour counts.
        if (!cursor || !res.nextCursor) setProducts([...byId.values()]);
        cursor=res.nextCursor;
        if (cursor && seen.has(cursor)) throw new Error('Cursore collezione ripetuto');
        if (cursor) seen.add(cursor);
      } while (cursor);
    }
    load().catch(err=>{
      if (active) setApiError(err instanceof Error ? err.message : String(err));
    }).finally(()=>{if(active) setLoading(false);});
    return () => {active=false;controller.abort();};
  }, [handle,attempt]);

  const counts=useMemo(()=>colorCounts(products),[products]);
  const filtered=useMemo(()=>products.filter(p=>matchesColors(p,selected)),[products,selected]);
  const title = collection?.title || handle.replace(/-/g, " ");
  const description = collection?.description || "";

  useStorefrontSeo({
    title: `${collection?.seo?.title || title} | Online Garden`,
    description: collection?.seo?.description || description,
    path: `/collections/${encodeURIComponent(handle)}`,
    noindex: notFound || !!apiError || !collection,
  });

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SiteHeader variant="page" />

      <main id="main-content" tabIndex={-1} className="flex-1 pt-4 md:pt-6">
        <div className="container mx-auto max-w-[1280px] px-4">
          {/* Diagnostica visibile SOLO in sviluppo (mai al cliente in produzione) */}
          {import.meta.env.DEV && !loading && (
            <div className="mt-3 rounded-md border border-dashed border-border bg-muted/30 px-3 py-2 text-[11px] text-muted-foreground">
              <span className="font-semibold">[DEV] </span>
              handle: <code>{handle}</code> · collection: {notFound ? "MISSING" : "FOUND"} · prodotti: {products.length}
              {apiError ? <> · errore Storefront: {apiError}</> : null}
            </div>
          )}
          <nav className="flex items-center gap-2 text-xs text-muted-foreground pt-4">
            <button type="button" onClick={() => navigate("/")} className="hover:text-foreground">
              Home
            </button>
            <ChevronRight className="h-3 w-3 opacity-60" />
            <Link to="/collections/all" className="hover:text-foreground">
              Collezioni
            </Link>
            <ChevronRight className="h-3 w-3 opacity-60" />
            <span className="text-foreground capitalize">{title}</span>
          </nav>

          <header className="py-10 md:py-14">
            <h1 className="font-heading text-[2.5rem] font-semibold leading-[1.05] text-foreground md:text-[3rem] capitalize">
              {title}
            </h1>
            {description && (
              <p className="mt-5 max-w-3xl text-[15px] leading-7 text-muted-foreground">
                {description}
              </p>
            )}
          </header>

          {loading && !products.length ? (
            <div role="status" className="flex items-center justify-center py-20"><span className="sr-only">Caricamento collezione</span>
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : apiError && !products.length ? (
            <div role="alert" className="border border-border bg-card p-6 text-center">
              <h2 className="text-lg font-semibold">Impossibile caricare la collezione</h2>
              <p className="my-3 text-muted-foreground">Controlla la connessione e riprova.</p>
              <Button onClick={() => setAttempt(value => value + 1)}>Riprova</Button>
            </div>
          ) : notFound ? (
            <div className="border border-border bg-card p-10 text-center">
              <p className="text-base font-semibold text-foreground">
                Collezione non disponibile
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Questa collezione non è ancora pubblicata. Torna più tardi o esplora il catalogo
                completo.
              </p>
              <Link
                to="/collections/all"
                className="mt-4 inline-flex items-center gap-2 border border-foreground px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-foreground hover:bg-foreground hover:text-background"
              >
                Vai a tutti i prodotti
              </Link>
            </div>
          ) : products.length === 0 ? (
            <div className="border border-border bg-card p-10 text-center">
              <p className="text-base font-semibold text-foreground">
                Nessun prodotto in questa collezione
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Stiamo curando questa selezione. Nel frattempo, scopri il resto del catalogo.
              </p>
              <Link
                to="/collections/all"
                className="mt-4 inline-flex items-center gap-2 border border-foreground px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-foreground hover:bg-foreground hover:text-background"
              >
                Esplora tutti i prodotti
              </Link>
            </div>
          ) : (
            <>
            {!loading && !apiError && counts.size>0 && (
              <fieldset className="mb-6 min-w-0 border-b pb-5">
                <legend className="mb-2 text-sm font-semibold">Colore</legend>
                <PlantColors layout="row" counts={counts} selected={selected}
                  onChange={values=>{setSelected(values);setVisible(60);}}/>
                {selected.length>0 && <button className="mt-3 text-sm underline" onClick={()=>{setSelected([]);setVisible(60);}}>Rimuovi filtro colore</button>}
              </fieldset>
            )}
            <div className="grid grid-cols-2 gap-x-3 sm:gap-x-5 gap-y-8 pb-8 md:grid-cols-3 lg:grid-cols-4">
              {filtered.slice(0,visible).map((product, index) => <CatalogProductCard key={product.node.id} product={product} eager={index < 4} />)}
            </div>
            <div className="flex flex-col items-center gap-3 pb-16">
              <p role="status" className="text-sm text-muted-foreground">{loading ? 'Caricamento della collezione…' :
                apiError ? 'Risultati parziali' : Math.min(visible,filtered.length)+' di '+filtered.length+' prodotti'}</p>
              {apiError && <p role="alert" className="text-sm text-destructive">Caricamento incompleto. Filtro colore temporaneamente non disponibile.</p>}
              {apiError ? <Button variant="outline" onClick={()=>setAttempt(n=>n+1)}>Riprova</Button> :
                visible<filtered.length && <Button variant="outline" onClick={()=>setVisible(n=>n+60)}>Carica altri prodotti</Button>}
            </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CollectionPage;

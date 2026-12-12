import { StoreReviews } from "./StoreReviews";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, HeadphonesIcon, Leaf, Loader2, PackageCheck, ShieldCheck, Sprout, Truck, Flower2 } from "lucide-react";
import foliage from "@/assets/categories/aromatiche.jpg";
import "./brandPromise.css";
// Journal: foto dedicate coerenti coi titoli (set cliente + legacy per vasi/bulbi)
import journalRoseRampicanti from "@/assets/categories/rose-rampicanti.jpg";
import journalAlberiDaFrutto from "@/assets/categories/alberi-da-frutto.jpg";
import journalVasi from "@/assets/megamenu/pots-accessories.jpg";
import journalBulbi from "@/assets/megamenu/bulbs-seasonal.jpg";
// Banner newsletter: riuso della foto "alberi" del set cliente (già ottimizzata)
import newsletterAlberi from "@/assets/categories/alberi.jpg";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { fetchProducts, ShopifyProduct } from "@/lib/shopify";
import { selectHomepageProducts } from "@/lib/storefrontDiscovery";
import { HomeHero } from "./HomeHero";

const promises = [
  { icon: Leaf, label: "Selezionate a mano in vivaio" },
  { icon: PackageCheck, label: "Imballaggio protettivo" },
  { icon: HeadphonesIcon, label: "Supporto dopo l’acquisto" },
  { icon: ShieldCheck, label: "Pagamenti sicuri" },
];

const benefits = [
  { icon: PackageCheck, title: "Imballaggio rinforzato", detail: "Le piante viaggiano in imballaggi studiati per proteggerle durante il trasporto." },
  { icon: Sprout, title: "Garanzia pianta viva", detail: "Se la pianta arriva danneggiata durante la consegna, ti aiutiamo con assistenza dedicata." },
  { icon: Flower2, title: "Varietà corretta", detail: "Se ricevi una varietà diversa da quella ordinata, interveniamo rapidamente con supporto dedicato." },
  { icon: Truck, title: "Spedizione organizzata", detail: "Pianifichiamo le spedizioni per ridurre soste inutili e stress per le piante." },
  { icon: HeadphonesIcon, title: "Supporto botanico", detail: "Dopo l’acquisto puoi contattarci per ricevere indicazioni semplici sulla cura." },
  { icon: Leaf, title: "Dal produttore al cliente", detail: "Selezioniamo le piante direttamente in vivaio, con attenzione alla qualità." },
];

type ProductGroup = {
  label: string;
  title: string;
  subtitle: string;
  items: ShopifyProduct[];
  isLoading: boolean;
};

const sectionHeading = (label: string, title: string, actionLabel = "Scopri tutto") => (
  <div className="mb-7 flex items-end justify-between gap-5 border-b border-border/70 pb-4">
    <div>
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <h2 className="mt-1 font-heading text-[2rem] font-medium leading-tight text-foreground md:text-[2.3rem]">{title}</h2>
    </div>
    <a href="/collections/all" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
      <ArrowRight className="h-4 w-4" />
      {actionLabel}
    </a>
  </div>
);

export const HomepageV3 = () => {
  const [newestProducts, setNewestProducts] = useState<ShopifyProduct[]>([]);
  const [outdoorProducts, setOutdoorProducts] = useState<ShopifyProduct[]>([]);
  const [botanicalProducts, setBotanicalProducts] = useState<ShopifyProduct[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [newsletterParallax, setNewsletterParallax] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const newsletterSectionRef = useRef<HTMLElement | null>(null);

  // L'altezza delle selezioni cambia quando arrivano le immagini del catalogo.
  useEffect(() => {
    if (window.location.hash !== "#recensioni" || loadingProducts) return;
    document.getElementById("recensioni")?.scrollIntoView({ behavior: "instant" });
  }, [loadingProducts]);

  useEffect(() => {
    let cancelled = false;
    const loadProducts = async () => {
      try {
        const products = await fetchProducts(120, undefined, {
          sortKey: "CREATED_AT",
          reverse: true,
        });
        if (cancelled) return;
        const selection = selectHomepageProducts(products);
        setNewestProducts(selection.newest);
        setOutdoorProducts(selection.outdoor);
        setBotanicalProducts(selection.botanical);
      } catch (error) {
        console.error("Errore caricamento selezioni homepage:", error);
        if (!cancelled) {
          setLoadError(true);
          setNewestProducts([]);
          setOutdoorProducts([]);
          setBotanicalProducts([]);
        }
      } finally {
        if (!cancelled) setLoadingProducts(false);
      }
    };
    loadProducts();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReduceMotion(media.matches);
    syncMotion();
    media.addEventListener("change", syncMotion);
    return () => media.removeEventListener("change", syncMotion);
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      setNewsletterParallax(0);
      return;
    }

    let rafId = 0;
    const updateParallax = () => {
      const section = newsletterSectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
      const clamped = Math.max(0, Math.min(1, progress));
      setNewsletterParallax((clamped - 0.5) * 66);
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        updateParallax();
        rafId = 0;
      });
    };

    updateParallax();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reduceMotion]);

  const productGroups: ProductGroup[] = [
    {
      label: "Catalogo",
      title: "Novità",
      subtitle: "Le pubblicazioni più recenti del vivaio, selezionate in ordine stabile.",
      items: newestProducts,
      isLoading: loadingProducts,
    },
    {
      label: "Selezione outdoor",
      title: "Scelte per i tuoi esterni",
      subtitle: "Varieta versatili e decorative per dare forma a spazi verdi eleganti e facili da vivere.",
      items: outdoorProducts,
      isLoading: loadingProducts,
    },
    {
      label: "Selezione botanica",
      title: "Selezione botanica",
      subtitle: "Rose, fruttiferi, conifere e bulbi scelti dalle collezioni canoniche del catalogo.",
      items: botanicalProducts,
      isLoading: loadingProducts,
    },
  ];

  const journalCards = [
    { date: "22.03.26", title: "Come combinare vasi da esterno per terrazzi armoniosi", category: "Ispirazioni", author: "Online Garden", image: journalVasi },
    { date: "19.03.26", title: "Rose e rampicanti: idee per ingressi e pergolati", category: "Giardino", author: "Online Garden", image: journalRoseRampicanti },
    { date: "10.03.26", title: "Bulbi e fioriture stagionali per balconi pieni di colore", category: "Stagionalita", author: "Online Garden", image: journalBulbi },
    { date: "08.03.26", title: "Agrumi e fruttiferi: come dare carattere agli spazi outdoor", category: "Vivaio", author: "Online Garden", image: journalAlberiDaFrutto },
  ];

  return (
    <>
      <HomeHero />

      <section className="bg-background py-12 md:py-16">
        <div className="container mx-auto px-4">
          {productGroups.slice(0, 2).map((group) => (
            <div key={group.title} className="mb-16">
              {sectionHeading(group.label, group.title)}
              <p className="mb-6 max-w-3xl text-sm leading-7 text-muted-foreground">{group.subtitle}</p>
              {group.isLoading ? (
                <div className="flex items-center justify-center py-16">
                  <Loader2 className="h-10 w-10 animate-spin text-primary" />
                </div>
              ) : group.items.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {group.items.map((product) => (
                    <ProductCard key={`${group.title}-${product.node.id}`} product={product} />
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-center py-12 text-sm text-muted-foreground">
                  {loadError ? "Impossibile caricare questa selezione. Riprova dal catalogo." : "Nessun prodotto disponibile in questa selezione."}
                </div>
              )}
            </div>
          ))}

          <div className="mb-16 grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="promise-collage relative h-[300px] md:h-[360px]">
              <img
                src={newsletterAlberi}
                alt="" loading="lazy"
                className="absolute left-0 top-8 h-[200px] w-[45%] rotate-[-9deg] rounded-sm border-[10px] border-white object-cover shadow-soft md:h-[250px]"
              />
              <img
                src={journalRoseRampicanti}
                alt="" loading="lazy"
                className="absolute left-[30%] top-0 h-[220px] w-[45%] rotate-[6deg] rounded-sm border-[10px] border-white object-cover shadow-soft md:h-[280px]"
              />
              <img
                src={foliage}
                alt="" loading="lazy"
                className="absolute left-[22%] top-[52%] h-[160px] w-[40%] rotate-[-2deg] rounded-sm border-[10px] border-white object-cover shadow-soft md:h-[200px]"
              />
            </div>
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-dark">Il nostro impegno</p>
              <h3 className="mt-2 font-heading text-[2.1rem] font-medium leading-tight text-foreground md:text-[2.7rem]">Dalla serra a casa tua, con cura</h3>
              <p className="mt-4 text-base leading-8 text-muted-foreground">
                Selezioniamo ogni pianta con attenzione, la proteggiamo durante il viaggio e ti accompagniamo anche dopo l’acquisto con consigli e assistenza dedicata.
              </p>
              <Button asChild className="mt-6 h-11 rounded-none bg-primary-dark px-6 text-xs uppercase tracking-[0.16em]">
                <a href="#come-lavoriamo">Scopri come lavoriamo</a>
              </Button>
              <ul className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
                {promises.map(({ icon: Icon, label }) => <li key={label} className="promise-point flex items-center gap-2"><Icon aria-hidden size={18} className="shrink-0 text-primary-dark" />{label}</li>)}
              </ul>
            </div>
          </div>

          <section id="come-lavoriamo" tabIndex={-1} aria-labelledby="titolo-benefici" className="mb-16 scroll-mt-24 border-y border-border/65 py-8">
            <h2 id="titolo-benefici" className="font-heading text-3xl font-medium">Perché scegliere Online Garden</h2>
            <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {benefits.map(({ icon: Icon, title, detail }) => (
                <li key={title} className="flex items-start gap-3">
                  <Icon aria-hidden size={20} className="mt-1 shrink-0 text-primary-dark" />
                  <div><h3 className="font-medium">{title}</h3><p className="mt-1 text-sm leading-6 text-muted-foreground">{detail}</p></div>
                </li>
              ))}
            </ul>
          </section>

          {productGroups.slice(2).map((group) => (
            <div key={group.title} className="mb-16 last:mb-0">
              {sectionHeading(group.label, group.title)}
              <p className="mb-6 max-w-3xl text-sm leading-7 text-muted-foreground">{group.subtitle}</p>
              {group.isLoading ? (
                <div className="flex items-center justify-center py-16">
                  <Loader2 className="h-10 w-10 animate-spin text-primary" />
                </div>
              ) : group.items.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {group.items.map((product) => (
                    <ProductCard key={`${group.title}-${product.node.id}`} product={product} />
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-center py-12 text-sm text-muted-foreground">
                  {loadError ? "Impossibile caricare questa selezione. Riprova dal catalogo." : "Nessun prodotto disponibile in questa selezione."}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <StoreReviews />

      <section className="bg-background pb-16 pt-12 md:pb-20">
        <div className="container mx-auto px-4">
          {sectionHeading("Ispirazioni", "Idee e consigli per il tuo verde esterno", "Leggi tutto")}
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {journalCards.map((item) => (
              <article key={item.title} className="group border border-border/60 bg-card/55">
                <div className="relative">
                  <img src={item.image} alt={item.title} loading="lazy" decoding="async" className="h-44 w-full object-cover" />
                  <span className="absolute left-2 top-2 text-[10px] font-medium tracking-[0.12em] text-foreground/70">{item.date}</span>
                </div>
                <div className="space-y-3 p-4">
                  <h4 className="line-clamp-2 font-heading text-[1.04rem] font-medium text-foreground">{item.title}</h4>
                  <div className="border-t border-border/60 pt-2">
                    <p className="text-xs text-muted-foreground">{item.category}</p>
                    <div className="mt-1 flex items-center justify-between">
                      <p className="text-xs text-muted-foreground/90">{item.author}</p>
                      <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1" />
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section ref={newsletterSectionRef} className="bg-background pb-16 md:pb-24">
        <div className="relative isolate min-h-[460px] overflow-hidden md:min-h-[560px]">
          <img
            src={newsletterAlberi}
            alt="Selezione outdoor Online Garden"
            className="absolute inset-0 h-[120%] w-full object-cover will-change-transform"
            style={reduceMotion ? { transform: "translateY(-8%) scale(1.02)" } : { transform: `translateY(calc(-8% + ${newsletterParallax}px)) scale(1.02)` }}
          />
          <div className="absolute inset-0 bg-black/16" />

          <div className="relative z-10 mx-auto flex min-h-[460px] max-w-[1600px] items-center justify-center px-4 md:min-h-[560px] md:px-6">
            <div className="w-full max-w-[520px] bg-primary px-7 py-8 text-primary-foreground md:px-10 md:py-10">
              <h3 className="font-heading text-[2.8rem] font-medium leading-[0.98] md:text-[3.4rem]">Resta vicino alla stagione</h3>
              <p className="mt-6 text-sm leading-6">Le iscrizioni alla newsletter non sono ancora disponibili. Esplora il catalogo o scrivici per informazioni.</p>
              <a href="mailto:info@onlinegarden.it" className="mt-4 inline-flex min-h-11 items-center underline underline-offset-4">Contatta il vivaio</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

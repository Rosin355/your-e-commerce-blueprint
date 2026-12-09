import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Menu, Search, User, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { AccountButton } from "@/components/AccountButton";
import { CartDrawer } from "@/components/CartDrawer";
import logoOnlineGardenAsset from "@/assets/logo-online-garden-v2.png.asset.json";
const logoOnlineGarden = logoOnlineGardenAsset.url;
import { DesktopCategories, MobileCategories } from "./CategoryNavigation";

const BrandMark = ({ compact = false }: { compact?: boolean }) => {
  // compact: sotto `sm` il wordmark si riduce e l'emblema sparisce, così su 320px
  // logo + hamburger + search/account/carrello stanno su una riga senza tagli.
  const wordClass = compact
    ? "text-[0.82rem] tracking-[0.05em] min-[360px]:text-[0.95rem] min-[360px]:tracking-[0.08em] sm:text-[1.1rem] sm:tracking-[0.12em]"
    : "text-[1.6rem] tracking-[0.12em]";
  return (
    <span className={`inline-flex items-center whitespace-nowrap ${compact ? "gap-1.5 max-[359px]:flex-col max-[359px]:gap-0.5 sm:gap-2" : "gap-2"}`}>
      <span className={`${wordClass} font-['Playfair_Display'] font-semibold leading-none text-primary-dark`}>
        ONLINE
      </span>
      <img
        src={logoOnlineGarden}
        alt="Online Garden logo"
        className={`${compact ? "hidden h-10 w-10 sm:block sm:h-11 sm:w-11" : "h-14 w-14"} shrink-0 object-contain`}
        loading="eager"
        onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
      />
      <span className={`${wordClass} font-['Playfair_Display'] font-semibold leading-none text-primary-dark`}>
        GARDEN
      </span>
    </span>
  );
};

export type HomeHeaderOverlayVariant = "hero" | "page";
export const HomeHeaderOverlay = ({ variant = "hero" }: { variant?: HomeHeaderOverlayVariant }) => {
  const navigate = useNavigate();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isDesktopSearchOpen, setIsDesktopSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  /** Handler unico della ricerca (desktop + mobile): naviga ai risultati su /collections/all?q=… */
  const submitSearch = () => {
    const term = searchValue.trim();
    if (!term) return;
    setIsDesktopSearchOpen(false);
    setIsMobileSearchOpen(false);
    setIsMobileNavOpen(false);
    setSearchValue("");
    navigate(`/collections/all?q=${encodeURIComponent(term)}`);
  };

  // Escape chiude la ricerca desktop.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setIsDesktopSearchOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header
      className={[
        // Offset allineato all'announcement: 32px mobile, 36px da sm in su.
        variant === "hero" ? "absolute inset-x-0 top-8 z-40 sm:top-9" : "sticky inset-x-0 top-8 z-40 sm:top-9",
        // Glass crema: semi-trasparente + blur/saturate quando backdrop-filter è supportato,
        // fallback quasi-solido altrimenti. Testo verde scuro sempre leggibile.
        "bg-[hsl(var(--cream))]/95 supports-[backdrop-filter]:bg-[hsl(var(--cream))]/[0.82]",
        "backdrop-blur-xl backdrop-saturate-150",
        "border-b border-white/55 shadow-[0_8px_30px_rgba(24,50,33,0.08)] text-foreground",
      ].join(" ")}
    >
      <div className="mx-auto max-w-[1600px] px-4 md:px-6">
        <div
          className="hidden py-3 xl:block"
        >
          {/* [LOGO] [MENU] [SPACER] [CERCA] [MAIL] [ACCOUNT] [CART] */}
          <div className="flex items-center gap-4 2xl:gap-6">
            <Link
              to="/"
              aria-label="Homepage di Online Garden"
              className="shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark"
            >
              <BrandMark compact />
            </Link>

            <DesktopCategories closeSearch={() => setIsDesktopSearchOpen(false)} />
            <div className="ml-auto flex items-center gap-2">
              {/* Pill Cerca — riusa lo stato/handler esistenti (isDesktopSearchOpen + searchValue) */}
              <button
                type="button"
                onClick={() => setIsDesktopSearchOpen((v) => !v)}
                aria-label="Cerca piante"
                aria-expanded={isDesktopSearchOpen}
                className="inline-flex h-10 min-w-[160px] items-center gap-2 rounded-full border border-primary/30 bg-white pl-3.5 pr-4 text-left text-[14.5px] font-medium text-foreground/70 shadow-soft transition-colors hover:border-primary/55 hover:text-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark min-[1440px]:min-w-[200px]"
              >
                <Search className="h-[18px] w-[18px] shrink-0 text-primary-dark" strokeWidth={2.25} />
                <span className="min-[1440px]:hidden">Cerca</span>
                <span className="hidden min-[1440px]:inline">Cerca piante…</span>
              </button>

              <a
                href="mailto:info@onlinegarden.it"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-white text-primary-dark transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark"
                aria-label="Contattaci via email"
              >
                <Mail className="h-[18px] w-[18px]" strokeWidth={2.25} />
              </a>

              {/* Account + Carrello: stessa riga, stessa dimensione (40px) di email */}
              <div
                className="flex items-center gap-2 [&_button>span]:hidden [&_button_svg]:h-[18px] [&_button_svg]:w-[18px] [&_button]:h-10 [&_button]:w-10 [&_button]:shrink-0 [&_button]:rounded-full [&_button]:border [&_button]:border-border [&_button]:bg-white [&_button]:text-primary-dark [&_button]:transition-colors [&_button]:hover:bg-muted"
              >
                <AccountButton />
                <CartDrawer />
              </div>
            </div>
          </div>

          {/* Desktop search dropdown — submit reale via form (Enter o bottone) */}
          {isDesktopSearchOpen ? (
            <div className="absolute inset-x-0 top-full mt-2 z-50">
              <div className="mx-auto max-w-[1600px] px-6">
                <form
                  role="search"
                  onSubmit={(e) => { e.preventDefault(); submitSearch(); }}
                  className="ml-auto max-w-xl rounded-2xl border border-border bg-white p-3 shadow-lg"
                >
                  <div className="flex items-center gap-2">
                    <Search className="ml-2 h-5 w-5 text-primary-dark" aria-hidden="true" />
                    <Input
                      autoFocus
                      value={searchValue}
                      onChange={(e) => setSearchValue(e.target.value)}
                      placeholder="Cerca piante, vasi, idee regalo…"
                      aria-label="Cerca nel catalogo"
                      className="h-11 border-0 bg-transparent text-base shadow-none focus-visible:ring-0"
                    />
                    <Button type="submit" className="h-11 rounded-full px-5 text-sm font-semibold">
                      Cerca
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-11 w-11 rounded-full"
                      onClick={() => setIsDesktopSearchOpen(false)}
                      aria-label="Chiudi ricerca"
                    >
                      <X className="h-5 w-5" />
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          ) : null}

        </div>

        {/* MOBILE + TABLET (fino a 1279px: sotto xl il layout desktop sarebbe compresso) */}
        <div className="py-2 xl:hidden">
          <div className="grid grid-cols-[auto_1fr_auto] items-center gap-1 sm:gap-3">
            <Sheet open={isMobileNavOpen} onOpenChange={setIsMobileNavOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-11 w-11 rounded-full border border-border bg-white text-primary-dark hover:bg-muted"
                  aria-label="Apri menu"
                >
                  <Menu className="h-5 w-5" strokeWidth={2.25} />
                </Button>
              </SheetTrigger>
              {/* Drawer: header fisso + body scrollabile (flex-1 min-h-0) così tutte le
                  categorie e il contatto email in fondo restano raggiungibili. */}
              <SheetContent side="left" className="og-storefront-dialog flex h-full w-[92%] max-w-sm flex-col overflow-hidden border-border bg-background">
                <SheetHeader className="shrink-0">
                  <SheetTitle className="font-heading text-2xl text-primary-dark">Online Garden</SheetTitle>
                </SheetHeader>
                <div className="mt-4 min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain pb-[max(1.5rem,env(safe-area-inset-bottom))] pr-1">
                  <MobileCategories close={() => setIsMobileNavOpen(false)} />
                  <a
                    href="mailto:info@onlinegarden.it"
                    className="flex min-h-[52px] items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3.5 text-base font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    <Mail className="h-5 w-5 shrink-0 text-primary-dark" strokeWidth={2.25} />
                    <span>Scrivici: info@onlinegarden.it</span>
                  </a>
                </div>
              </SheetContent>
            </Sheet>

            <Link to="/" aria-label="Homepage di Online Garden" className="min-w-0 justify-self-center">
              <BrandMark compact />
            </Link>

            <div className="flex items-center gap-0.5 sm:gap-1.5">
              <Button
                variant="ghost"
                size="icon"
                className="h-11 w-11 rounded-full border border-border bg-white text-primary-dark hover:bg-muted"
                onClick={() => setIsMobileSearchOpen((prev) => !prev)}
                aria-label={isMobileSearchOpen ? "Chiudi ricerca" : "Apri ricerca"}
                aria-expanded={isMobileSearchOpen}
              >
                {isMobileSearchOpen ? <X className="h-5 w-5" strokeWidth={2.25} /> : <Search className="h-5 w-5" strokeWidth={2.25} />}
              </Button>
              <Link
                to="/account"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-white text-primary-dark transition-colors hover:bg-muted"
                aria-label="Area account"
              >
                <User className="h-5 w-5" strokeWidth={2.25} />
              </Link>
              <div className="[&_button>span]:hidden [&_button_svg]:h-5 [&_button_svg]:w-5 [&_button]:h-11 [&_button]:w-11 [&_button]:rounded-full [&_button]:border [&_button]:border-border [&_button]:bg-white [&_button]:text-primary-dark [&_button]:hover:bg-muted">
                <CartDrawer />
              </div>
            </div>
          </div>

          {/* Barra ricerca mobile — pill sempre visibile per over 50 */}
          {!isMobileSearchOpen ? (
            <button
              type="button"
              onClick={() => setIsMobileSearchOpen(true)}
              className="mt-2 flex min-h-11 w-full items-center gap-2.5 rounded-full border-2 border-primary/25 bg-white px-4 py-2 text-left text-sm font-medium text-muted-foreground shadow-soft"
              aria-label="Apri ricerca prodotti"
            >
              <Search className="h-5 w-5 text-primary-dark" strokeWidth={2.25} />
              <span>Cerca piante, vasi, idee regalo…</span>
            </button>
          ) : (
            <form
              role="search"
              onSubmit={(event) => { event.preventDefault(); submitSearch(); }}
              className="mt-2 flex items-center gap-2 rounded-full border-2 border-primary/30 bg-white p-1 shadow-soft"
            >
              <Search className="ml-2 h-5 w-5 text-primary-dark" aria-hidden="true" />
              <Input
                autoFocus
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                placeholder="Cerca piante, vasi, idee regalo"
                aria-label="Cerca nel catalogo"
                className="h-9 border-0 bg-transparent text-base text-foreground placeholder:text-muted-foreground focus-visible:ring-0"
              />
              <Button type="submit" className="h-9 rounded-full px-4 text-sm font-semibold">
                Cerca
              </Button>
            </form>
          )}
        </div>
      </div>
    </header>
  );
};

import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, ArrowRight } from "lucide-react";
import categories from "@/config/navigationCategories.json";
import { collectionHref } from "@/config/categories";

type Group = typeof categories[number];
type Category = Omit<Group, "children" | "imageHandle"> & { imageHandle?: string };

function CategoryCard({ category, compact, close }: { category: Category; compact?: boolean; close: () => void }) {
  const path = `/images/navigation/${category.imageHandle ?? category.handle}`;
  return (
    <Link to={collectionHref(category.handle)} onClick={close}
      className={`group min-w-0 rounded-lg text-foreground hover:text-primary focus-visible:ring-2 focus-visible:ring-primary ${compact ? "flex items-center gap-3 p-2" : "block"}`}>
      <picture className={compact ? "w-20 shrink-0" : "block w-full"}>
        <source srcSet={path + ".webp"} type="image/webp" />
        <img src={path + ".jpg"} width={416} height={260} alt={category.alt} loading="lazy" decoding="async"
          className="aspect-[8/5] w-full rounded-lg bg-muted object-cover" />
      </picture>
      <span className="block">
        <span className={`block font-heading font-semibold text-primary-dark group-hover:underline ${compact ? "text-base" : "mt-2 text-lg"}`}>{category.label}</span>
        <span className="mt-1 block text-sm leading-5 text-muted-foreground">{category.caption}</span>
      </span>
    </Link>
  );
}

export function DesktopCategories({ closeSearch }: { closeSearch: () => void }) {
  const [active, setActive] = useState<Group | null>(null);
  const triggers = useRef(new Map<string, HTMLButtonElement>());
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!active) return;
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !nav.current?.contains(event.target)) setActive(null);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [active]);
  const close = () => setActive(null);
  const open = (group: Group) => { closeSearch(); setActive(group); };
  return (
    <nav ref={nav} aria-label="Categorie principali" className="flex items-center self-stretch"
      onMouseLeave={close} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}
      onKeyDown={event => {
        if (event.key === "Escape" && active) {
          triggers.current.get(active.handle)?.focus();
          close();
        }
      }}>
      {categories.map(group => {
        const expanded = active === group;
        // I gruppi piccoli affiancano le collezioni autonome per mantenere carte della stessa scala.
        const cards = group.handle === "piante-da-interno-piante-grasse-e-succulente" ? [group]
          : group.children.length >= 4 ? group.children : group.children.length
          ? [group, ...group.children, ...categories.filter(other => !other.children.length)]
          : [group, ...categories.filter(other => other !== group)];
        return (
          <div key={group.handle} className="flex items-stretch">
            <button type="button" ref={el => { if (el) triggers.current.set(group.handle, el); }}
              aria-expanded={expanded} aria-controls={expanded ? "storefront-category-panel" : undefined}
              onPointerEnter={event => { if (event.pointerType === "mouse") open(group); }}
              onClick={() => open(group)}
              onKeyDown={event => { if (event.key === "ArrowDown") { event.preventDefault(); open(group);
                requestAnimationFrame(() => document.querySelector<HTMLElement>("#storefront-category-panel a")?.focus());
              } }}
              className="min-h-11 rounded-md px-2 text-left text-sm font-semibold leading-tight hover:text-primary focus-visible:ring-2 focus-visible:ring-primary aria-expanded:text-primary">{group.label}</button>
            {expanded && (
              <div id="storefront-category-panel" aria-label={group.label} role="region" className="absolute inset-x-0 top-full -mt-px px-6 before:absolute before:inset-x-0 before:bottom-full before:h-3.5">
                <div className="mx-auto max-h-[calc(100dvh-8rem)] max-w-[1500px] overflow-y-auto overscroll-contain rounded-b-2xl border bg-background p-6 shadow-lg">
                  <Link to={collectionHref(group.handle)} onClick={close} className="mb-4 inline-flex items-center gap-2 font-heading text-2xl font-semibold text-primary-dark hover:underline">
                    {group.label}<ArrowRight size={20} aria-hidden="true" />
                  </Link>
                  <div className={`grid gap-4 ${cards.length === 1 ? "grid-cols-1 max-w-xs" : cards.length === 4 ? "grid-cols-4" : "grid-cols-6"}`}>
                    {group.children.length === 2 && <>
                      <p className="col-span-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Piante da frutto</p>
                      <p className="col-span-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Altre collezioni</p>
                    </>}
                    {cards.map(category => <CategoryCard key={category.handle} category={category} close={close} />)}
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}

export function MobileCategories({ close }: { close: () => void }) {
  const [active, setActive] = useState("");
  return categories.map(group => {
    const expanded = active === group.handle;
    return (
      <div key={group.handle} className="rounded-2xl border bg-card p-2">
        <button type="button" aria-expanded={expanded} aria-controls={expanded ? "mobile-category-links" : undefined}
          onClick={() => setActive(expanded ? "" : group.handle)}
          className="flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-left font-semibold focus-visible:ring-2 focus-visible:ring-primary">
          {group.label}<ChevronDown size={18} className={expanded ? "rotate-180" : ""} aria-hidden="true" />
        </button>
        {expanded && <div id="mobile-category-links" className="grid gap-1">
          {[group, ...group.children].map(category => <CategoryCard key={category.handle} category={category} compact close={close} />)}
        </div>}
      </div>
    );
  });
}

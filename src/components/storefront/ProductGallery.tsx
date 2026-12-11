import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ImageIcon } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { ShopifyProduct } from "@/lib/shopify";

export function ProductGallery({ images, title, zoom, setZoom }: { images: ShopifyProduct["node"]["images"]["edges"]; title: string; zoom: boolean; setZoom: (open: boolean) => void }) {
  const [selected, setSelected] = useState(0);
  const trigger = useRef<HTMLButtonElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const image = images[selected]?.node;

  useEffect(() => {
    const row = strip.current;
    const thumb = row?.children[selected];
    if (!row || !thumb) return;
    const bounds = row.getBoundingClientRect();
    const item = thumb.getBoundingClientRect();
    if (item.left < bounds.left) row.scrollLeft += item.left - bounds.left;
    if (item.right > bounds.right) row.scrollLeft += item.right - bounds.right;
  }, [selected]);

  return (
    <div className="min-w-0">
      <button ref={trigger} type="button" disabled={!image} aria-label="Ingrandisci immagine" onClick={() => setZoom(true)}
        className="grid aspect-[345/361] w-full place-items-center overflow-hidden rounded-2xl bg-muted">
        {image ? <img src={image.url} alt={image.altText || title} className="h-full w-full object-cover" /> : <ImageIcon aria-label="Immagine non disponibile" className="text-muted-foreground" />}
      </button>
      {images.length > 1 && (
        <div className="mt-4 flex items-center gap-2">
          <button type="button" aria-label="Immagine precedente" onClick={() => setSelected(i => (i - 1 + images.length) % images.length)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border"><ChevronLeft size={17} /></button>
          <div ref={strip} className="flex min-w-0 flex-1 gap-2 overflow-x-auto py-1">
            {images.map(({ node }, i) => (
              <button key={i} type="button" aria-label={`Immagine ${i + 1}`} aria-pressed={selected === i} onClick={() => setSelected(i)}
                className="aspect-square w-[calc((100%-1.5rem)/4)] shrink-0 overflow-hidden rounded-lg border-2 border-transparent aria-pressed:border-primary focus-visible:border-foreground">
                <img src={node.url} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
          <button type="button" aria-label="Immagine successiva" onClick={() => setSelected(i => (i + 1) % images.length)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border"><ChevronRight size={17} /></button>
        </div>
      )}
      <Dialog open={zoom} onOpenChange={setZoom}>
        <DialogContent aria-describedby={undefined} onCloseAutoFocus={event => { event.preventDefault(); trigger.current?.focus(); }} className="og-storefront-dialog max-w-5xl p-6">
          <DialogTitle className="sr-only">Immagine di {title}</DialogTitle>
          {image && <img src={image.url} alt={image.altText || title} className="max-h-[80dvh] w-full object-contain" />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

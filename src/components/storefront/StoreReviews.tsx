import { Pencil, Star } from "lucide-react";
import { featuredReviews, formatRating, reviewLinks, reviewSources } from "@/config/storeReviews";

function Stars({ rating }: { rating: number }) {
  return (
    <span aria-hidden="true" className="relative inline-block whitespace-nowrap leading-none text-stone-300">
      ★★★★★
      <span className="absolute inset-y-0 left-0 overflow-hidden text-amber-500" style={{ width: `${rating * 20}%` }}>★★★★★</span>
    </span>
  );
}

export function ProductStoreRatings() {
  const count = reviewSources.reduce((sum, source) => sum + source.count, 0);
  return (
    <div className="my-3 text-sm">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {reviewSources.map(source => (
          <span key={source.name} className="inline-flex items-center gap-1">
            {source.name === "Google" ? <Stars rating={source.rating} /> : <Star aria-hidden className="h-4 w-4 fill-current text-emerald-600" />}
            <strong>{formatRating(source.rating)}/5</strong> su {source.name}
          </span>
        ))}
      </div>
      <a href="/#recensioni" className="mt-2 inline-block underline underline-offset-4">Leggi le recensioni del negozio ({count})</a>
    </div>
  );
}

export function StoreReviews() {
  return (
    <section id="recensioni" aria-labelledby="titolo-recensioni" className="scroll-mt-24 bg-primary/[0.055] px-4 py-12 md:py-16">
      <div className="mx-auto max-w-6xl">
        <header className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-dark">La fiducia dei nostri clienti</p>
          <h2 id="titolo-recensioni" className="mt-2 font-serif text-4xl font-semibold text-primary-dark md:text-5xl">Dicono di noi</h2>
          <p className="mt-2 text-sm">Le esperienze di chi ha acquistato su Online Garden, su Google e Trustpilot.</p>
        </header>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.6fr]">
          {reviewSources.map(source => (
            <article key={source.name} className="rounded-2xl border border-border/50 bg-card px-4 py-6 text-center shadow-soft">
              <h3 className="flex items-center justify-center gap-2 text-xl font-semibold">
                {source.name === "Google" ? <img src="/images/google-mark.svg" width="26" height="26" alt="" /> : <Star aria-hidden className="fill-current text-emerald-600" />}
                <a href={source.name === "Google" ? source.sourceUrl : reviewLinks.read} target="_blank" rel="noreferrer" className="hover:underline">{source.name}</a>
              </h3>
              <p className="mt-4 text-4xl font-semibold">{formatRating(source.rating)}/5</p>
              <div className="my-2 text-xl"><Stars rating={source.rating} /></div>
              <p className="text-sm">{source.count.toLocaleString("it-IT")} recensioni</p>
            </article>
          ))}
          <div className="grid gap-4 sm:col-span-2 lg:col-span-1 lg:border-l lg:border-border lg:pl-6">
            {featuredReviews.map(review => (
              <figure key={review.url} className="flex gap-3">
                <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary/10 font-medium text-primary-dark">{review.author[0]}</span>
                <div>
                  <figcaption className="flex flex-wrap items-center gap-2 text-xs"><Stars rating={review.rating} /><span className="sr-only">{review.rating} su 5</span><a href={review.url} target="_blank" rel="noreferrer" className="text-muted-foreground hover:underline">{review.author} · Trustpilot</a></figcaption>
                  <blockquote className="mt-1 text-sm leading-relaxed">{review.text}</blockquote>
                </div>
              </figure>
            ))}
          </div>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3 text-sm font-medium">
          <a href={reviewLinks.read} target="_blank" rel="noreferrer" aria-label="Leggi tutte le recensioni su Trustpilot" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary-dark px-5 text-primary-foreground"><Star aria-hidden size={16} />Leggi tutte le recensioni</a>
          <a href={reviewLinks.write} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-primary-dark px-5 text-primary-dark"><Pencil aria-hidden size={16} />Scrivi una recensione</a>
        </div>
      </div>
    </section>
  );
}

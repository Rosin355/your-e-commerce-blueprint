import { LockKeyhole } from "lucide-react";
import { usePaymentLogos } from "@/lib/storefrontPayments";

export function ProductPayments() {
  const logos = usePaymentLogos();
  return (
    <section className="mt-4 rounded-xl border border-border bg-card/60 p-4">
      <div className="flex items-start gap-3">
        <LockKeyhole aria-hidden className="mt-0.5 shrink-0 text-primary-dark" />
        <div>
          <h2 className="text-sm font-semibold">Pagamenti sicuri e protetti</h2>
          <p className="text-sm leading-6 text-muted-foreground">Acquista in totale sicurezza con i metodi disponibili nel checkout Shopify.</p>
        </div>
      </div>
      {logos.length > 0 && (
        <ul aria-label="Metodi di pagamento" className="mt-3 flex flex-wrap gap-2">
          {logos.map(({ file, label }) => (
            <li key={file}><img src={`/images/payments/${file}.svg`} alt={label} width="52" height="33" /></li>
          ))}
        </ul>
      )}
    </section>
  );
}

const steps = ['Scheda botanica', 'Dati prodotto e calendario', 'Salvataggio catalogo interno', 'Creazione DRAFT Shopify'];

export default function NewProductSteps({ current, complete = false }: { current: number; complete?: boolean }) {
  return (
    <ol aria-label="Percorso nuovo prodotto" className="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
      {steps.map((label, index) => (
        <li key={label} aria-current={index === current && !complete ? 'step' : undefined}
          className={'flex min-w-0 items-center gap-2 rounded-md border p-2 ' +
            (index === current && !complete ? 'border-primary bg-muted font-semibold' : 'text-muted-foreground')}>
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            {index < current || complete ? <><span aria-hidden>✓</span><span className="sr-only">Completato</span></> : index+1}
          </span>
          {label}
        </li>
      ))}
    </ol>
  );
}

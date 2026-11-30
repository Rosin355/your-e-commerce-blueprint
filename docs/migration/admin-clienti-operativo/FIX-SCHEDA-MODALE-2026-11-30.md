# Fix UX «Apri» scheda cliente — 2026-11-30

Causa: la scheda era renderizzata sotto tabella (50 righe) e paginazione, fuori viewport dopo il click.
Fix solo frontend (`src/adminv2/pages/CustomerArchivePage.tsx`): Dialog accessibile shadcn/Radix «Scheda Woo <id>», caricamento e errori visibili nel modal, «Chiudi» ed Esc, pulsante Apri `type=button`, AbortController + guard su id (risposte fuori ordine scartate), reset su cambio filtri/pagina e smontaggio per cambio utente. Nessun PII in URL/log.

Prove:
- Sintetiche (Playwright, sessione e backend simulati, dati fittizi): modal visibile e in viewport, Esc/Chiudi, caricamento, scheda lenta precedente non sovrascrive quella corrente, tabella/paginazione invariate.
- Reali (sola lettura DB): 5450 clienti, grant 2, Marco 1/1; audit `detail` già presenti ⇒ backend detail funzionante. Nessuna scrittura DB, nessuna modifica backend/ACL/Shopify/Cloudflare/newsletter.

Rollback: ripubblicare la revisione precedente `b3a7435`.
Stato: PENDING_CLIENT_ACCEPTANCE, SAL 57,75%.

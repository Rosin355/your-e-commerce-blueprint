# Hotfix della preview · 11 dicembre 2026

**HOTFIX_PREVIEW_READY · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

| Revisione | SHA |
|---|---|
| Baseline della preview e riferimento di rollback | `625e74343c14cceeafee0991f524c09e0e124ca1` |
| Hotfix sorgente | `f20be3c6efcb11e9ca8010cbb0e1ae4fbc47cce7` |
| Hotfix applicato sulla baseline | `09d322c20fa7fbbd8d3c8ae2e23a61c456cd1549` |
| Produzione letta nelle impostazioni Lovable | `97bce09d14cce62571382f1945df9558bbfdf0fd`, pubblicata l’11 dicembre alle 12:00:35 CET |

Il branch collegato a Lovable è `codex/navbar-categorie-footer`. Il cherry-pick modifica tre righe nei soli file `src/config/storeReviews.ts` e `src/components/storefront/Pdp.tsx`. I due file risultanti sono identici a quelli del commit sorgente.

## Verifiche

- Build Vite e typecheck TypeScript superati sul commit integrato.
- Homepage ospitata verificata nel browser autenticato. La selezione in evidenza contiene «Servizio eccellente!» di roberta, 5/5, e zero voci di Ade. [Permalink verificato](https://it.trustpilot.com/reviews/6ab536cb83994cc7cc0733ae).
- PDP Rosa Maizner Fastnacht nella preview ospitata. A 390, 768, 1280 e 1440 px la larghezza del documento coincide con il viewport, il frame misura 345:361 e i sei loghi dei pagamenti si trovano sotto «Acquista ora». Zoom aperto e richiuso.
- Chromium locale sul commit integrato. Alle stesse quattro larghezze, la variante di prova di 110 caratteri consecutivi produce zero scorrimento laterale. Verificate anche le miniature sotto il frame, il cambio immagine e lo zoom con una galleria multifoto.
- Nessun Publish, ordine o scrittura Shopify durante il collaudo. [Apri la preview](https://id-preview--95cad199-55fd-4870-9d5c-a2653edf88f5.lovable.app/).

## Rollback della preview

Sul branch collegato eseguire `git revert 09d322c20fa7fbbd8d3c8ae2e23a61c456cd1549`, verificare i due file rispetto a `625e743` e inviare il revert in fast-forward. La procedura conserva la cronologia e il verbale del collaudo. Rollback documentato, non eseguito.

## 12 dicembre 2026 · Estensione trust e pagine di vendita

Baseline 4c57f17. Build e typecheck superati. Chromium su 390, 768, 1280 e 1440 px ha verificato collage, CTA da tastiera, sei benefit, recensione di roberta, galleria e zoom, loghi sotto Acquista ora, variante lunga, assenza di overflow, aggiunta al carrello, navigazione footer, apertura diretta delle quattro pagine e avvio del checkout simulato. Il trasporto Shopify è simulato in queste prove. [Testi integrali, esito legale, piano di pubblicazione e rollback](../../legal/REVISIONE-2026-12-12.md).

## Finalizzazione pagine legali · 12 dicembre 2026

Cinque destinazioni legali interne nel footer, con Privacy Shopify del 9 dicembre e Cookie Policy informativa. Build, typecheck e quattro viewport verificati. Rollback alla baseline 41742f8 mediante revert. **LEGAL_FRONTEND_READY · COOKIE_COMPLIANCE_PENDING · PENDING_CLIENT_ACCEPTANCE · SAL 57,75%.**

# FAQ Admin V4 → Shopify · 17 dicembre 2026

**FAQ_FIRST_FILL_LIVE · FAQ_SHOPIFY_SYNC_READY**

**PENDING_CLIENT_ACCEPTANCE · SAL 57,75%**

## FAQ_ROOT_CAUSE

Gaura Lindheimeri Siskiyou · OG_111433 · [Admin](https://onlinegarden.it/admin/products/472eb9de-14dc-4163-99f2-068c98397159) · Shopify Product 15836777742676 · [PDP](https://onlinegarden.it/products/gaura-lindheimeri-siskiyou).

La bozza privata di Marco in stato `ready` alla revisione 7 contiene tre coppie. La rilettura del 17 dicembre alle 12:00:57 UTC conferma la stessa revisione e lo stesso documento. Nessuna riga `faq` in `product_current_values`. Shopify Admin e Storefront espongono il metafield assente. La PDP omette correttamente la sezione vuota.

Il campo era già nel registro, nelle autorizzazioni nominative e nel mapping. La capability restituiva `current_value_missing` perché la prima compilazione era esclusa sia nel calcolo di `canUpdate` sia nella validazione del comando, con un ulteriore diniego nella RPC. La stessa capability impediva alla revisione di entrare nella selezione unificata. Il convertitore ha conservato 3/3 coppie e il testo originale nell’ordine previsto.

## Rilascio e verifiche

- Baseline [9f3ca62](https://github.com/Rosin355/your-e-commerce-blueprint/commit/9f3ca6211e62f1f4195d82caa5cb6f0c27610024). Migrazione Lovable [0035](https://github.com/Rosin355/your-e-commerce-blueprint/blob/e8cf4f88d2ee117e7af5300499941b552a97320e/drizzle/migrations/0035_og_p0_faq.sql) registrata in `e8cf4f8` tra le 11:46:04 e le 11:46:35 UTC. Sola prima compilazione FAQ per i due profili nominativi con ruolo Editor, grant attivo sul campo, prodotto attivo semplice o padre, definizione verificata e versione zero. Restano lock, controlli concorrenza, storico e audit esistenti.
- MD5 del corpo di `admin_update_product_field` da `45acd2b6a1dbe4f410959b0cf5a672cb` a `8ad717d74ae5b9ba44c8348cf3fe4fb9`. Impronta ACL invariata `443894ca68a4724a48571c1101c329c3`. Nessun nuovo ruolo o grant.
- [Candidato e test](https://github.com/Rosin355/your-e-commerce-blueprint/commit/2886d031c3193c56d74a8839067d2b2fac066e7c). [Rilascio 2461c20](https://github.com/Rosin355/your-e-commerce-blueprint/commit/2461c2079982941aa49a8c9d89d2452e8a0cb3ca) con sei moduli backend e due file Admin. Distribuzione nominativa di `product-admin-api` confermata da Lovable tra le 11:52:28 e le 11:52:44 UTC. Nessun identificativo versione Edge esposto. Consumo agente pari a 1,4 crediti per la migrazione e 0,4 per l’API, totale 1,8.
- Publish confermato in cronologia e tramite header HTTP alle 11:58:19 UTC. Deployment `59a23baa-3164-54a4-bb8c-2b99869ea303` su homepage, Admin e dominio nativo. Risorse `index-DCSfXjzL.js` e `admin-operational-core-CW4_8QSF.js`. L’iniziale propagazione del vecchio bundle è terminata.
- Produzione, sessione autorizzata del titolare. «Modifica FAQ» attivo e «Aggiungi FAQ» accessibile. Riepilogo con identità Shopify verificata, zero campi preselezionati, tre coppie dalla revisione 7 e destinazione `custom.faq_prodotto`. La sola selezione non abilita la conferma in presenza dell’avviso. Chiusura senza invio. Profilo Marco verificato sui grant reali e sul calcolo delle capability con le definizioni attive, senza impersonificazione.
- Deno check, typecheck e build superati. 19 test Node verdi su FAQ, prime compilazioni e colori, incluse scrittura Shopify simulata, confronto JSON, conflitto e ripetizione idempotente. Due test Playwright Admin con servizi simulati a 390 e 1280 px. PostgreSQL isolato con funzioni rilette e identità fittizie, prima creazione dei due profili, diniego a terzi e senza grant, variante, formato errato, modifica, versione obsoleta, replay, stato approvato, ricevuta e storico verificati.
- Nessuna scrittura reale su Shopify, rigenerazione Gemini o modifica a prodotti, bozze, credenziali, quote, ruoli, colori, checkout o motore C.2.

## FAQ_STOREFRONT_VERIFIED · ambito

Sulla [PDP Hibiscus Woodbridge](https://onlinegarden.it/products/hibiscus-syriacus-woodbridge-ibisco-rosa-carminio-vaso-24cm) pubblica il browser ha aperto e confrontato tutte e quattro le risposte già presenti. Sulla build isolata della Gaura con metafield simulato in memoria sono visibili 3/3 coppie a 390 e 1280 px. Il valore Shopify della Gaura resta assente. Verifica post-invio sul prodotto reale ancora aperta.

Il validatore della Gaura chiede un controllo delle fonti, in particolare della risposta sulla sicurezza per persone e animali. La revisione pronta non dimostra l’approvazione specifica di quell’avviso. Marco deve controllare ed eventualmente correggere il testo prima di confermare l’invio. Verificare poi ricevuta, rilettura JSON e corrispondenza delle risposte sulla PDP. [Procedura](../../editor-step1/GUIDA-MARCO.md).

## Altre prime compilazioni

Calcolo a riga assente sul prodotto padre, con le definizioni attive e i grant di ciascun profilo. Titolare con 25 campi, Marco con 26 campi editoriali su 30 chiavi complessive. Entrambi hanno `edit` e `sync` per FAQ, versione iniziale zero. Due eccezioni residue.

| Campo | Esito | Righe interne assenti su prodotti attivi semplici o padri |
| --- | --- | --- |
| `nome_botanico` | `current_value_missing` per entrambi, fuori dalle chiavi di prima compilazione | 1.522 |
| `nome_comune` | `manual_only` con prima compilazione riservata all’Admin, bloccata per Marco | 1.502 |

Entrambe le righe mancano sulla Gaura. Questi conteggi riguardano il catalogo interno e non indicano quanti valori manchino su Shopify. Nessuna modifica alle due policy.

## Ripristino selettivo

In caso di regressione ripristinare i soli otto file del delta applicativo da `e8cf4f8`, verificando eventuali modifiche successive. Ridistribuire solo `product-admin-api` e ripubblicare il frontend precedente. Se serve anche il ripristino SQL, usare la [migrazione inversa](faq-rollback-0035.sql) tramite Lovable solo con MD5 e ACL coincidenti. La simulazione in sola lettura della sostituzione inversa restituisce il MD5 originale. Controllare il ritorno alla firma precedente e la conservazione dei valori già salvati. Nessun reset del progetto o cancellazione di FAQ, revisioni o ricevute.

# Dettagli del frutto · 24 dicembre 2026

**Verifica in sola lettura** sul candidato pubblicato `d4e311e`. Nessun cambio al negozio, alle bozze o al codice.

## Per il vivaio

Il campo dell’Editor si chiama **Frutto (se presente)**. Sul Ciliegio Giorgia e sul Fior di Pesco Jet Trail si trova nella **Descrizione estesa** dopo aver premuto **Leggi tutto**. Il testo coincide con quello della revisione, a parità di spazi e a capo. Le specifiche tecniche non lo riportano. Per queste due schede non occorre riscrivere né sincronizzare il testo.

| Prodotto | Verifica |
| --- | --- |
| [Ciliegio Giorgia](https://onlinegarden.it/products/prunus-avium-giorgia-ciliegio) | Revisione 2, 832 caratteri. Tutti i paragrafi presenti su Shopify e nella pagina espansa. Raccolta di maggio e giugno in un campo separato. |
| [Fior di Pesco Jet Trail](https://onlinegarden.it/products/chaenomeles-superba-jet-trail-fior-di-pesco-cydonia) | Revisione 3, 104 caratteri. Testo presente su Shopify e nella pagina espansa. |
| [Fico Brogiotto Nero](https://onlinegarden.it/products/fico-brogiotto-nero-certificato-frutcert) | Revisione 1 incompleta. Il campo è vuoto. La descrizione pubblica menziona i frutti senza un capitolo dedicato. |
| [Pero Martinsecco](https://onlinegarden.it/products/pyrus-communis-martinsecco-pero) | Descrizione generica. Nessun capitolo dedicato trovato su Shopify né una scheda con il campo compilato tra quelle controllate. |

Fra le 30 bozze riconducibili a Marco nel controllo, un altro campo frutto compilato riguarda Abelia Kaleidoscope. La descrizione locale è in attesa di pubblicazione e il testo non è nella descrizione Shopify. Il caso è distinto da quello dei due capitoli nascosti e richiede una verifica del collegamento delle varianti già segnalato il 23 dicembre.

## Per design e sviluppo

In `src/adminv2/lib/marcoCatalog.ts` il capitolo entra in `descriptionHtml` attraverso la descrizione. Non fa parte dell’elenco per `attributi_prodotto`. L’eventuale riga esplicita di raccolta alimenta il calendario. In `src/components/storefront/plantLayout.ts` la funzione `part` distingue foglia, fiore, fioritura e cura. I capitoli rimanenti dopo il primo paragrafo confluiscono in `more`, racchiuso in un elemento richiudibile da `PlantDetails.tsx`.

Per le schede nuove ed esistenti si propone di mostrare **Dettagli del frutto** con titolo e avvio del testo visibili sotto i dettagli del fiore. Consentire di espandere i testi lunghi mantenendo paragrafi e formattazione. Evitare la duplicazione nella descrizione. Conservare nel testo originale i blocchi non riconosciuti. Nessun segnaposto per campi assenti e nessuna modifica al calendario. Verificare anche la resa su mobile e il caso di titoli interni ripetuti.

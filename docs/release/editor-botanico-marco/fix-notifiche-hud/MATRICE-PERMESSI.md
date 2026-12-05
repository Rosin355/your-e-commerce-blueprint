# Matrice titolare / Marco — 5 dicembre 2026

| Campo | Titolare Admin+Editor | Marco Editor | Prima scrittura |
| --- | --- | --- | --- |
| attributi_prodotto · Specifiche rapide | grant edit | invariato | versione 0, JSON validato |
| origini_e_habitat | grant edit | invariato | versione 0 |
| conosci_meglio_la_tua_pianta | grant edit | invariato | versione 0 |
| come_prendersene_cura | grant edit | invariato | versione 0 |
| care_info · Informazioni di cura | grant edit | invariato | versione 0 |
| curiosita | grant edit, manuale | invariato, manuale | versione 0, mapping verificato |

Le sei chiavi sono rilette nel DB dopo 0033. Il predicato RPC aggiunge solo il titolare nominativo con Admin, grant attivo/edit e chiave autorizzata: non abilita altri Admin o operatori e non dipende da metadata modificabili. Il ramo Marco resta originale. Ruoli/global capability/policy AI invariati.

Calcolo capability server verificato offline: `canUpdate=true`, valore assente ammesso, senza grant `false`; 7 test. RPC reale eseguita solo nel banco PostgreSQL effimero: sei creazioni titolare, sei Marco, altri negati, versioni obsolete respinte, JSON errato respinto, rollback mantiene valori/storico.

La sessione personale disponibile al preflight non è più acquisibile al test; endpoint live `get_product` e browser personale dei sei campi **NON ESEGUITI**. Nessun salvataggio o sincronizzazione della Yucca. I permessi di sincronizzazione non sostituiscono revisione, conferma e verifica Shopify; nessuna pubblicazione autorizzata.
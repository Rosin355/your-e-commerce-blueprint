# Quote AI del catalogo

## Policy nominativa V1 candidata

La prenotazione distingue il pilota dalla policy ordinaria. In V1 l’uso nominativo mantiene la protezione dai duplicati e dalla concorrenza. I totali economici usano soltanto token e tariffe disponibili, conservando il registro originale. [Procedura, matrice e rollback](../admin-marco-ordinario/RILASCIO.md)


## Cosa cambia

La release precedente usa una sola riga di budget e un solo ledger. Il candidato mantiene entrambi, la firma e le ACL della RPC, l’autenticazione, i grant e la prenotazione prima del provider. La migrazione Drizzle 0028 aggiunge alla riga di budget due limiti botanici e tre attributi per il collaudo; una colonna booleana nel ledger identifica le nuove prenotazioni botaniche. La configurazione iniziale dei limiti botanici è 0/0. I limiti dei suggerimenti restano ai valori preesistenti (baseline di produzione documentata 0/0). Le vecchie prenotazioni continuano a pesare sul contatore storico dei suggerimenti e sui limiti complessivi.

| Percorso | Contatori chiamate UTC | Condizioni |
|---|---|---|
| Scheda completa o riscrittura di una sezione con `marco_generate` | `botanical_day_calls`, `botanical_month_calls` | Il server sceglie l’operazione botanica dopo i controlli di ruolo, campo, sessione e bozza. |
| `suggest_confirmed_field`, `generate_ai_suggestion` | `day_calls`, `month_calls` | Ogni chiamata al provider usa il contatore ordinario anche con il flag Editor spento. Un valore nel payload non seleziona il contatore. |

I contatori includono tutte le prenotazioni, anche quando il provider fallisce. La stessa riga bloccata con `FOR UPDATE` serializza verifica, inserimento e chiusura del collaudo. La chiave primaria del ledger è globale. Restano comuni i limiti di token giornalieri e mensili, la frequenza per operatore, il limite per prodotto e quello delle riscritture per sessione. Questo preserva il tetto complessivo preesistente. L’output resta al massimo 2.000 token. Il pannello Admin esistente mantiene il contratto dei sette limiti e identifica i due contatori modificabili delle chiamate come suggerimenti Admin. I consumi visualizzati sono aggregati.

## Armare una sola prenotazione dopo autorizzazione

L’ordine del titolare identifica revisione del candidato, operatore Auth già autorizzato, UUID della bozza privata salvata, finestra UTC, modello corrente, una sola generazione, rischio economico approvato e rollback. Il numero di chiamate non garantisce il massimo addebitabile: verificare condizioni della credenziale e della fatturazione, comprese eventuali spese su errori. Se il titolare richiede un massimo garantito e questo non è documentato, non armare.

Dopo il rilascio confermare progetto, schema 0028, baseline, disponibilità residua dei limiti comuni e assenza di prenotazioni botaniche nel mese. Con l’accesso operativo già autorizzato, in una singola istruzione parametrizzata assegnare attore, bozza e scadenza. Esempio per psql con variabili private `actor`, `draft`, `deadline`; nessuna credenziale nel repository.

```sql
update public.marco_editor_budget b
set botanical_day_calls=1, botanical_month_calls=1,
    botanical_trial_actor=:'actor'::uuid, botanical_trial_draft=:'draft'::uuid,
    botanical_trial_until=:'deadline'::timestamptz
where b.id and b.day_calls=0 and b.month_calls=0
  and b.botanical_day_calls=0 and b.botanical_month_calls=0
  and b.botanical_trial_actor is null and b.output_tokens=2000
  and isfinite(:'deadline'::timestamptz) and :'deadline'::timestamptz > clock_timestamp()
  and exists (select 1 from public.marco_editor_drafts
              where id=:'draft'::uuid and product_id is null and created_by=:'actor'::uuid)
  and not exists (select 1 from public.marco_editor_usage
                  where botanical and reserved_at >= date_trunc('month',now(),'UTC'))
returning day_calls, month_calls, botanical_day_calls, botanical_month_calls, botanical_trial_until;
```

Procedere solo se torna una riga 0/0 e 1/1 con la scadenza attesa. Il titolare usa la scheda completa sulla propria bozza. Una riscrittura, un’altra identità o bozza, una scadenza trascorsa e un duplicato non consumano lo slot. La prima **prenotazione** valida riporta i due limiti botanici a zero nella stessa transazione e invalida la scadenza. Una risposta persa consuma comunque il tentativo. Alla fine controllare la sola ricevuta della finestra filtrando per `botanical`, attore, target e orario. Non riarmare su errore o timeout.

Per annullare prima del clic o pulire i vincoli a fine prova, chiudere entrambi i limiti botanici e azzerare i tre attributi in un’unica istruzione condizionata alla stessa autorizzazione:

```sql
update public.marco_editor_budget set botanical_day_calls=0, botanical_month_calls=0,
  botanical_trial_actor=null, botanical_trial_draft=null, botanical_trial_until=null
where id and botanical_trial_actor=:'actor'::uuid and botanical_trial_draft=:'draft'::uuid
  and botanical_trial_until in (:'deadline'::timestamptz, '-infinity'::timestamptz)
returning day_calls, month_calls, botanical_day_calls, botanical_month_calls;
```

Controllare 0/0 in entrambi i gruppi e ripristinare B secondo l’ordine. La chiusura non cancella le ricevute e non interrompe una richiesta già inoltrata.

## Uso ordinario successivo e rollback

Per Marco, con distinta decisione operativa, il gestore configura solo `botanical_day_calls` e `botanical_month_calls` a valori autorizzati (0–1.000 e 0–10.000); i tre vincoli di prova devono essere nulli. La capienza spetta agli operatori che già possiedono il grant. Il conteggio considera anche i tentativi precedenti del periodo: i limiti sono massimi del periodo, non ricariche. Nessun aggiornamento dei due contatori dei suggerimenti o delle credenziali.

Il rollback operativo chiude prima le chiamate, ripristina la RPC di 0026 e lascia le nuove colonne inattive per conservare la storia. Il riepilogo mantiene esplicitamente le sette chiavi precedenti. Ripristinare insieme Edge e frontend come da guida. Il ledger Drizzle deve conservare l’applicazione effettiva di 0028: per un rilascio successivo usare una revisione registrata che riattivi la routine; non rieseguire alla cieca le aggiunte di colonne. [Rollback SQL non distruttivo](ROLLBACK-QUOTA-BOTANICA.sql)

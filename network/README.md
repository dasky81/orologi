# Orologi Network — versione pilota

Tre esperienze statiche in un solo progetto Vercel, senza dipendenze runtime e senza chiamate API a consumo. L'app precedente nel root del repository rimane intatta.

- `/index.html`: magazine Orologi.news con quattro guide originali, categorie e collegamenti agli strumenti.
- `/shop/index.html`: marketplace ancora privo di feed verificati; comparatore di annunci inseriti dall'utente (costo totale + spedizione, confronto per modello/referenza/condizione), catalogo locale ricercabile con filtri, preferiti persistenti, dettaglio e link alla fonte. Ricerca con suggerimenti per marca/modello, directory di famiglie, ricerche salvate locali e bozza privata di vendita esportabile. Nessun checkout, garanzia o verifica dichiarati senza servizio reale.
- `/app/index.html`: inventario personale con aggiunta, ricerca, modifica, rimozione, import/export JSON, CSV protetto dalle formule e riepilogo delle stime personali. Dati esclusivamente in localStorage. Manifest PWA: non include sincronizzazione, autenticazione o offline completo.
- Dominio principale: orologi.news; riscritture per le home orologi.shop e orologi.app previste in vercel.json. I link interni funzionano anche con un unico dominio di collaudo.
- Il prototipo è noindex; rimuovere i blocchi di indicizzazione solo dopo verifica dominio, privacy, condizioni, asset/immagini e feed. Nessun dato di prezzo o disponibilità pubblicato se non verificato.

## Collaudo
Servire questa directory in HTTP statico (es. `python -m http.server 8765 --directory network` dalla radice). Usare i percorsi indicati. Non eseguire il vecchio endpoint AI dalla versione pilota.

## Prossime fasi (non attivate)
1. Verificare su GoDaddy proprietà, DNS, scadenze e attuale destinazione dei tre domini. Configurare lo stesso progetto Vercel con rootDirectory `network` e verificare HTTPS, riscritture e link reali. Nessun acquisto.
2. Confermare la scelta del database Supabase condiviso dedicato (non riutilizzare dati di altri servizi senza separazione e verifica), controllare costi prima di qualsiasi provisioning. Auth, RLS su ogni tabella, policy per utente, privacy e cancellazione account; non memorizzare seriali pubblicamente. Migrazioni solo dopo conferma ambiente.
3. Catalogo referenze, offerte con fonte e timestamp, prezzi richiesti distinti da prezzi di vendita documentati, moderazione editoriale. Feed ufficiali e affiliazioni soltanto dopo autorizzazione e verifica delle condizioni.
4. Informative e condizioni complete con dati societari verificati, attivazione indicizzazione e piani editoriali. Nessun pagamento o compravendita automatica nella versione pilota.

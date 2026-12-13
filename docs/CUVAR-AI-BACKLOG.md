# Backlog Čuvara AI — PatriaSoul

Ovaj backlog je radna lista. Status se mijenja samo uz poveznicu na PR, commit, test ili drugi dokaz.

| ID | Prioritet | Zadatak | Status | Kriterij dovršetka |
|---|---|---|---|---|
| CAI-001 | P1 | Siguran pregled repozitorija s ograničenim čitanjem | Worker deploy prijavljen kao dovršen od vlasnika; runtime smoke test još nije dokumentiran | Potvrditi stvarni API odgovor vlasničkom sesijom, ograničenja putanja i zapisati rezultat |
| CAI-002 | P1 | Trajni projektni plan, backlog i pravilnik | Dovršeno — dokumenti verzionirani i uključeni u AI kontekst | Dokumenti verzionirani, međusobno povezani i uključeni u AI kontekst |
| CAI-003 | P1 | Inventar svih ruta, komponenti i funkcija | U izradi — početni statički inventar dodan u `docs/CUVAR-AI-INVENTAR-PORTALA.md` | Popis s putanjama, statusom i dokazom; dopunjen provjerom stvarnih ruta, funkcija i testova |
| CAI-004 | P1 | Inventar osobnih podataka i tokova obrade | Nije započeto | Tablica podataka, svrha, pravna osnova za provjeru, primatelji, rokovi i lokacije |
| CAI-005 | P1 | Pregled uvjeta korištenja, privatnosti i kolačića | Nije započeto | Dokumenti uspoređeni sa stvarnim funkcijama i označene praznine |
| CAI-006 | P1 | Sigurnosni pregled Auth, RLS, API-ja i Storagea | Nije započeto | Nalazi s dokazima i testovima, bez izmjene produkcijske baze |
| CAI-007 | P1 | Inventar vanjskih servisa i licenci | Nije započeto | Dobavljač, svrha, podaci, uvjeti, trošak, DPA i vlasnik |
| CAI-008 | P2 | Registar autorskih prava i izvora sadržaja | Nije započeto | Evidencija licenci, dopuštenja, atribucija i nepoznatih prava |
| CAI-009 | P2 | Pravila zajednice, prijave i žalbe | Nije započeto | Usklađen postupak, ovlasti, evidencija i ljudska eskalacija |
| CAI-010 | P2 | Pristupačnost i zaštita maloljetnika | Nije započeto | Audit relevantnih funkcija i plan korekcija |
| CAI-011 | P1 | Projektni dashboard s dokazima i statusima | Nije započeto | Prikaz prioriteta, rizika, PR-ova, CI i odluka |
| CAI-012 | P2 | Automatizirani tjedni izvještaj | Odgođeno | Stabilan autonomni ciklus, točni podaci i odobrena automatizacija |
| CAI-013 | P2 | Sustav mjerenja pouzdanosti i ovlasti | Nije započeto | Mjerila, audit log, pragovi i opoziv ovlasti |
| CAI-014 | P2 | Siguran workflow autonomnog razvoja | Nije započeto | Ograničene radnje, testni workflow, draft PR i stop uvjeti |
| CAI-015 | P1 | Trajno učenje i provjerljiva baza znanja | Dizajn dokumentiran — implementacija nije započela | Verzionirani zapisi s izvorima, datumima provjere, statusima, automatskim osvježavanjem i audit tragom |

| CAI-016 | P1 | Aktivni statički pregled repozitorija i promjena | Planirano — postojeći indeks i odabrano čitanje nisu puni audit | Izvještaj s vremenom, commitom, pregledanim datotekama, rutama, skriptama, rizicima i ograničenjima; bez tvrdnje o runtime stanju |
| CAI-017 | P1 | Registar kontinuiranog učenja i zastarjelosti znanja | Pravila definirana — alat nije implementiran | Zapisi s izvorima, datumima provjere, verzijama, statusima, primjenom i audit tragom |
| CAI-018 | P1 | Standard touch-first za sve igre | Kriteriji definirani — stvarni audit igara nije proveden | Matrica kontrola i stvarni testovi drag/swipe/touch, scroll, miš, tipkovnica i pristupačnost po igri |

## Pravila ažuriranja

- Novi zadatak mora imati razlog, prioritet i kriterij prihvata.
- Statusi: Nije započeto, U izradi, U provjeri, Blokirano, Dovršeno, Odgođeno.
- Dovršeno znači da postoji dokaz; samo napisan dokument ili AI tvrdnja nisu dovoljni.
- Svaki blokator mora navesti što nedostaje i tko ga može ukloniti.
- Ne zatvarati zadatak koji je samo djelomično implementiran.
- Produkcijski deploy mora biti potvrđen zasebno od mergea.
- Trajno znanje mora imati izvor, datum provjere i status; pretpostavke se ne smiju prikazivati kao činjenice.
- AI ne smije učiti iz tajni, privatnih poruka ili nepotrebnih osobnih podataka.
- Automatsko osvježavanje znanja u početnoj fazi priprema draft PR; ne mijenja pravilnik, ovlasti, bazu ni produkciju.


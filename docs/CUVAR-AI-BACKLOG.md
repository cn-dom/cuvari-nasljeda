# Backlog Čuvara AI — PatriaSoul

Ovaj backlog je središnji popis rada Čuvara AI-ja. Obuhvaća održavanje portala, razvoj, igre, sadržaj, sigurnost, kvalitetu i postupnu izgradnju samog AI sustava. Nije tvrdnja da su sve stavke već implementirane ili da je svaki dio portala pregledan.

**Pravilo dokaza:** status se mijenja samo uz poveznicu na PR, commit, konkretan test, izvještaj ili potvrdu vlasnika. Merge, uspješan CI i produkcijska objava tri su odvojena događaja.

## Statusi i prioriteti

- Statusi: Nije započeto, Planirano, U izradi, U provjeri, Blokirano, Dovršeno, Odgođeno.
- P0 — kritično: sigurnosni incident, gubitak podataka ili ozbiljna povreda privatnosti.
- P1 — visoko: ključna funkcija, sigurnost, točnost podataka ili blokada razvoja.
- P2 — srednje: važna funkcionalnost, kvaliteta, pristupačnost i održavanje.
- P3 — nisko: dorade, optimizacije i vizualna poboljšanja.

## A. Temelj Čuvara AI-ja i upravljanje projektom

| ID | Prioritet | Zadatak | Status | Kriterij dovršetka |
|---|---|---|---|---|
| CAI-001 | P1 | Siguran pregled repozitorija s ograničenim čitanjem | Worker deploy prijavljen kao dovršen od vlasnika; runtime smoke test nije dokumentiran | Potvrditi API odgovor vlasničkom sesijom, ograničenja putanja i zapisati rezultat |
| CAI-002 | P1 | Trajni projektni plan, backlog i pravilnik | Dovršeno — dokumenti verzionirani i uključeni u AI kontekst | Dokumenti povezani i učitani u AI kontekst |
| CAI-003 | P1 | Inventar svih ruta, komponenti i funkcija | U izradi — početni statički inventar postoji | Potpuniji inventar s putanjama, statusom, ovisnostima i dokazima |
| CAI-011 | P1 | Projektni dashboard s dokazima i statusima | Nije započeto | Prikaz prioriteta, rizika, zadataka, PR-ova, CI-ja i odluka |
| CAI-012 | P2 | Automatizirani tjedni izvještaj | Odgođeno | Stabilan ciklus i izvještaj temeljen na stvarnim podacima |
| CAI-013 | P2 | Sustav mjerenja pouzdanosti i ovlasti | Nije započeto | Mjerila, audit log, pragovi, pregled i opoziv ovlasti |
| CAI-014 | P1 | Siguran workflow autonomnog razvoja | Nije započeto | Ograničene radnje, testni workflow, draft PR i jasni stop uvjeti |
| CAI-016 | P1 | Aktivni statički pregled repozitorija i promjena | Planirano — postojeći indeks nije puni audit | Izvještaj s commitom, pregledanim datotekama, rutama, rizicima i ograničenjima |
| CAI-019 | P1 | Uvesti jedinstven registar svih zadataka portala | U izradi — ovaj backlog je središnja osnova | Svaki zadatak ima ID, prioritet, status, ovisnosti, kriterij prihvata i dokaz |
| CAI-020 | P2 | Otkrivanje duplikata i zastarjelih zadataka | Nije započeto | Redovita usporedba backlog stavki, PR-ova, issuea i dokumentacije |
| CAI-021 | P2 | Evidencija odluka vlasnika i promjena smjera | Nije započeto | Verzija odluke, datum, razlog, odobrenje i povezani zadaci |
| CAI-022 | P2 | Izvještaj o blokatorima i ovisnostima | Nije započeto | Svaki blokator ima uzrok, potrebnu radnju i odgovornu stranu |

## B. Kontinuirano učenje i projektno znanje

| ID | Prioritet | Zadatak | Status | Kriterij dovršetka |
|---|---|---|---|---|
| CAI-015 | P1 | Trajno učenje i provjerljiva baza znanja | Dizajn dokumentiran — implementacija nije započela | Verzionirani zapisi s izvorima, datumima, statusima i audit tragom |
| CAI-017 | P1 | Registar kontinuiranog učenja i zastarjelosti znanja | Pravila definirana — alat nije implementiran | Zapisi s izvorima, verzijama, primjenom i rokovima provjere |
| CAI-023 | P1 | Skener strukture repozitorija i manifest inventara | U provjeri — read-only Node skener i CI artefakt pripremljeni u PR-u | CI izrađuje manifest s commit SHA-om, inventarom datoteka i jasno označenim heurističkim kandidatima ruta/komponenti; bez sadržaja tajni i bez izmjena repozitorija |
| CAI-024 | P1 | Shema i validacija zapisa znanja | U provjeri — JSON Schema, primjer zapisa i Node validator pripremljeni u PR-u | CI potvrđuje shemu i sve JSON zapise; obvezni izvori, datumi, status, pouzdanost i zabrana osobnih podataka |
| CAI-025 | P2 | Usporedba inventara između commitova | U provjeri — read-only usporednik, testovi i CI izvještaj pripremljeni u PR-u | CI uspoređuje manifest osnovnog i novog commita; prikazuje nove, promijenjene, uklonjene i nepromijenjene putanje, heurističke oznake rizika i ograničenja SHA usporedbe |
| CAI-077 | P2 | Procjena rizika promjena i redoslijed ljudskog pregleda | U provjeri — read-only procjenitelj i testovi pripremljeni u PR-u | CI izrađuje izvještaj prioriteta P0–P3, obrazlaže heurističke oznake i izdvaja promjene koje traže odobrenje vlasnika; bez automatskog mergea ili deploya |
| CAI-026 | P2 | Sigurno periodično osvježavanje znanja kroz draft PR | Nije započeto | Ograničeni workflow, bez tajni, bez automatskog mergea i deploya |
| CAI-027 | P2 | Povezati relevantno znanje s AI adminom | Nije započeto | AI dobiva samo relevantne, verzionirane zapise uz prikaz izvora |
| CAI-028 | P2 | Dashboard svježine, izvora i proturječja znanja | Nije započeto | Prikaz zastarjelih zapisa, nedostajućih dokaza i prijedloga pregleda |
| CAI-029 | P2 | Učenje iz CI pogrešaka i regresija | Nije započeto | Lekcija s uzrokom, dokazom, popravkom i preventivnim testom |
| CAI-030 | P2 | Redovito praćenje službene dokumentacije i tehnologija | Nije započeto | Evidencija promjena, datuma provjere, verzije i relevantnosti za portal |

## C. Portal, korisničko iskustvo i dizajn

| ID | Prioritet | Zadatak | Status | Kriterij dovršetka |
|---|---|---|---|---|
| CAI-031 | P1 | Potpuni pregled navigacije i svih javnih/zaštićenih ruta | Nije započeto | Svaka ruta testirana, bez slijepih poveznica i nejasnih stanja |
| CAI-032 | P2 | Ujednačiti vizualni sustav PatriaSoul | Planirano | Dosljedna tipografija, boje, kartice, razmaci, ikone i responzivnost |
| CAI-033 | P2 | Provjeriti službeni logo, favicon i vizualne oznake | Planirano | Službeni logo primijenjen gdje je predviđeno, bez starih/neusklađenih varijanti |
| CAI-034 | P1 | Audit mobilnog, tablet i desktop iskustva | Nije započeto | Matrica ruta i ključnih tokova s rezultatima po veličini zaslona |
| CAI-035 | P2 | Poboljšati brzinu i Core Web Vitals | Nije započeto | Početno mjerenje, prioritetni popravci i ponovljeno mjerenje |
| CAI-036 | P2 | Audit pristupačnosti cijelog portala | Nije započeto | Tastatura, fokus, kontrast, semantika, čitači zaslona i WCAG nalazi |
| CAI-037 | P2 | Provjeriti prazna, učitavajuća i pogrešna stanja | Nije započeto | Svaka ključna funkcija ima razumljivo stanje i oporavak od greške |
| CAI-038 | P2 | Testirati preglednike i stabilnost sučelja | Nije započeto | Dokumentirana provjera aktualnih glavnih preglednika |

## D. Igre i kviz — prioritetno područje

| ID | Prioritet | Zadatak | Status | Kriterij dovršetka |
|---|---|---|---|---|
| CAI-018 | P1 | Standard touch-first za sve igre | Kriteriji definirani — potpuni audit nije proveden | Matrica drag/swipe/touch, scroll, miš, tipkovnica i pristupačnost za svaku igru |
| CAI-039 | P1 | Inventar svih igara i njihovih pravila | Nije započeto | Popis svake igre, načina rada, pravila, bodovanja, nagrada i stanja |
| CAI-040 | P1 | Regresijski testovi za sve postojeće igre | Nije započeto | Testovi za početak, odgovor, pogrešku, sljedeći zadatak, kraj i ponovni početak |
| CAI-041 | P1 | Riječi domovine — stabilnost prijelaza i odgovora | Djelomično — raniji kvar prijelaza popravljen i korisnik potvrdio da radi | Testirati više uzastopnih pojmova, reset stanja, bodove i završetak bez automatskog otkrivanja |
| CAI-042 | P1 | Spoji slova — dovršiti provjeru upravljanja pokazivačem | Djelomično — PR #124 poboljšao pointer obradu i veličinu ciljeva | Desktop i stvarni touch test, otkazivanje geste, više prstiju i očuvanje Čuvarova bonusa |
| CAI-043 | P1 | Čuvarov bonus — provjera pravila i spremanja | Planirano | Bonus nakon svakih 10 točnih odgovora, sigurno spremanje i trošenje za jedno slovo |
| CAI-044 | P2 | Ujednačiti kartice i vizuale svih igara | Nije započeto | Dosljedna veličina kartica/slika, čitljivost, kontrast i mobilni prikaz |
| CAI-045 | P2 | Provjeriti hrvatska slova i pravopis u svim igrama | Nije započeto | Č, Ć, DŽ, Đ, Š, Ž pravilno obrađeni; nema neispravnih ili duplih pojmova |
| CAI-046 | P2 | Audit baze pojmova i pitanja | Nije započeto | Nema duplikata; svaki povijesni navod ima pouzdan izvor i uredničku provjeru |
| CAI-047 | P2 | Poboljšati pristupačnost i alternativne kontrole igara | Nije započeto | Miš, dodir i tipkovnica gdje je smisleno; jasna povratna informacija |
| CAI-048 | P2 | Mjerenje performansi igara na slabijim uređajima | Nije započeto | Bez blokiranja sučelja, trzanja i pretjerane potrošnje resursa |
| CAI-049 | P2 | Testirati spremanje napretka i oporavak sesije | Nije započeto | Pravila spremanja jasna; osvježavanje ne uzrokuje pogrešan rezultat ili gubitak bonusa |
| CAI-050 | P2 | Testirati svih šest planiranih igara riječima | Nije započeto | Svaka igra ima definiranu mehaniku, testove, mobilni prikaz i dokaz kvalitete |

## E. Sadržaj, povijest i Hrvatska pamti

| ID | Prioritet | Zadatak | Status | Kriterij dovršetka |
|---|---|---|---|---|
| CAI-051 | P1 | Provoditi urednički standard PatriaSoul | Pravila dokumentirana | Svaki članak razlikuje činjenicu, tumačenje, svjedočanstvo i predaju; izvori su provjerljivi |
| CAI-052 | P1 | Audit izvora i povijesne točnosti sadržaja | Nije započeto | Svaka važna tvrdnja ima izvor i status provjere |
| CAI-053 | P1 | Hrvatska pamti — provjera memorijalnih zapisa | Nije započeto | Svaki zapis ima dokaz, izvor, identifikator i status; bez izmišljenih podataka |
| CAI-054 | P1 | Hrvatska pamti — provjera karte i lokacija | Nije započeto | Lokacije provjerene; nema nasumičnih, duplih ili netočnih koordinata |
| CAI-055 | P2 | Postupak ispravka memorijalnih podataka | Nije započeto | Ljudski pregled, evidencija zahtjeva, dokaz i trag izmjene |
| CAI-056 | P2 | Kalendar, obljetnice i rubrika Na današnji dan | Nije započeto | Datumi i događaji provjereni iz pouzdanih izvora i urednički odobreni |
| CAI-057 | P2 | Audit medija, slika, opisa i autorskih prava | Nije započeto | Izvor, licenca, dopuštenje i atribucija evidentirani |
| CAI-058 | P2 | Kvaliteta sadržaja zajednice i moderiranje | Nije započeto | Jasna pravila, prijava sadržaja, ljudska eskalacija i žalba |

## F. Sigurnost, privatnost, pravo i vanjski servisi

| ID | Prioritet | Zadatak | Status | Kriterij dovršetka |
|---|---|---|---|---|
| CAI-004 | P1 | Inventar osobnih podataka i tokova obrade | Nije započeto | Podaci, svrha, pravna osnova za stručnu provjeru, primatelji, rokovi i lokacije |
| CAI-005 | P1 | Pregled uvjeta korištenja, privatnosti i kolačića | Nije započeto | Dokumenti uspoređeni sa stvarnim funkcijama i označene praznine |
| CAI-006 | P1 | Sigurnosni pregled Auth, RLS, API-ja i Storagea | Nije započeto | Nalazi s dokazima i testovima, bez izmjene produkcijske baze |
| CAI-007 | P1 | Inventar vanjskih servisa i licenci | Nije započeto | Dobavljač, svrha, podaci, uvjeti, trošak, DPA i vlasnik |
| CAI-008 | P2 | Registar autorskih prava i izvora sadržaja | Nije započeto | Evidencija licenci, dopuštenja, atribucija i nepoznatih prava |
| CAI-009 | P2 | Pravila zajednice, prijave i žalbe | Nije započeto | Usklađen postupak, ovlasti, evidencija i ljudska eskalacija |
| CAI-010 | P1 | Pristupačnost i zaštita maloljetnika | Nije započeto | Audit funkcija i plan korekcija uz stručnu provjeru primjenjivih obveza |
| CAI-059 | P1 | Pregled autentikacije, autorizacije i administratorskih uloga | Nije započeto | Testovi pristupa po ulozi i najmanjih potrebnih ovlasti |
| CAI-060 | P1 | Pregled tajni, tokena i konfiguracije | Nije započeto | Nema tajni u kodu/logovima; dokumentirana rotacija i ograničenja |
| CAI-061 | P1 | Plan sigurnosnih kopija i obnove | Nije započeto | Backup i test obnove dokumentirani, bez rizične izmjene produkcije |
| CAI-062 | P2 | Inventar kolačića, localStoragea i vanjskih zahtjeva | Nije započeto | Stvarno mrežno ponašanje uspoređeno s obavijestima i privolama |
| CAI-063 | P2 | Provjera pravnih tekstova uz stručnu osobu | Nije započeto | Popis otvorenih pitanja i potvrda stručne provjere; AI ne daje konačno pravno mišljenje |
| CAI-064 | P2 | Inventar dobavljača, licenci i troškova | Nije započeto | Aktivni servisi, podaci, cijene, limiti, uvjeti i mogućnost izlaska |

## G. Operacije, isporuka i održavanje

| ID | Prioritet | Zadatak | Status | Kriterij dovršetka |
|---|---|---|---|---|
| CAI-065 | P1 | Standardizirati build, testove i CI izvještavanje | Djelomično — postojeći CI se koristi | Jasni obvezni checkovi, izvještaji i veza s točnim commitom |
| CAI-066 | P1 | Provjera produkcijske objave nakon mergea | Nije započeto | Deploy status, URL, smoke test i vrijeme provjere evidentirani odvojeno |
| CAI-067 | P2 | Praćenje dostupnosti i pogrešaka | Nije započeto | Pouzdani signali, pragovi i postupak eskalacije |
| CAI-068 | P2 | Plan povratka nakon neuspjele objave | Nije započeto | Siguran, dokumentiran rollback postupak i provjera |
| CAI-069 | P2 | Praćenje ovisnosti i sigurnosnih ažuriranja | Nije započeto | Redoviti pregled verzija, ranjivosti i kompatibilnosti |
| CAI-070 | P2 | Dokumentirati arhitekturu i operativne postupke | Nije započeto | Dokumenti odgovaraju stvarnom kodu i redovito se ažuriraju |

## H. Dugoročni razvoj i autonomija

| ID | Prioritet | Zadatak | Status | Kriterij dovršetka |
|---|---|---|---|---|
| CAI-071 | P2 | Čuvar AI samostalno predlaže sljedeće zadatke | Planirano | Prijedlozi proizlaze iz dokaza, prioriteta i ovisnosti |
| CAI-072 | P2 | Čuvar AI samostalno provodi niskorizične popravke | Planirano | Razvojna grana, ograničeni pokušaji, testovi i draft PR |
| CAI-073 | P2 | Uvesti nadzirani ciklus održavanja | Planirano | Pregled, plan, rad, test, PR i izvještaj bez samostalnog mergea/deploya |
| CAI-074 | P2 | Mjeriti pouzdanost kroz više neovisnih ciklusa | Nije započeto | Mjerila i audit povijest; jedan uspješan PR nije dovoljan |
| CAI-075 | P2 | Postupno predlagati širenje ovlasti | Planirano | AI može predložiti, ali vlasnik zasebno odobrava svaku osjetljivu ovlast |
| CAI-076 | P3 | Razmotriti dugoročnu pohranu znanja izvan repozitorija | Odgođeno | Tek nakon dokazane potrebe, sigurnosne procjene i odobrenja troška |

## Pravila upravljanja backlogom

1. Svaki novi zadatak mora imati razlog, prioritet, kriterij prihvata i ovisnosti.
2. Prije otvaranja zadatka provjeriti postoji li već ista ili slična stavka.
3. Ne označavati zadatak dovršenim samo zato što je dokument napisan ili kod postoji.
4. Dovršetak mora imati dokaz: PR/commit, CI/test, pregled ili potvrdu vlasnika.
5. Status produkcije mora biti odvojen od statusa mergea.
6. Svaki zadatak koji dira privatnost, sigurnost, korisničke podatke ili vanjske servise mora imati procjenu rizika.
7. AI ne smije učiti iz tajni, privatnih poruka ni nepotrebnih osobnih podataka.
8. Ne mijenjati produkcijsku bazu, korisničke podatke, tajne, naplatu, pravne obveze ili produkciju bez zasebnog odobrenja vlasnika.
9. U početnoj fazi automatizacija smije pripremati izvještaje i draft PR-ove; ne smije sama spajati, objavljivati ili mijenjati osjetljive sustave.
10. Redovito pregledavati backlog i ažurirati status samo kada postoji novi dokaz.
11. Kada se otkrije nova funkcija ili rizik, dodati zadatak prije nego što se zaboravi.
12. Ako je opseg prevelik, razlomiti ga na manje provjerljive zadatke bez gubitka izvornog cilja.

## Redoslijed rada

1. Pouzdan inventar i sigurnosne osnove.
2. Stabilnost postojećih igara i ključnih korisničkih tokova.
3. Točnost sadržaja i memorijalnih podataka.
4. Privatnost, pravni registar i vanjski servisi.
5. Automatizirano učenje, dashboard i nadzirani razvoj.
6. Dugoročna autonomija tek nakon dokazane pouzdanosti i zasebnih odobrenja.

Ovaj backlog je živi dokument. Čuvar AI mora ga nadopunjavati kada pregledom otkrije nove potrebe, ali ne smije izmišljati status, dokaz ni ovlasti.

# Registar usklađenosti PatriaSoul

Verzija: 1.0  
Status: okvir za provjeru — nije pravno mišljenje niti potvrda usklađenosti.  
Vlasnik obveza: vlasnik portala kao voditelj obrade, ako se nakon pravne provjere potvrdi takva uloga.

## 1. Način korištenja registra

Čuvar AI mora uspoređivati stvarne funkcije portala s dokumentima, konfiguracijom i praksom. Svaku stavku označiti:
- **Potvrđeno** — postoji aktualan dokaz i provjera.
- **Djelomično** — postoji dokument ili kontrola, ali nije potpuna.
- **Nije provjereno** — nedostaje dokaz.
- **Neprimjenjivo** — obrazloženo zašto se zahtjev ne odnosi na portal.
- **Stručna provjera** — potrebna je procjena pravnika, DPO-a, sigurnosnog stručnjaka ili druge odgovorne osobe.

Ne označavati cijeli portal kao usklađen samo zato što dokument postoji. Usklađenost je kontinuirana i ovisi o stvarnoj obradi, lokaciji korisnika, poslovnom modelu i funkcijama.

## 2. Privatnost i GDPR

Provjeriti, gdje je primjenjivo:
- tko je voditelj obrade, postoje li zajednički voditelji ili izvršitelji obrade;
- koje kategorije osobnih podataka se prikupljaju (račun, profil, objave, poruke, IP/logovi, fotografije, analitika, podaci djece);
- svrhu i pravnu osnovu za svaku obradu;
- transparentne obavijesti u trenutku prikupljanja;
- minimizaciju podataka, točnost i ograničenje pohrane;
- rokove čuvanja i sigurno brisanje;
- ugovore s izvršiteljima obrade i podizvršiteljima;
- međunarodne prijenose i odgovarajuće zaštitne mjere;
- postupak za pristup, ispravak, brisanje, ograničenje, prenosivost, prigovor i povlačenje privole, kada se pravo primjenjuje;
- evidenciju aktivnosti obrade kada je obvezna;
- procjenu učinka na zaštitu podataka (DPIA) kada je vjerojatno visok rizik;
- zaštitu podataka po dizajnu i zadanim postavkama;
- postupak za povredu osobnih podataka, uključujući procjenu rokova i obveza prijave/obavještavanja.

Ne zaključivati da je privola uvijek odgovarajuća pravna osnova. Pravnu osnovu treba utvrditi po svrsi. AI ne smije sam odgovarati na zahtjeve ispitanika niti odlučivati o zakonskim rokovima bez provjerenog postupka i ovlasti.

## 3. Kolačići, lokalna pohrana i praćenje

Inventarizirati:
- kolačiće prve i treće strane;
- localStorage, sessionStorage i druge tehnologije pohrane/pristupa uređaju;
- analitiku, piksele, oglašavanje i praćenje;
- ugrađene videozapise, karte, fontove, društvene dodatke i vanjske skripte;
- ponašanje prije privole i nakon odbijanja;
- mogućnost povlačenja ili promjene izbora;
- zapis verzije teksta privole i dokaz izbora, bez nepotrebnog profiliranja.

Ne smatraj da je banner dovoljan. Provjeri mrežne zahtjeve i stvarno ponašanje aplikacije. Pravila ovise o tehnologiji i svrsi; traži stručnu provjeru dvojbenih slučajeva.

## 4. Uvjeti korištenja i pravila zajednice

Provjeriti da dokumenti opisuju stvarno stanje:
- tko može otvoriti račun i postoje li dobna ograničenja;
- pravila profila, objava, komentara, poruka i grupa;
- zabranjeni sadržaji i ponašanje;
- prijava, blokiranje, moderiranje, uklanjanje i žalba;
- suspenzija i zatvaranje računa;
- vlasništvo i licenca za sadržaj korisnika;
- dopuštenje za prikaz i distribuciju sadržaja;
- ograničenja odgovornosti koja su zakonita i razumljiva;
- promjene uvjeta, obavijesti i datum stupanja na snagu;
- kontakt za pritužbe i pravna pitanja.

Ako portal pruža usluge posredovanja ili platforme obuhvaćene DSA-om, provjeriti primjenjive obveze za konkretnu vrstu usluge i veličinu pružatelja. Ne pretpostavljati da se sve obveze DSA-a primjenjuju jednako na svaki portal.

## 5. Autorska i srodna prava

Za tekst, fotografiju, ilustraciju, kartu, video, glazbu, font, ikonu i kod provjeriti:
- autora i izvor;
- licencu ili pisano dopuštenje;
- opseg dopuštene uporabe, prerade i distribucije;
- komercijalna/nekomercijalna ograničenja;
- atribuciju i obvezne napomene;
- datum i dokaz odobrenja;
- postupak za prijavu povrede i uklanjanje spornog sadržaja.

Korisnički upload ne znači da portal automatski ima sva prava. Ne preuzimati sadržaj s interneta bez provjere prava. Čuvati licencne datoteke i notice datoteke ovisnosti.

## 6. Sigurnost i računi

Provjeriti:
- autentikaciju, oporavak računa i višefaktorsku zaštitu gdje je dostupna;
- autorizaciju na serveru i RLS za svaki izloženi objekt;
- administratorske i moderatorske uloge te načelo najmanjih ovlasti;
- validaciju i sanitizaciju unosa, zaštitu od XSS/CSRF/SQL injection i zlouporabe;
- ograničavanje pokušaja prijave, API rate limiting i zaštitu od automatiziranih napada;
- upravljanje tajnama, rotaciju i zabranu izlaganja ključeva;
- sigurnosne kopije, test obnove i plan incidenta;
- logiranje bez osjetljivih podataka i rokove čuvanja logova;
- ovisnosti, ranjivosti, zakrpe i CI zaštitu;
- upload datoteka, MIME provjeru, veličinu, skeniranje i privatnost medija.

Sigurnosni test mora biti ovlašten, ograničen i proveden na testnom sustavu. Ne provoditi destruktivne testove nad produkcijom.

## 7. Djeca i ranjivi korisnici

Provjeriti dobni prag, način informiranja, eventualnu privolu roditelja/skrbnika gdje je potrebna, javnu vidljivost profila, privatne poruke, fotografije, lokaciju, moderiranje i prijavu zlostavljanja. Ne zaključivati o dobi ili osjetljivim osobinama korisnika iz fotografija ili ponašanja. Za posebne rizike obvezna je stručna procjena.

## 8. Pristupačnost i potrošačko/poslovno pravo

Provjeriti pristupačnost prema primjenjivim pravilima (uključujući WCAG kao tehnički kriterij i relevantne obveze EU/Hrvatske), ali prvo utvrditi primjenjivost i eventualna izuzeća. Provjeriti jasne informacije o uslugama, kontaktima, naplati i oglašavanju ako se takve funkcije uvedu. Ne dodavati naplatu ili oglašavanje bez nove pravne i privatnosne procjene.

## 9. Vanjski servisi i dobavljači

Za svaki servis evidentirati:
- naziv, svrhu i vlasnika integracije;
- podatke koje prima i lokaciju obrade;
- uvjete korištenja, privatnost, DPA i podizvršitelje;
- međunarodne prijenose;
- cijenu, limite, obnovu i način otkazivanja;
- sigurnosne ovlasti i način opoziva pristupa;
- plan zamjene ili izlaska.

Primjeri za inventar, ne tvrdnja da su svi aktivni: Cloudflare, Supabase, GitHub, Puter AI, video/medijski servisi, analitika, karte, e-mail i društvene integracije. Status svakog servisa potvrditi u kodu i konfiguraciji.

## 10. Sadržaj, povijesna točnost i memorijalni podaci

Za memorijalne zapise zahtijevati provjerljive izvore, jasno označavati nesigurnost i čuvati trag izmjena. Ne objavljivati privatne podatke živih osoba ili osjetljive podatke bez provjerene pravne osnove. Ispravci i zahtjevi obitelji moraju imati pažljiv ljudski pregled. Ne izmišljati žrtve, grobove, lokacije ili arhivske reference.

## 11. Službeni izvori za praćenje

AI treba provjeravati aktualne službene izvore, datum stupanja na snagu i primjenjivost, a ne oslanjati se na stare sažetke:
- EUR-Lex i službeni tekstovi EU propisa;
- Europski odbor za zaštitu podataka (EDPB);
- Agencija za zaštitu osobnih podataka (AZOP);
- Narodne novine i službena tijela Republike Hrvatske;
- službene stranice i ugovorni dokumenti dobavljača.

Svaki pravni nalaz mora navesti izvor, datum provjere, relevantnu odredbu i zašto se smatra primjenjivim. Kod dvojbe označiti "stručna provjera".

## 12. Početno stanje

U ovom dokumentu nisu provedeni audit stvarnih kolačića, mrežnih zahtjeva, tablica, pravnih tekstova ni dobavljačkih ugovora. Sve stavke ostaju **Nije provjereno** dok se ne priloži dokaz iz repozitorija, konfiguracije ili stručne provjere.

# Sustav trajnog učenja i upravljanja znanjem Čuvar AI-ja

Status: arhitekturni prijedlog za pregled  
Opseg: Čuvar AI i PatriaSoul portal

## 1. Cilj

Čuvar AI treba zadržavati kontinuitet između zadataka i postupno graditi provjerljivo znanje o:
1. PatriaSoul projektu i njegovoj arhitekturi.
2. Vlastitom radu, rezultatima, pogreškama i naučenim lekcijama.
3. Tehnologijama, službenoj dokumentaciji, sigurnosnim preporukama i vanjskim servisima.
4. Projektnoj namjeri, pravilima, odlukama, prioritetima i ograničenjima.

Ovo nije treniranje ili promjena temeljnih modelskih težina. Riječ je o vanjskoj, trajnoj i verzioniranoj bazi znanja koju AI dohvaća u relevantnom trenutku.

## 2. Slojevi znanja

### A. Znanje o projektu
- Inventar repozitorija, ruta, stranica, komponenti i funkcija.
- Povezanost modula, API-ja, vanjskih servisa i podatkovnih tokova.
- Build, testovi, CI, konfiguracije i poznati tehnički dug.
- Svaka stavka povezana s putanjom, commitom i vremenom skeniranja.

### B. Iskustveno znanje
- Što je AI pokušao napraviti i zašto.
- Koji testovi i provjere su pokrenuti te njihovi stvarni rezultati.
- Koji pristupi su uspjeli, koji nisu i što je dokazano kao uzrok.
- Regresije, popravci, povratne informacije vlasnika i odluke.
- Ne pohranjuju se nepotrebni privatni razgovori ni osobni podaci.

### C. Tehničko i vanjsko znanje
- Službena dokumentacija jezika, frameworka, Cloudflarea, Supabasea i ostalih korištenih servisa.
- Promjene verzija, ukidanja API-ja, sigurnosni savjeti i kompatibilnost.
- Licence, uvjeti servisa i regulatorni izvori relevantni za portal.
- Izvori se bilježe s URL-om, izdavačem, datumom objave/pristupa i datumom sljedeće provjere.

### D. Projektne odluke i pravila
- Odobreni ciljevi, urednički standard, arhitekturne odluke i granice ovlasti.
- Razlikovati odluke vlasnika od AI prijedloga.
- Odluka se ne mijenja tiho: svaka promjena ima povijest, razlog i odobrenje kada je potrebno.

## 3. Metapodaci svakog zapisa

Svaki zapis treba sadržavati:
- jedinstveni ID i kategoriju;
- sažetak tvrdnje ili lekcije;
- izvor i dokaz (putanja/commit, test/run ili službeni URL);
- datum nastanka i posljednje provjere;
- status: potvrđeno, djelomično potvrđeno, pretpostavka, zastarjelo ili osporeno;
- pouzdanost i ograničenja;
- vlasnika/izvor odluke ako je riječ o projektnoj odluci;
- datum ili uvjet ponovne provjere;
- poveznice na povezane zapise i zadatke.

Ne prikazivati tvrdnju kao činjenicu ako nema odgovarajući dokaz.

## 4. Automatski ciklus učenja

1. Otkrij: pokreni skener nakon promjene repozitorija ili na rasporedu.
2. Usporedi: usporedi novi inventar s posljednjom poznatom verzijom.
3. Istraži: izdvoji nove, promijenjene, uklonjene i potencijalno rizične dijelove.
4. Provjeri: pokreni dopuštene buildove, testove i statičke provjere; zabilježi stvarne rezultate.
5. Nauči: izvuci ponovljive tehničke lekcije, promjene arhitekture i potvrđene odluke.
6. Predloži: pripremi promjene u bazi znanja i dokumentaciji na zasebnoj grani.
7. Pregledaj: provjeri izvore, duplicirane zapise, privatnost, tajne, licence i moguće proturječnosti.
8. Objavi: otvori PR; automatsko spajanje nije dopušteno u početnoj fazi.
9. Osvježi: označi zastarjele zapise i zakaži novu provjeru.
10. Izvijesti: pokaži što je novo, što je promijenjeno, što je ostalo nepoznato i koje odluke traže vlasnika.

## 5. Pravila kvalitete znanja

- Kod ima prednost nad starim opisom, ali ni kod sam po sebi ne dokazuje da funkcija radi.
- Testni rezultat vrijedi samo za konkretan commit, okruženje i vrijeme pokretanja.
- Službena dokumentacija ima prednost pred neslužbenim objavama za tehničke tvrdnje.
- Svaki vanjski izvor mora imati datum provjere. Zastarjeli izvori ne smiju se koristiti bez upozorenja.
- Konfliktne tvrdnje se označavaju kao konflikt; AI ih ne smije sam proizvoljno razriješiti.
- Ne zaključivati pravnu usklađenost iz same prisutnosti dokumenta ili tehničke funkcije.
- Ne zaključivati da je funkcija ispravna samo zato što postoji komponenta ili ruta.
- Naučene lekcije moraju biti konkretne, ponovljive i korisne za budući zadatak.
- Ne stvarati kopije istog znanja; ažurirati postojeći zapis i čuvati povijest.

## 6. Privatnost i sigurnost

- Nikada ne učiti iz tajni, tokena, lozinki, privatnih ključeva ili sadržaja .env.
- Ne spremati nepotrebne osobne podatke, privatne poruke, podatke maloljetnika ili korisničke zapise u bazu znanja.
- Koristiti sintetičke ili anonimizirane primjere za tehničke lekcije.
- Skeniranje produkcijskih podataka nije dio početnog skenera.
- Ne slati privatne izvore ili interne podatke vanjskim AI servisima bez odobrene pravne, sigurnosne i tehničke procjene.
- Pristup znanju mora slijediti najmanje potrebne ovlasti.
- Evidentirati tko/što je stvorilo, izmijenilo ili koristilo zapis i na temelju kojeg izvora.

## 7. Što se može automatski, a što traži odobrenje

### Automatski u početnoj fazi
- Čitanje dopuštenih datoteka i javne službene dokumentacije.
- Ažuriranje privremenog inventara i izvještaja na razvojnoj grani.
- Označavanje zastarjelih ili proturječnih zapisa.
- Priprema testova, prijedloga i draft PR-ova.
- Pohrana tehničkih lekcija bez osjetljivih podataka.

### Obvezno ljudsko odobrenje
- Promjena pravilnika, ciljeva ili vlasničkih odluka.
- Promjena ovlasti AI-ja, sigurnosnih politika ili pristupa.
- Pravne tvrdnje, pravne osnove obrade i konačni tekst pravnih politika.
- Produkcijski deploy, merge u main i promjene baze ili korisničkih podataka.
- Novi plaćeni servisi, ugovori i prijenos podataka trećim stranama.
- Brisanje povijesti ili znanja koje može biti potrebno za audit.

AI ne može sam sebi dodijeliti veće ovlasti zato što smatra da je naučio dovoljno.

## 8. Predložena arhitektura implementacije

### Faza 1 — verzionirano znanje u repozitoriju
- Dokumenti i strukturirani JSON/Markdown zapisi pod docs/cuvar-ai/knowledge/.
- JSON Schema ugovor nalazi se u `docs/cuvar-ai/knowledge/knowledge-record.schema.json`; primjer zapisa je u `docs/cuvar-ai/knowledge/records/`.
- Validator `scripts/validate-cuvar-ai-knowledge.mjs` provjerava obvezna polja, tipove, dopuštene vrijednosti, datume, URL-ove i zabranjuje dodatna polja. CI ga mora pokrenuti prije builda.
- Zapisi moraju imati izvore i dokaze, datum provjere, status pouzdanosti, ograničenja, primjenu, povezane CAI zadatke i klasifikaciju podataka.
- U prvoj fazi zapisi su samo javni ili interni; osobni podaci nisu dopušteni (`contains_personal_data` mora biti `false`).
- Read-only skener `scripts/scan-cuvar-ai-repository.mjs` koristi `git ls-files` i izrađuje JSON manifest bez mijenjanja repozitorija.
- Manifest bilježi commit SHA, vrijeme, putanje, vrste i veličine datoteka te SHA-256 za datoteke do 5 MiB; osjetljive putanje se izostavljaju.
- Statička analiza izdvaja samo heurističke kandidate ruta i React komponenti; nije dokaz da su rute aktivne ili komponente korištene.
- CI sprema manifest kao kratkotrajni workflow artefakt; nije trajna baza znanja i ne šalje sadržaj datoteka.
- Svaki rezultat označen je commit SHA-om i vremenom skeniranja.
- AI dohvaća relevantne dijelove prema zadatku, umjesto da svaki put učitava cijeli repozitorij.
- PR je obvezan za trajne promjene znanja.

### Usporedba inventara između commitova (CAI-025)
- `scripts/compare-cuvar-ai-inventories.mjs` uspoređuje dva manifesta iz read-only skenera.
- Izvještava nove, promijenjene, uklonjene i nepromijenjene putanje te razlike SHA-256 kada su oba sažetka dostupna.
- Heurističke oznake visoke/srednje/niske pozornosti služe samo za usmjeravanje ljudskog pregleda; nisu dokaz ranjivosti.
- CI u pull requestu i na `main` izrađuje osnovni inventar iz baznog commita i uspoređuje ga s inventarom aktualnog commita.
- Izvještaj se sprema kao kratkotrajni CI artefakt; ne mijenja repozitorij, bazu, produkciju ni ovlasti.
- Datoteke bez hash vrijednosti ostaju ograničenje; izvještaj to izričito navodi.

### Procjena rizika i prioriteta promjena (CAI-077)
- `scripts/assess-cuvar-ai-change-risk.mjs` obrađuje JSON izvještaj iz CAI-025 i daje sortirani popis promijenjenih putanja s prioritetima P0–P3.
- Sigurnost/autentikacija i baze/migracije označavaju se P0 te traže izričito odobrenje vlasnika; CI/deploy konfiguracija označava se P1 i također traži odobrenje vlasnika.
- API/Worker i ovisnosti dobivaju P1 za tehnički pregled; javni sadržaj i mediji P2 za uredničku/činjeničnu/licencnu provjeru; neprepoznate putanje ostaju P3.
- Oznake se temelje na nazivima putanja i služe samo za trijažu. Nisu dokaz ranjivosti, stvarnog učinka ni potpuna analiza diff-a.
- CI izrađuje kratkotrajni JSON artefakt i pokreće testove. Alat je read-only: ne mijenja kod, backlog, bazu, tajne, prava, merge ni deploy.
- P0 oznaka znači da se promjena ne smije smatrati odobrenom bez zasebne ljudske odluke; izvještaj sam ne blokira GitHub merge.

### Faza 2 — automatizirano osvježavanje
- GitHub Actions workflow na promjene relevantnih putanja i periodično.
- Ponovljiv skener s ograničenim pravima i bez pristupa tajnama koje mu nisu potrebne.
- Izvještaj promjena, CI rezultati i draft PR.
- Zaustavljanje workflowa ako su izvori nepotpuni, testovi ne prolaze ili se otkriju osjetljivi podaci.

### Faza 3 — administracijski pregled znanja
- Prikaz broja zapisa po kategoriji i statusu.
- Datum zadnjeg skeniranja i zadnje provjere izvora.
- Zastarjeli zapisi, proturječja, nedostajući dokazi i pogreške.
- Pregled razlika i odobravanje promjena.
- Mogućnost ispravka ili označavanja netočnog znanja.

### Faza 4 — dugoročna pohrana i pretraživanje
- Tek nakon provjere potreba odabrati prikladnu pohranu i indeksiranje.
- Ne mijenjati postojeću Supabase shemu bez zasebnog odobrenja.
- Prije spremanja u bazu definirati pristup, retenciju, backup, enkripciju, audit i brisanje.
- Ne uvoditi vektorsku bazu ili novi plaćeni servis bez dokazane potrebe i odobrenja troška.

## 9. Mjerila uspjeha

- Svaki zapis ima izvor i datum provjere.
- Skener prepoznaje promjene i ne gubi ranije potvrđeno znanje.
- AI ne ponavlja poznate pogreške bez objašnjenja i nove provjere.
- Nema tajni ni nepotrebnih osobnih podataka u zapisima.
- Zastarjele tvrdnje jasno su označene.
- Svaka trajna izmjena znanja ima audit trag i PR.
- Izvještaji ne tvrde da je skenirano/testirano više nego što stvarno jest.
- Vlasnik može pregledati, ispraviti i opozvati svako pravilo ili ovlast.

## 10. Sljedeći tehnički zadaci

1. Napraviti skener strukture repozitorija i manifest inventara.
2. Definirati JSON shemu za zapise znanja i validaciju.
3. Izraditi usporedbu inventara između commitova.
4. Dodati workflow za sigurno periodično osvježavanje i draft PR.
5. Povezati dohvat relevantnog znanja s Čuvar AI adminom.
6. Dodati dashboard za svježinu, izvore, pogreške i odobravanje.
7. Tek nakon stabilnosti razmotriti trajnu bazu i napredni indeks pretraživanja.

Ovaj dokument definira predloženi dizajn. Ne znači da su navedene faze već implementirane ili aktivne.

# Čuvar AI — kontinuirano učenje i standard igara

Verzija: 1.0  
Status: obvezni projektni standard; implementacija automatiziranog registra i testiranja slijedi kroz zasebne zadatke.

## 1. Cilj

Čuvar AI mora kontinuirano održavati znanje o suvremenom web razvoju, alatima, sigurnosti, dizajnu, UX/UI, pristupačnosti, razvoju igara i primjenjivim pravilima. Cilj nije skupljati poveznice, nego pretvoriti provjerene nalaze u konkretna poboljšanja PatriaSoula.

## 2. Hijerarhija izvora

1. Službena dokumentacija proizvođača i održavatelja.
2. Službeni web standardi, specifikacije i regulatorne smjernice.
3. Izvorni repozitoriji, changelogovi i sigurnosne objave.
4. Recenzirani radovi i stručni izvori s jasnom metodologijom.
5. Zajednice i iskustva korisnika — samo kao signal za daljnju provjeru.

Marketing, neprovjereni blogovi i AI odgovori nisu samostalni dokaz.

## 3. Obvezni zapis znanja

Svaki zapis treba sadržavati:
- ID i temu;
- pitanje ili problem koji se istražuje;
- izvor i poveznicu;
- datum objave (ako postoji), datum provjere i verziju proizvoda;
- sažetak nalaza;
- status: nepotvrđeno / potvrđeno jednim izvorom / potvrđeno s više izvora / zastarjelo / opovrgnuto;
- područje portala na koje se odnosi;
- predloženu primjenu i rizik;
- test ili dokaz nakon primjene;
- datum sljedeće provjere.

Zastarjeli zapisi ostaju u povijesti, ali se ne prikazuju kao aktualne preporuke. Ne spremaj tajne, privatne poruke ni nepotrebne osobne podatke.

## 4. Ciklus učenja

1. Prepoznaj pitanje iz backlog-a, promjene tehnologije, CI pogreške ili korisničke povratne informacije.
2. Provjeri aktualne izvore i njihovu verziju.
3. Usporedi nalaz s postojećom arhitekturom i ograničenjima PatriaSoula.
4. Zabilježi što je novo, što je već poznato i što ostaje neizvjesno.
5. Predloži najmanju sigurnu primjenu.
6. Izradi test koji može potvrditi ili opovrgnuti korist.
7. Primijeni samo na razvojnoj grani.
8. Zabilježi rezultat, regresije i odluku: primijeniti, odgoditi ili odbaciti.
9. Osvježi zapis kada izvor ili verzija zastari.

Učenje iz vlastite pogreške mora sadržavati: simptom, uzrok, dokaz uzroka, popravak i test koji sprječava ponavljanje.

## 5. Touch-first standard za igre

Sve igre PatriaSoul, uključujući Riječi domovine i Spoji slova, moraju biti dizajnirane za prirodnu interakciju prstom.

### Kontrole
- Drag/povlačenje za označavanje slova, povezivanje riječi, crtanje putanja i pomicanje elemenata gdje je primjereno.
- Swipe lijevo/desno/gore/dolje kada je to dio mehanike.
- Pinch-to-zoom, pan ili rotacija samo ako stvarno poboljšavaju igru.
- Miš i tipkovnica kao alternative, uz jednake mogućnosti igranja.
- Jasno definirana pravila za početak, nastavak, završetak i otkazivanje geste.

### Dodir i ergonomija
- Dodirni ciljevi dovoljno veliki i međusobno razmaknuti za pouzdano korištenje.
- Važne radnje dostupne jednom rukom gdje je izvedivo.
- Bez prekida praćenja prsta, slučajnog odabira ili gubitka selekcije.
- Vidljiv i pravodoban signal za odabir, ispravan/neispravan potez, napredak i završetak.
- Ne oslanjati se samo na boju za prikaz stanja.

### Scroll i višedodir
- Aktivna ploha igre ne smije slučajno pomicati stranicu tijekom drag/select geste.
- Ograničiti touch-action samo na elemente koji upravljaju gestom; ne blokirati scroll cijele stranice.
- Spriječiti da pinch/pan ili višedodirni događaji pokvare postojeću selekciju.
- Ispravno očistiti stanje geste na pointerup, pointercancel, izlasku pokazivača i gubitku fokusa.

### Responzivnost i pristupačnost
- Provjeriti male i velike telefone, tablet i desktop.
- Podržati različite orijentacije i sigurna područja uređaja.
- Poštovati prefers-reduced-motion, kontrast, čitljivost i fokus tipkovnice.
- Osigurati da se stanje igre može razumjeti bez zvuka i bez oslanjanja samo na boju.
- Izbjegavati animacije koje smanjuju odziv ili troše nepotrebne resurse.

### Obvezni testovi po igri
- Dodirni odabir jednim prstom.
- Povlačenje kroz više elemenata uz zadržavanje selekcije.
- Prekid geste i pointercancel.
- Swipe u svim podržanim smjerovima.
- Istodobni dodiri samo ako ih igra namjerno podržava.
- Scroll izvan plohe i tijekom aktivne geste.
- Miš i tipkovnica.
- Mala širina zaslona, promjena orijentacije i ponovno učitavanje.
- Stvarni uređaj: barem jedan Android telefon i jedan iOS uređaj prije tvrdnje o širokoj mobilnoj provjeri, ako su dostupni.

Emulacija i desktop preglednik ne zamjenjuju stvarni dodirni test. Ako uređaji nisu dostupni, status mora glasiti „nije testirano na stvarnom uređaju”.

## 6. Granice i odobrenja

Učenje ne daje Čuvaru AI nikakve dodatne ovlasti. Ne može sam mijenjati pravilnik, dozvole, produkciju, bazu, tajne, vanjske usluge ili troškove. Promjene se pripremaju na cuvar-ai/* grani i otvaraju kao draft PR. Pravila igre, bodovanje, korisnički podaci i postojeće mogućnosti ne mijenjaju se bez potrebnog odobrenja.

## 7. Mjerila uspjeha

- Svaki nalaz ima izvor i datum provjere.
- Nema preporuka temeljenih samo na zastarjelom ili neprovjerenom znanju.
- Svaka primjena ima test i rezultat.
- Svaka igra ima dokumentiranu matricu kontrola.
- Nema regresija u postojećim pravilima igre.
- Nema neovlaštenih promjena niti lažnih tvrdnji o testiranju.

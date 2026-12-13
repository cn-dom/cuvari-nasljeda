# Inventar portala PatriaSoul

Datum snimke: 13. prosinca 2026.  
Pregledana grana: `main`  
Pregledani commit: `a8de83fc5de68a5cdc5253504a24b44aa7dfae39`  
Status: početni statički inventar izvornog koda — nije runtime, sigurnosni ni pravni audit.

## 1. Sažetak

Repozitorij sadrži React/Vite glavni portal, zasebnu React/Vite aplikaciju kviza pod `/kviz/`, dodatne statičke HTML stranice, Cloudflare Worker API i dokumentaciju. Glavni portal i kviz imaju zasebne ulazne točke i build naredbe, ali kviz dijeli glavni Supabase klijent prema postojećoj dokumentaciji; stvarna produkcijska konfiguracija nije potvrđena ovim pregledom.

## 2. Glavne ulazne točke i usmjeravanje

### Glavna React aplikacija

- `index.html` → `src/main.jsx` → `src/App.jsx` kao zadani prikaz.
- `src/main.jsx` odabire prikaz prema `window.location.pathname`.
- Posebne React rute:
  - `/kako-oprostiti-kako-zaboraviti.html` → `HrvatskaOprost`
  - `/hrvatska-pamti-grobnice.html` → `HrvatskaPamtiGrobnice`
  - `/hrvatska-pamti-mjesto.html` → `HrvatskaPamtiMjesto`
  - `/hrvatska-pamti.html` → `HrvatskaPamtiGrobnice`
  - `/video-arhiva.html` → `PatriaSoulVideo`
  - `/hrvatski-val.html` i `/hrvatski-val` → `HrvatskiVal`
  - `/ai-centar.html` → `AICenter`
  - `/cuvar-ai.html` → `CuvarAIAdmin`
  - `/administracija.html` → `Admin`
  - `/forum.html` → `Forum`
  - `/stranice.html` → `Pages`
  - `/dogadaji.html` → `Events`
  - sve ostale putanje → `App`
- Globalni glazbeni player montira se za većinu ruta, ali ne za putanje koje počinju s `/video-arhiva` ili `/hrvatski-val`.
- Vite konfiguracija navodi ulaze `index.html`, `video-arhiva.html`, `hrvatski-val.html` i globalni player.

### Kviz

- `/kviz/` ima zasebnu Vite aplikaciju s bazom putanja `/kviz/`.
- Ulaz: `kviz/index.html` → `kviz/src/main.jsx` → `kviz/src/App.jsx`.
- `kviz/src/main.jsx` uključuje Error Boundary koji prikazuje grešku pokretanja i omogućuje ponovno učitavanje.
- U stablu su zasebne javne stranice za dnevni kviz, gradove Hrvatske, hrvatski kviz, Brani svoj grad, pravila, uvjete, privatnost, kontakt i informacije. Točne klijentske rute i stanja tih stranica treba dodatno potvrditi u `kviz/src/App.jsx` i konfiguraciji hostinga.

## 3. Navigacija glavnog portala

U `src/App.jsx` deklarirana je navigacija:
- PatriaSoul
- Kviz
- Forum
- Stranice
- Video arhiva
- Hrvatski Val Player
- TikTok
- Hrvatska pamti
- Značke
- Čuvari nasljeđa
- Grupe
- Događaji
- Poruke
- Obavijesti

Ovo su stavke navigacije u kodu, ne potvrda da svaka stavka radi bez greške u produkciji.

## 4. Glavne komponente i moduli

| Područje | Izvorne datoteke | Što se može zaključiti iz naziva/ulaza |
|---|---|---|
| Glavni zid, prijava, profili i društvene interakcije | `src/App.jsx` | Glavni prikaz i društvena jezgra; detaljne funkcije zahtijevaju pregled relevantnih dijelova datoteke i testove |
| Administracija | `src/Admin.jsx` | Administratorski prikaz |
| Čuvar AI administracija | `src/CuvarAIAdmin.jsx`, `src/cuvar-ai-admin.css`, `src/cuvar-ai-knowledge.js` | AI razvojni panel, projektni kontekst i nadzor |
| AI centar | `src/AICenter.jsx`, `src/ai-center.css` | Zasebni AI centar |
| Forum | `src/Forum.jsx` | Forum |
| Stranice zajednice | `src/Pages.jsx` | Stranice |
| Događaji | `src/Events.jsx` | Događaji |
| Hrvatska pamti | `src/HrvatskaPamti.jsx`, `src/HrvatskaPamtiGrobnice.jsx`, `src/HrvatskaPamtiMjesto.jsx`, `src/HrvatskaPamtiMap.jsx`, `src/HrvatskaPamtiGrobniceMap.jsx` i pripadajući CSS | Memorijalni prikaz, mjesta i karte; izvori i podaci zahtijevaju zasebnu provjeru |
| Video arhiva | `src/PatriaSoulVideo.jsx`, `src/PatriaSoulVideo.css` | Video arhiva |
| Hrvatski Val | `src/HrvatskiVal.jsx`, `src/HrvatskiVal.css`, `hrvatski-val.html` | Audio/radio prikaz |
| Oprost | `src/HrvatskaOprost.jsx`, `src/HrvatskaOprost.css` | Sadržaj/modul oprosta |
| Značke baštine | `src/HeritageBadges.jsx`, `src/heritage-badges.css` | Prikaz znački |
| Globalni chat | `src/FloatingGlobalChat.jsx`, `src/FloatingGlobalChat.css` | Plutajući chat |
| Globalni player | `src/PersistentMusicPlayer.jsx`, `src/global-player-entry.jsx` | Glazbeni player |
| Zajednički izgled | `src/SiteChrome.jsx`, `src/SiteChrome.css`, `src/index.css`, `src/community-sections.css` | Zajednički okvir i stilovi |
| Supabase klijent | `src/lib/supabase.js` | Konfiguracija klijenta; ne otkriva koja je konfiguracija postavljena u produkciji |
| Mobilni hook | `src/hooks/use-mobile.js` | Detekcija mobilnog prikaza |

## 5. Kviz — vidljivi moduli iz stabla datoteka

- `kviz/src/App.jsx` — glavni prikaz kviza.
- `kviz/src/pages/CentarIgaraRijeci.jsx` — centar igara riječima.
- `kviz/src/pages/RijeciDomovine.jsx` — Riječi domovine.
- `kviz/src/pages/SpojiSlova.jsx` — Spoji slova.
- `kviz/src/pages/QuizPlayer.jsx` — igrač kviza.
- `kviz/src/pages/Pravilnik.jsx` — pravilnik.
- Pomoćne biblioteke: `admin.js`, `attempts.js`, `cityQuiz.js`, `community.js`, `dailyQuiz.js`, `mainQuiz.js`, `profile.js`, `progress.js`, `results.js`, `soundEffects.js`, `supabase.js`.

Popis datoteka ne potvrđuje da su svi načini igre dostupni, dovršeni ili ispravni.

## 6. Statičke HTML stranice u repozitoriju

- U korijenu: `index.html`, `video-arhiva.html` i `hrvatski-val.html` (video arhiva i Hrvatski Val navedeni su i kao zasebni Vite ulazi).
- U `public/`: `na-danasnji-dan.html`, `pravila-koristenja.html`, `pravila-zajednice.html`, `privatnost.html`, `tiktok.html`, `tiktok-hajdi.html`, `vjera-hrvata.html`, `vrijeme.html`.
- U `kviz/public/`: `about.html`, `contact.html`, `privacy.html`, `rules.html`, `terms.html`, te indeksne stranice za `brani-svoj-grad`, `dnevni-kviz`, `gradovi-hrvatske` i `hrvatski-kviz`.

Napomena: postojanje datoteke ne dokazuje da je dostupna na produkcijskoj domeni, povezana u navigaciji ili ažurna.

## 7. Build i provjere definirane u package.json

- `npm run build` — glavni Vite build i zatim `npm run build:quiz`.
- `npm run build:quiz` — zasebni build kviza.
- `npm run test:browser` — browser smoke test skripta.
- `npm run audit:hrvatska-pamti` — audit skripta za Hrvatska pamti.
- `npm run dev` i `npm run preview` — lokalni razvoj/pregled.

Ovim inventarom nisu izvršene naredbe, pa njihovi rezultati nisu potvrđeni.

## 8. Cloudflare Worker i objava

- `wrangler.jsonc` navodi `worker.js` kao Worker ulaz i `dist` kao direktorij statičkih resursa.
- API putanje `/api/*` imaju prioritet kroz `run_worker_first`.
- `not_found_handling: single-page-application` postavljen je na SPA fallback.
- Postojanje konfiguracije ne potvrđuje aktualnu produkcijsku objavu ni vrijednosti tajni/varijabli.

## 9. Poznate granice i otvorena pitanja

1. Ovo je statički pregled jednog commita, ne test rada u pregledniku.
2. Nisu provjerene sve uvjetne grane, skriveni administratorski prikazi ni korisničke uloge.
3. Nisu inventarizirani svi Supabase upiti, tablice, RPC funkcije, RLS politike i Storage bucketovi.
4. Nije potvrđeno koje se HTML stranice stvarno isporučuju u produkciji.
5. Nije potvrđena aktivna Cloudflare konfiguracija ni aktivni Supabase projekt.
6. Nisu provjereni vanjski zahtjevi, kolačići, localStorage/sessionStorage, analitika i mrežni prijenosi.
7. Nije provedena pravna procjena ni provjera licencnih uvjeta.

## 10. Sljedeći koraci

- Proširiti inventar svih ruta i linkova iz navigacije te potvrditi stvarno ponašanje.
- Pregledati `kviz/src/App.jsx` za točne putanje i stanja kviza.
- Inventarizirati Supabase tablice, RPC-je, Storage i sve pozive iz glavnog portala i kviza.
- Povezati funkcije s osobnim podacima i vanjskim servisima.
- Pokrenuti build i browser smoke test u CI ili lokalnom okruženju te zapisati stvarne rezultate.
- Usporediti statičke pravne stranice s aktivnim funkcijama i evidentirati potrebne stručne provjere.

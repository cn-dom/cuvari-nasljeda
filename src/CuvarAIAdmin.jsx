import { useEffect, useMemo, useState } from "react";
import { puter } from "@heyputer/puter.js";
import { supabase } from "./lib/supabase.js";
import { CUVAR_AI_PORTAL_KNOWLEDGE } from "./cuvar-ai-knowledge.js";
import {
  Activity, ArrowUpRight, BookOpen, BrainCircuit, CheckCircle2, ChevronRight, GitPullRequest,
  CircleHelp, ClipboardList, Clock3, Code2, FileText, Flag, Gauge, Globe2,
  LayoutDashboard, LockKeyhole, MessageSquare, Music2, Play, Plus, RefreshCw,
  ScrollText, Send, ShieldCheck, Sparkles, Users, X
} from "lucide-react";
import "./cuvar-ai-admin.css";

const OWNER_EMAIL = "patriasoul@protonmail.com";
const STORAGE_KEY = "patriasoul.cuvar-ai.tasks.v1";
const RULES = [
  "Radi isključivo za PatriaSoul – Čuvari nasljeđa i poštujući njegov identitet, urednički standard i ciljeve.",
  "Prije rada pregledaj postojeću implementaciju. Ne stvaraj duplikate funkcionalnosti i ne uklanjaj postojeće mogućnosti bez izričitog naloga.",
  "Odgovaraj i izrađuj sadržaj na hrvatskom jeziku, s ispravnim hrvatskim slovima i pravopisom.",
  "Ne izmišljaj povijesne činjenice, citate, izvore, osobe, događaje ni arhivske zapise. Razlikuj činjenice, tumačenja, predaje i svjedočanstva.",
  "Ne traži, ne prikazuj i ne spremaj lozinke, API ključeve, tokene, privatne poruke, osobne podatke ni skrivene administratorske podatke.",
  "Ne mijenjaj produkcijsku bazu, korisničke račune, uloge, rezultate kviza, bodove ili sigurnosne postavke bez posebne ovlasti i provjere.",
  "Svaki razvojni zadatak mora imati plan, procjenu rizika, provjeru postojećeg stanja, testove i izvještaj o rezultatu.",
  "Ne tvrdi da je kod izmijenjen, testiran ili objavljen ako se to stvarno nije dogodilo.",
  "Prednost imaju male, povratne promjene. Čuvaj postojeći dizajn, službeni logotip i funkcionalnosti portala.",
  "Ako nedostaju podaci, pristup ili ovlasti, jasno navedi prepreku i zatraži samo ono što je nužno.",
  "Prije svake nove funkcije procijeni utjecaj na privatnost, GDPR, kolačiće, autorska prava, djecu, moderiranje, pristupačnost i vanjske servise.",
  "Uvjeti korištenja, politika privatnosti i obavijest o kolačićima moraju odgovarati stvarnom ponašanju portala; dokument sam po sebi nije dokaz usklađenosti.",
  "Za pravne dvojbe, povredu podataka, zahtjeve korisnika i osjetljive moderatorske odluke označi potrebu za ljudskom/stručnom provjerom.",
  "Ne prihvaćaj dobavljačke uvjete, troškove, pretplate, nove prijenose podataka ni vanjske ovlasti u ime vlasnika.",
  "Vodi dokazivu evidenciju: što je pregledano, kada, iz kojih izvora, što je promijenjeno i koji testovi su prošli.",
  "Nikada sam sebi ne dodjeljuj ovlasti. Svako proširenje ovlasti mora biti zasebno odobreno, ograničeno i opozivo."
];
const AREAS = [
  { title: "Zid zajednice", desc: "Objave, komentari, profili, reakcije i obavijesti.", href: "/", icon: MessageSquare, group: "ZAJEDNICA", status: "Postojeći modul" },
  { title: "Članovi i grupe", desc: "Korisnički profili, članstvo, grupe i razgovori.", href: "/administracija.html", icon: Users, group: "ZAJEDNICA", status: "Postojeća administracija" },
  { title: "PatriaSoul kviz", desc: "Kvizovi, igre riječima, pitanja i rezultati.", href: "/kviz/", icon: BrainCircuit, group: "IGRE I ZNANJE", status: "Aktivno" },
  { title: "Hrvatska pamti", desc: "Memorijalni zapisi, mjesta sjećanja i registar.", href: "/hrvatska-pamti-grobnice.html", icon: Flag, group: "DOMOVINA", status: "Aktivno" },
  { title: "Forum i događaji", desc: "Teme, razgovori, javne stranice i događaji.", href: "/forum.html", icon: ClipboardList, group: "ZAJEDNICA", status: "Postojeći moduli" },
  { title: "Kultura i vjera", desc: "Obrazovni sadržaji, baština i dnevne teme.", href: "/vjera-hrvata.html", icon: BookOpen, group: "SADRŽAJ", status: "Sadržaj portala" },
  { title: "Mediji", desc: "Video arhiva, Hrvatski Val i povezani sadržaji.", href: "/video-arhiva.html", icon: Music2, group: "MEDIJI", status: "Postojeći moduli" },
  { title: "AI centar", desc: "Postojeći Puter AI vodič i alati za učenje.", href: "/ai-centar.html", icon: Sparkles, group: "UMJETNA INTELIGENCIJA", status: "Puter integriran" }
];

function readTasks() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}
function formatDate(value) {
  try { return new Date(value).toLocaleString("hr-HR", { dateStyle: "medium", timeStyle: "short" }); }
  catch { return "—"; }
}
function getReplyText(reply) {
  const value = reply?.message?.content ?? reply?.text ?? reply?.content ?? reply;
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(part => part?.text || "").filter(Boolean).join("\n");
  return String(value ?? "AI nije vratio tekst.");
}

async function requestGithub(session, action, payload = {}) {
  if (!session?.access_token) throw new Error("Prijavi se vlasničkim računom prije povezivanja GitHuba.");
  const method = action === "status" ? "GET" : "POST";
  const response = await fetch("/api/cuvar-ai/github", {
    method,
    headers: {
      Authorization: "Bearer " + session.access_token,
      ...(method === "POST" ? { "Content-Type": "application/json" } : {})
    },
    ...(method === "POST" ? { body: JSON.stringify({ action, ...payload }) } : {})
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "GitHub zahtjev nije uspio.");
  return result;
}

export default function CuvarAIAdmin() {
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [tab, setTab] = useState("overview");
  const [tasks, setTasks] = useState(readTasks);
  const [taskText, setTaskText] = useState("");
  const [busy, setBusy] = useState(false);
  const [aiStatus, setAiStatus] = useState("Čeka prvi poziv");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedTask, setSelectedTask] = useState(null);
  const [ruleOpen, setRuleOpen] = useState(false);
  const [ruleAcknowledged, setRuleAcknowledged] = useState(true);
  const [githubStatus, setGithubStatus] = useState(null);
  const [githubBusy, setGithubBusy] = useState(false);
  const [githubError, setGithubError] = useState("");
  const [githubNotice, setGithubNotice] = useState("");
  const [githubBranch, setGithubBranch] = useState("cuvar-ai/portal-ui-test");
  const [githubPath, setGithubPath] = useState("README.md");
  const [githubContent, setGithubContent] = useState("");
  const [githubCommitMessage, setGithubCommitMessage] = useState("Čuvar AI: ažuriranje datoteke");
  const [githubPrTitle, setGithubPrTitle] = useState("Čuvar AI: prijedlog izmjena");
  const [githubPrDescription, setGithubPrDescription] = useState("Prijedlog izmjena izrađen kroz upravljački centar Čuvar AI.");
  const isOwner = (session?.user?.email || "").trim().toLowerCase() === OWNER_EMAIL;

  useEffect(() => {
    if (!supabase) { setAuthReady(true); return undefined; }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data?.session ?? null);
      setAuthReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); } catch { setNotice("Preglednik nije dopustio spremanje lokalne evidencije zadataka."); }
  }, [tasks]);

  async function githubAction(action, payload = {}) {
    setGithubBusy(true);
    setGithubError("");
    setGithubNotice("");
    try {
      const result = await requestGithub(session, action, payload);
      if (action === "status") {
        setGithubStatus(result);
        setGithubNotice("GitHub je povezan. Učitani su podaci repozitorija.");
      } else if (action === "create_branch") {
        setGithubNotice("Razvojna grana je stvorena: " + result.branch);
      } else if (action === "get_file") {
        setGithubContent(result.content || "");
        setGithubNotice("Datoteka je učitana: " + result.path);
      } else if (action === "write_file") {
        setGithubNotice("Datoteka je spremljena na granu " + result.branch + ". Commit: " + (result.commit || "potvrđen"));
      } else if (action === "create_pr") {
        setGithubNotice("Draft PR #" + result.number + " je otvoren: " + result.url);
      }
      return result;
    } catch (err) {
      setGithubError(err?.message || "GitHub veza trenutačno nije dostupna.");
      return null;
    } finally {
      setGithubBusy(false);
    }
  }

  useEffect(() => {
    if (isOwner && session?.access_token && !githubStatus && !githubBusy) {
      githubAction("status");
    }
  }, [isOwner, session?.access_token]);

  const counts = useMemo(() => ({
    total: tasks.length,
    planned: tasks.filter(task => task.status === "plan").length,
    approved: tasks.filter(task => task.status === "approved").length,
    done: tasks.filter(task => task.status === "done").length
  }), [tasks]);
  const weeklyActivity = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - (6 - index));
    const next = new Date(day);
    next.setDate(next.getDate() + 1);
    return { label: day.toLocaleDateString("hr-HR", { weekday: "short" }), value: tasks.filter(task => {
      const created = new Date(task.createdAt);
      return created >= day && created < next;
    }).length };
  }), [tasks]);
  const activityMax = Math.max(1, ...weeklyActivity.map(day => day.value));

  async function createTask(event) {
    event.preventDefault();
    const clean = taskText.trim();
    if (!clean || busy) return;
    if (!ruleAcknowledged) { setError("Prije zadavanja zadatka potvrdi da Čuvar AI mora poštovati pravilnik."); return; }
    setBusy(true); setError(""); setNotice("");
    const task = { id: Date.now().toString(36), title: clean.slice(0, 100), request: clean, status: "working", createdAt: new Date().toISOString(), plan: "", report: "" };
    setTasks(current => [task, ...current]);
    setTaskText("");
    try {
      const system = [
        "Ti si Čuvar AI, razvojni i urednički suradnik portala PatriaSoul – Čuvari nasljeđa.",
        "Odgovaraj na hrvatskom jeziku. Poznaješ identitet, arhitekturu, module, urednička pravila i sigurnosne granice iz priložene trajne baze znanja.",
        "Baza znanja je početni kontekst, a ne dokaz trenutačnog stanja svakog modula. Za svaku konkretnu izmjenu moraš tražiti provjeru stvarnih datoteka, referenci i testova. Ne pretpostavljaj da je opisani modul potpuno dovršen.",
        "Obvezni pravilnik: " + RULES.map((rule, index) => (index + 1) + ". " + rule).join("\n"),
        "Prije analize aplikacija pokušava učitati indeks tekstualnih datoteka s GitHub main i odabrane relevantne datoteke. To nije cijeli repozitorij niti izvršavanje npm naredbi. U kontekstu smiješ tvrditi da si pregledao samo datoteke koje su izričito učitane; nemoj tvrditi da si promijenio kod, pokrenuo test ili objavio aplikaciju ako to nije stvarno potvrđeno.",
        "Kada nemaš dokaz, jasno napiši 'nije potvrđeno' i navedi koju datoteku ili provjeru treba pregledati.",
        "Za svaki zadatak vrati: 1) cilj i razumijevanje, 2) što već znamo iz baze znanja, 3) koje konkretne datoteke/module treba pregledati, 4) plan provedbe, 5) rizike i zaštitu postojećih funkcija, 6) testove i kriterije prihvata, 7) što zahtijeva odobrenje vlasnika. Budi konkretan i ne širi opseg."
      ].join("\n\n");
      let repositoryContext = "";
      try {
        const index = await requestGithub(session, "list_files", { branch: "main" });
        const terms = clean.toLocaleLowerCase("hr").split(/[^a-z0-9čćžšđ]+/i).filter(word => word.length > 3);
        const scored = index.files.map(file => {
          const path = file.path.toLocaleLowerCase("hr");
          const score = terms.reduce((sum, term) => sum + (path.includes(term) ? 3 : 0), 0);
          const priority = /(^|\/)(src|kviz|public)\//.test(path) ? 1 : 0;
          return { ...file, score, priority };
        }).sort((left, right) => right.score - left.score || right.priority - left.priority || left.path.localeCompare(right.path));
        const selected = scored.filter(file => file.score > 0).slice(0, 7);
        const fallback = ["package.json", "src/main.jsx", "src/App.jsx", "src/CuvarAIAdmin.jsx", "worker.js"];
        for (const path of fallback) {
          if (selected.length >= 5) break;
          const file = index.files.find(item => item.path === path);
          if (file && !selected.some(item => item.path === path)) selected.push(file);
        }
        let remaining = 42000;
        const inspected = [];
        for (const file of selected) {
          if (remaining <= 0) break;
          const result = await requestGithub(session, "read_file", { branch: "main", path: file.path });
          const content = String(result.content || "").slice(0, Math.min(12000, remaining));
          if (!content) continue;
          inspected.push("### " + file.path + "\n" + content);
          remaining -= content.length;
        }
        repositoryContext = "STVARNO UČITANE DATOTEKE S GITHUB MAIN (samo za čitanje; ne predstavlja cijeli repozitorij):\n" +
          "Indeks: " + index.total + " tekstualnih datoteka. Učitano: " + inspected.length + ".\n\n" + inspected.join("\n\n");
      } catch (inspectionError) {
        repositoryContext = "GitHub pregled nije uspio: " + (inspectionError?.message || "nepoznata pogreška") + ". Nemoj tvrditi da si pregledao kod; navedi da analiza koristi samo bazu znanja.";
      }
      const context = "TRAJNA BAZA ZNANJA PORTALA:\n" + CUVAR_AI_PORTAL_KNOWLEDGE +
        "\n\nREGISTAR ADMINISTRATORSKIH CJELINA:\n" +
        AREAS.map(area => "- " + area.title + ": " + area.desc + " (putanja " + area.href + ")").join("\n") +
        "\n\n" + repositoryContext;
      const reply = await puter.ai.chat([
        { role: "system", content: system + "\n\n" + context },
        { role: "user", content: clean }
      ]);
      const plan = getReplyText(reply);
      setTasks(current => current.map(item => item.id === task.id ? { ...item, status: "plan", plan, updatedAt: new Date().toISOString() } : item));
      setAiStatus("Puter AI odgovorio");
      setSelectedTask({ ...task, status: "plan", plan });
      setNotice("Čuvar AI izradio je plan. Nije mijenjao kod ni produkcijsku stranicu.");
    } catch (err) {
      setTasks(current => current.map(item => item.id === task.id ? { ...item, status: "error", report: err?.message || "Puter AI trenutačno nije dostupan." } : item));
      setAiStatus("Nedostupan");
      setError("Puter AI nije dovršio analizu zadatka. Provjeri Puter prijavu i pokušaj ponovno. " + (err?.message || ""));
    } finally { setBusy(false); }
  }

  function updateTaskStatus(id, status) {
    setTasks(current => current.map(item => item.id === id ? { ...item, status, updatedAt: new Date().toISOString() } : item));
    setSelectedTask(current => current?.id === id ? { ...current, status } : current);
  }
  function deleteTask(id) {
    if (!window.confirm("Ukloniti ovaj zadatak iz lokalne evidencije?")) return;
    setTasks(current => current.filter(item => item.id !== id));
    setSelectedTask(current => current?.id === id ? null : current);
  }

  if (!authReady) return <main className="cuvar-admin-loading">Provjeravam vlasnički pristup…</main>;
  if (!isOwner) return <main className="cuvar-admin-denied"><LockKeyhole size={34}/><span>PATRiASOUL · SIGURNOST</span><h1>Pristup ograničen</h1><p>Čuvar AI upravljački centar dostupan je samo vlasniku portala.</p><a href="/administracija.html">Otvori postojeću administraciju</a><a href="/">Povratak na portal</a></main>;

  const navigation = [
    { id: "overview", label: "Pregled portala", icon: LayoutDashboard },
    { id: "tasks", label: "Zadaci Čuvara AI", icon: ClipboardList },
    { id: "portal", label: "Cijeli portal", icon: Globe2 },
    { id: "rules", label: "Pravilnik AI-ja", icon: ScrollText },
    { id: "activity", label: "Aktivnosti", icon: Activity },
    { id: "github", label: "GitHub razvoj", icon: Code2 },
    { id: "governance", label: "Odgovornost i usklađenost", icon: ShieldCheck }
  ];
  const NavIcon = navigation.find(item => item.id === tab)?.icon || LayoutDashboard;

  return <main className="cuvar-admin">
    <aside className="cuvar-sidebar">
      <a className="cuvar-brand" href="/"><img src="/assets/images/1000000982.png" alt=""/><span><strong>PatriaSoul</strong><small>ČUVARI NASLJEĐA</small></span></a>
      <div className="cuvar-agent-card"><span className="cuvar-agent-orb"><BrainCircuit size={22}/></span><div><strong>Čuvar AI</strong><small>PORTALNI SURADNIK</small></div><i className="cuvar-online-dot"/></div>
      <nav className="cuvar-nav" aria-label="Upravljački izbornik">
        <small>UPRAVLJANJE</small>
        {navigation.map(item => { const Icon = item.icon; return <button key={item.id} className={tab === item.id ? "active" : ""} type="button" onClick={() => setTab(item.id)}><Icon size={17}/><span>{item.label}</span><ChevronRight size={14}/></button>; })}
      </nav>
      <div className="cuvar-sidebar-bottom"><ShieldCheck size={17}/><span>Vlasnički pristup<br/><strong>Sigurnosni način rada</strong></span></div>
      <a className="cuvar-sidebar-back" href="/">← Natrag na portal</a>
    </aside>
    <section className="cuvar-main">
      <header className="cuvar-topbar"><div className="cuvar-top-title"><span className="cuvar-kicker">PATRiASOUL / EXECUTIVE OVERVIEW</span><h1>{navigation.find(item => item.id === tab)?.label || "Pregled portala"}</h1></div><div className="cuvar-top-actions"><span className="cuvar-search"><CircleHelp size={15}/> Upravljački centar <kbd>⌘ K</kbd></span><span className="cuvar-ai-status"><i/> {aiStatus}</span><a href="/administracija.html">Administracija <ArrowUpRight size={14}/></a></div></header>
      {error && <div className="cuvar-alert error" role="alert">{error}<button type="button" onClick={() => setError("")}><X size={15}/></button></div>}
      {notice && <div className="cuvar-alert success" role="status"><CheckCircle2 size={16}/>{notice}<button type="button" onClick={() => setNotice("")}><X size={15}/></button></div>}

      {tab === "overview" && <>
        <section className="cuvar-welcome"><div><span className="cuvar-kicker">PREGLED SUSTAVA · LIVE WORKSPACE</span><h2>Dobro došao u upravljački centar.</h2><p>Nadzorna ploča za razvoj, sadržaj i rad Čuvara AI. Prati stvarne zadatke spremljene na ovom uređaju i upravljaj cjelinama portala.</p></div><span className="cuvar-welcome-mark"><BrainCircuit size={54}/></span></section>
        <div className="cuvar-stat-grid">
          <article><span><Globe2 size={18}/></span><strong>{AREAS.length}</strong><small>Portalnih cjelina</small></article>
          <article><span><ClipboardList size={18}/></span><strong>{counts.total}</strong><small>Ukupno zadataka</small></article>
          <article><span><Clock3 size={18}/></span><strong>{counts.planned}</strong><small>Planova za pregled</small></article>
          <article><span><CheckCircle2 size={18}/></span><strong>{counts.done}</strong><small>Označeno dovršenim</small></article>
        </div>
        <div className="cuvar-content-grid">
          <section className="cuvar-panel cuvar-quick-task"><div className="cuvar-panel-heading"><div><span className="cuvar-kicker">ZADAJ POSAO</span><h2>Novi zadatak za Čuvara AI</h2></div><Sparkles size={20}/></div><form onSubmit={createTask}><textarea value={taskText} onChange={event => setTaskText(event.target.value)} rows={4} maxLength={3000} placeholder="Primjer: Pregledaj igru Spoji slova, pronađi nedostatke i predloži poboljšanja bez mijenjanja postojećih pravila."/><div><small>{taskText.length}/3000 znakova · Puter AI izrađuje plan</small><button type="submit" disabled={busy || !taskText.trim()}>{busy ? <RefreshCw className="cuvar-spin" size={16}/> : <Send size={16}/>} {busy ? "Analiziram zadatak…" : "Pošalji Čuvaru AI"}</button></div></form><label className="cuvar-rule-check"><input type="checkbox" checked={ruleAcknowledged} onChange={event => setRuleAcknowledged(event.target.checked)}/> Čuvar AI mora poštovati trajni pravilnik pri ovom zadatku.</label></section>
          <section className="cuvar-panel cuvar-task-summary"><div className="cuvar-panel-heading"><div><span className="cuvar-kicker">RADNI TOK</span><h2>Pregled zadataka</h2></div><button type="button" onClick={() => setTab("tasks")}>Svi zadaci <ChevronRight size={15}/></button></div>{tasks.slice(0,4).length ? tasks.slice(0,4).map(task => <button className="cuvar-task-row" key={task.id} type="button" onClick={() => { setSelectedTask(task); setTab("tasks"); }}><span className="cuvar-task-icon"><FileText size={16}/></span><span><strong>{task.title}</strong><small>{formatDate(task.createdAt)}</small></span><em className={"status-" + task.status}>{task.status === "plan" ? "Plan spreman" : task.status === "error" ? "Greška" : task.status === "done" ? "Dovršeno" : task.status === "approved" ? "Odobreno" : "U tijeku"}</em></button>) : <p className="cuvar-empty">Još nema zadataka. Zadaj prvi posao Čuvaru AI.</p>}</section>
        </div>
        <section className="cuvar-panel"><div className="cuvar-panel-heading"><div><span className="cuvar-kicker">KARTE PORTALA</span><h2>Područja koja nadziremo</h2></div><button type="button" onClick={() => setTab("portal")}>Cijeli portal <ChevronRight size={15}/></button></div><div className="cuvar-area-grid">{AREAS.slice(0,4).map(area => { const Icon = area.icon; return <a className="cuvar-area-card" key={area.title} href={area.href}><span><Icon size={19}/></span><strong>{area.title}</strong><small>{area.desc}</small><em>{area.status}<ArrowUpRight size={13}/></em></a>; })}</div></section>
      </>}

      {tab === "tasks" && <div className="cuvar-content-grid task-view"><section className="cuvar-panel"><div className="cuvar-panel-heading"><div><span className="cuvar-kicker">ZADATAK I PLAN</span><h2>{selectedTask?.title || "Svi zadaci"}</h2></div><ClipboardList size={20}/></div>{selectedTask ? <><div className="cuvar-task-meta"><span>{formatDate(selectedTask.createdAt)}</span><em className={"status-" + selectedTask.status}>{selectedTask.status === "plan" ? "Plan spreman" : selectedTask.status === "error" ? "Greška" : selectedTask.status === "done" ? "Dovršeno" : selectedTask.status === "approved" ? "Odobreno" : "U tijeku"}</em></div><p className="cuvar-request"><strong>Izvorna uputa:</strong><br/>{selectedTask.request}</p>{selectedTask.plan && <div className="cuvar-ai-plan"><h3><Sparkles size={16}/> Plan Čuvara AI</h3><pre>{selectedTask.plan}</pre></div>}{selectedTask.report && <p className="cuvar-empty">{selectedTask.report}</p>}<div className="cuvar-task-actions"><button type="button" onClick={() => updateTaskStatus(selectedTask.id, "approved")}>Odobri plan</button><button type="button" onClick={() => updateTaskStatus(selectedTask.id, "done")}>Označi dovršenim</button><button className="muted" type="button" onClick={() => setSelectedTask(null)}>Zatvori detalje</button></div></> : <p className="cuvar-empty">Odaberi zadatak s popisa da vidiš plan i promijeniš njegov status.</p>}</section><section className="cuvar-panel"><div className="cuvar-panel-heading"><div><span className="cuvar-kicker">EVIDENCIJA</span><h2>Radni red</h2></div><span>{tasks.length}</span></div>{tasks.length ? tasks.map(task => <div className="cuvar-task-list-item" key={task.id}><button type="button" onClick={() => setSelectedTask(task)}><strong>{task.title}</strong><small>{formatDate(task.createdAt)}</small></button><button className="cuvar-remove-task" type="button" aria-label="Ukloni zadatak" onClick={() => deleteTask(task.id)}><X size={14}/></button></div>) : <p className="cuvar-empty">Evidencija je prazna.</p>}</section></div>}

      {tab === "portal" && <section className="cuvar-panel"><div className="cuvar-panel-heading"><div><span className="cuvar-kicker">KARTA SUSTAVA</span><h2>Sve cjeline PatriaSoula</h2><p>Pregled postojećih dijelova portala i izravni ulazi. Ovdje zasad nema automatskog uređivanja podataka.</p></div><Globe2 size={22}/></div><div className="cuvar-area-grid full">{AREAS.map(area => { const Icon = area.icon; return <a className="cuvar-area-card" key={area.title} href={area.href}><span><Icon size={19}/></span><strong>{area.title}</strong><small>{area.desc}</small><em>{area.group} · {area.status}<ArrowUpRight size={13}/></em></a>; })}</div><div className="cuvar-link-row"><a href="/administracija.html">Otvori administratorske alate zajednice <ArrowUpRight size={14}/></a><a href="/ai-centar.html">Otvori postojeći Puter AI centar <ArrowUpRight size={14}/></a></div></section>}

      {tab === "governance" && <>
        <section className="cuvar-welcome"><div><span className="cuvar-kicker">NADZOR PORTALA · PRAVILA I ODGOVORNOST</span><h2>Centar za odgovornost PatriaSoula</h2><p>Čuvar AI mora pratiti stvarne funkcije portala, podatke, dokumente i vanjske servise. Oznaka „nije provjereno” znači da još nema dovoljno dokaza za zaključak.</p></div><span className="cuvar-welcome-mark"><ShieldCheck size={48}/></span></section>
        <div className="cuvar-stat-grid">
          <article><span><ShieldCheck size={18}/></span><strong>10</strong><small>Područja nadzora</small></article>
          <article><span><FileText size={18}/></span><strong>4</strong><small>Trajna dokumenta</small></article>
          <article><span><LockKeyhole size={18}/></span><strong>0</strong><small>Potvrđenih audita u ovom centru</small></article>
          <article><span><Flag size={18}/></span><strong>1</strong><small>Početni registar</small></article>
        </div>
        <section className="cuvar-panel">
          <div className="cuvar-panel-heading"><div><span className="cuvar-kicker">OBVEZNA PODRUČJA</span><h2>Što Čuvar AI mora redovito provjeravati</h2><p>Ovo su područja nadzora, a ne tvrdnja da su provedene provjere ili da je portal usklađen.</p></div><ShieldCheck size={22}/></div>
          <div className="cuvar-area-grid full">
            {[
              ["Privatnost i GDPR","Podaci, svrhe, pravne osnove, rokovi čuvanja, prava korisnika i izvršitelji obrade."],
              ["Uvjeti korištenja","Stvarna pravila računa, objava, moderiranja, suspenzije, žalbi i korisničkog sadržaja."],
              ["Kolačići i praćenje","Kolačići, lokalna pohrana, analitika, ugrađeni sadržaji i stvarni mrežni zahtjevi."],
              ["Autorska prava","Izvori, licence, dopuštenja, atribucije i prava na korisnički sadržaj."],
              ["Sigurnost","Prijava, autorizacija, RLS, API-ji, upload, tajne, ranjivosti i sigurnosne kopije."],
              ["Djeca i ranjivi korisnici","Dobna pravila, privatnost profila, poruke, fotografije, prijave i zaštita korisnika."],
              ["Zajednica i moderiranje","Prijave, blokiranje, uklanjanje sadržaja, žalbe i ljudska eskalacija."],
              ["Vanjski servisi","Cloudflare, Supabase, GitHub, Puter AI i ostali servisi: podaci, uvjeti, troškovi i ovlasti."],
              ["Pristupačnost","Navigacija tipkovnicom, kontrast, semantika, čitači zaslona i primjenjivi zahtjevi."],
              ["Sadržaj i memorijalni zapisi","Provjerljivi izvori, točnost, osjetljivi podaci živih osoba i postupak ispravka."]
            ].map(([title,desc]) => <article className="cuvar-area-card" key={title}><span><ShieldCheck size={19}/></span><strong>{title}</strong><small>{desc}</small><em>NIJE PROVJERENO</em></article>)}
          </div>
        </section>
        <section className="cuvar-panel">
          <div className="cuvar-panel-heading"><div><span className="cuvar-kicker">TRAJNI DOKUMENTI</span><h2>Pravilnik i projektna evidencija</h2><p>Dokumenti su početni okvir. Njihov sadržaj mora se usporediti sa stvarnim kodom, postavkama i pravnim izvorima.</p></div><BookOpen size={22}/></div>
          <div className="cuvar-activity-list">
            {[
              ["Temeljni pravilnik Čuvara AI","docs/CUVAR-AI-PRAVILNIK.md"],
              ["Projektni plan i mjerila pouzdanosti","docs/CUVAR-AI-PROJEKTNI-PLAN.md"],
              ["Backlog i kriteriji dovršetka","docs/CUVAR-AI-BACKLOG.md"],
              ["Registar pravnih i privatnosnih obveza","docs/CUVAR-AI-USKLADENOST.md"]
            ].map(([title,path]) => <article key={path}><span><FileText size={16}/></span><div><strong>{title}</strong><small>{path}</small></div><a href={"https://github.com/cn-dom/cuvari-nasljeda/blob/cuvar-ai/repository-inspector/"+path} target="_blank" rel="noreferrer">Otvori dokument <ArrowUpRight size={13}/></a></article>)}
          </div>
          <div className="cuvar-rule-note"><LockKeyhole size={17}/><p>Pravni status ne može se potvrditi samo automatskim pregledom. Složene pravne procjene, incidenti, zahtjevi korisnika i promjene obrade podataka moraju biti označeni za odgovornu ljudsku ili stručnu provjeru.</p></div>
        </section>
      </>}

      {tab === "github" && <div className="cuvar-github-workspace">
        <section className="cuvar-panel">
          <div className="cuvar-panel-heading">
            <div><span className="cuvar-kicker">SIGURNA RAZVOJNA VEZA</span><h2>GitHub · cn-dom/cuvari-nasljeda</h2><p>GitHub token ostaje na Cloudflare Workeru. Preglednik šalje samo tvoju Supabase prijavnu sesiju.</p></div>
            <button type="button" disabled={githubBusy} onClick={() => githubAction("status")}><RefreshCw size={14} className={githubBusy ? "cuvar-spin" : ""}/> Osvježi vezu</button>
          </div>
          <div className="cuvar-github-status">
            <span className={githubStatus?.connected ? "connected" : "disconnected"}><i/>{githubStatus?.connected ? "Povezano" : "Čeka provjeru veze"}</span>
            <span>Glavna grana: <strong>{githubStatus?.defaultBranch || "—"}</strong></span>
            <span>Posljednja provjera: <strong>{(githubStatus?.checkedAt ? formatDate(githubStatus.checkedAt) : "—")}</strong></span>
          </div>
          {githubStatus?.latestCommit && <div className="cuvar-github-commit"><strong>Posljednji commit na main</strong><span>{githubStatus.latestCommit.message}</span><small>{githubStatus.latestCommit.sha?.slice(0, 10)} · {formatDate(githubStatus.latestCommit.date)}</small></div>}
          {githubError && <div className="cuvar-alert error" role="alert">{githubError}</div>}
          {githubNotice && <div className="cuvar-alert success" role="status">{githubNotice}</div>}
        </section>

        <section className="cuvar-panel">
          <div className="cuvar-panel-heading"><div><span className="cuvar-kicker">KORAK 1</span><h2>Stvori sigurnu razvojnu granu</h2><p>Sve promjene idu na granu cuvar-ai/*, nikada izravno na main.</p></div><Code2 size={20}/></div>
          <label className="cuvar-github-field">Naziv grane<input value={githubBranch} onChange={event => setGithubBranch(event.target.value)} placeholder="cuvar-ai/moj-zadatak"/></label>
          <div className="cuvar-github-actions"><button type="button" disabled={githubBusy || !githubBranch.trim()} onClick={() => githubAction("create_branch", { branch: githubBranch.trim() })}>{githubBusy ? "Radim…" : "Stvori granu iz main"}</button></div>
        </section>

        <section className="cuvar-panel">
          <div className="cuvar-panel-heading"><div><span className="cuvar-kicker">KORAK 2</span><h2>Čitaj i uređuj datoteku</h2><p>Učitaj postojeću tekstualnu datoteku s odabrane razvojne grane. Spremanje stvara Git commit na toj grani.</p></div><FileText size={20}/></div>
          <div className="cuvar-github-two">
            <label className="cuvar-github-field">Putanja datoteke<input value={githubPath} onChange={event => setGithubPath(event.target.value)} placeholder="src/primjer.js"/></label>
            <label className="cuvar-github-field">Poruka commita<input value={githubCommitMessage} onChange={event => setGithubCommitMessage(event.target.value)} maxLength={160}/></label>
          </div>
          <div className="cuvar-github-actions"><button type="button" className="secondary" disabled={githubBusy || !githubPath.trim()} onClick={() => githubAction("get_file", { branch: githubBranch.trim(), path: githubPath.trim() })}>Učitaj datoteku</button></div>
          <label className="cuvar-github-field cuvar-github-editor">Sadržaj datoteke<textarea value={githubContent} onChange={event => setGithubContent(event.target.value)} rows={13} maxLength={200000} placeholder="Ovdje će se prikazati učitani sadržaj datoteke…"/></label>
          <div className="cuvar-github-actions"><button type="button" disabled={githubBusy || !githubContent || !githubPath.trim() || !githubCommitMessage.trim()} onClick={() => githubAction("write_file", { branch: githubBranch.trim(), path: githubPath.trim(), content: githubContent, message: githubCommitMessage.trim() })}>Spremi na razvojnu granu</button></div>
        </section>

        <section className="cuvar-panel">
          <div className="cuvar-panel-heading"><div><span className="cuvar-kicker">KORAK 3</span><h2>Otvori prijedlog za pregled</h2><p>Čuvar AI može otvoriti samo draft PR prema main. Spajanje i objava nisu dostupni kroz ovaj alat.</p></div><GitPullRequest size={20}/></div>
          <label className="cuvar-github-field">Naslov PR-a<input value={githubPrTitle} onChange={event => setGithubPrTitle(event.target.value)} maxLength={180}/></label>
          <label className="cuvar-github-field">Opis promjena<textarea value={githubPrDescription} onChange={event => setGithubPrDescription(event.target.value)} rows={4} maxLength={12000}/></label>
          <div className="cuvar-github-actions"><button type="button" disabled={githubBusy || !githubBranch.trim() || !githubPrTitle.trim()} onClick={() => githubAction("create_pr", { branch: githubBranch.trim(), title: githubPrTitle.trim(), description: githubPrDescription })}>Otvori draft Pull Request</button></div>
        </section>

        <section className="cuvar-panel">
          <div className="cuvar-panel-heading"><div><span className="cuvar-kicker">STATUS CI PROVJERA</span><h2>Posljednji GitHub Actions rezultati</h2></div><Activity size={20}/></div>
          {githubStatus?.workflowNotice && <p className="cuvar-github-permission-note">{githubStatus.workflowNotice}</p>}
          {githubStatus?.workflows?.length ? githubStatus.workflows.map((run, index) => <div className="cuvar-github-run" key={run.url || index}><span><strong>{run.name}</strong><small>{formatDate(run.updatedAt)}</small></span><em className={"status-" + (run.conclusion === "success" ? "done" : run.status === "in_progress" ? "working" : "error")}>{run.conclusion || run.status}</em><a href={run.url} target="_blank" rel="noreferrer">Otvori <ArrowUpRight size={13}/></a></div>) : <p className="cuvar-empty">Nema učitanih rezultata. Osvježi GitHub vezu.</p>}
        </section>
        <p className="cuvar-github-footnote"><ShieldCheck size={15}/> Čuvar AI sada može sigurno pregledati indeks tekstualnih datoteka i učitati odabrane izvore s main za svaku analizu. Čitanje je ograničeno; promjene se i dalje rade samo na grani cuvar-ai/*, kroz draft PR, uz tvoje odobrenje za spajanje i objavu.</p>
      </div>}

      {tab === "rules" && <section className="cuvar-panel"><div className="cuvar-panel-heading"><div><span className="cuvar-kicker">TRAJNA TEMELJNA PRAVILA</span><h2>Pravilnik Čuvara AI</h2><p>Pravila se uključuju u svaku analizu zadatka. Ovo je početna verzija pravilnika u aplikaciji.</p></div><ShieldCheck size={22}/></div><ol className="cuvar-rules-list">{RULES.map((rule,index) => <li key={index}><span>{String(index+1).padStart(2,"0")}</span>{rule}</li>)}</ol><div className="cuvar-rule-note"><LockKeyhole size={17}/><p>Pravilnik je trenutno ugrađen u aplikaciju kao početna verzija. Promjene pravilnika u budućnosti moraju biti verzionirane i odobrene od vlasnika. Sam tekst pravilnika nije zamjena za tehničke dozvole i sigurnosne kontrole.</p></div></section>}

      {tab === "activity" && <section className="cuvar-panel"><div className="cuvar-panel-heading"><div><span className="cuvar-kicker">ZAPIS RADA</span><h2>Aktivnosti Čuvara AI</h2><p>Ovaj popis prikazuje lokalno spremljene zadatke na ovom uređaju.</p></div><Activity size={22}/></div>{tasks.length ? <div className="cuvar-activity-list">{tasks.map(task => <article key={task.id}><span><Clock3 size={16}/></span><div><strong>{task.title}</strong><small>{formatDate(task.createdAt)} · {task.status}</small></div></article>)}</div> : <p className="cuvar-empty">Još nema zabilježenih aktivnosti.</p>}</section>}
      <footer className="cuvar-footer"><span>PatriaSoul · Čuvari nasljeđa</span><span>Čuvar AI · Upravljački centar · Verzija 0.1</span></footer>
    </section>
  </main>;
}

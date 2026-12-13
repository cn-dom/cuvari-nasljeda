import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Lightbulb, RotateCcw, Shuffle, Trophy } from "lucide-react";

const WORDS = [
  { word: "DOM", clue: "Mjesto u kojem živimo i osjećamo pripadnost.", difficulty: "Lako" },
  { word: "MORE", clue: "Velika slana vodena površina uz hrvatsku obalu.", difficulty: "Lako" },
  { word: "SINJ", clue: "Grad poznat po viteškoj igri Alki.", difficulty: "Lako" },
  { word: "SAVA", clue: "Rijeka koja protječe kroz Zagreb.", difficulty: "Lako" },
  { word: "ALKA", clue: "Viteško natjecanje koje se održava u Sinju.", difficulty: "Srednje" },
  { word: "KRALJ", clue: "Vladar kraljevstva; primjerice Tomislav.", difficulty: "Srednje" },
  { word: "PLETER", clue: "Prepoznatljiv starohrvatski ukrasni motiv.", difficulty: "Srednje" },
  { word: "OBITELJ", clue: "Zajednica roditelja i djece, temelj doma.", difficulty: "Srednje" },
  { word: "VUKOVAR", clue: "Grad heroj na Dunavu, simbol stradanja i otpora.", difficulty: "Srednje" },
  { word: "DUBROVNIK", clue: "Povijesni grad na jugu Hrvatske, poznat kao Grad pod Srđem.", difficulty: "Teško" },
  { word: "BAŠĆANSKA", clue: "Ploča iz 11. stoljeća, jedan od najvažnijih hrvatskih spomenika pismenosti.", difficulty: "Teško" },
  { word: "GLAGOLJICA", clue: "Najstarije slavensko pismo koje je snažno obilježilo hrvatsku kulturnu baštinu.", difficulty: "Teško" }
];

const normalize = value => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleUpperCase("hr").replace(/Đ/g, "D");
const shuffle = items => [...items].sort(() => Math.random() - 0.5);

function Frame({ children }) {
  return <section className="mx-auto max-w-3xl rounded-3xl border border-amber-200/20 bg-gradient-to-b from-[#102d4a] via-[#0b1d32] to-[#071426] p-4 text-white shadow-2xl sm:p-6">{children}</section>;
}

export default function SpojiSlova({ onBack }) {
  const [round, setRound] = useState(0);
  const [selected, setSelected] = useState([]);
  const [solved, setSolved] = useState(false);
  const [message, setMessage] = useState("Poveži sva slova pravilnim redoslijedom i otkrij riječ.");
  const [points, setPoints] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(() => {
    try { return Number(window.localStorage.getItem("patriasoul-spoji-correct") || 0); } catch { return 0; }
  });
  const [guardianBonuses, setGuardianBonuses] = useState(() => {
    try { return Number(window.localStorage.getItem("patriasoul-cuvarov-bonus") || 0); } catch { return 0; }
  });
  const [hint, setHint] = useState(false);
  const [shuffleKey, setShuffleKey] = useState(0);
  const pointerActive = useRef(false);
  const activePointerId = useRef(null);
  const selectedRef = useRef([]);
  const wheelRef = useRef(null);
  const item = WORDS[round];
  const letters = useMemo(() => shuffle([...item.word]), [item, shuffleKey]);
  const currentWord = selected.map(index => letters[index]).join("");
  const isComplete = round === WORDS.length - 1 && solved;

  useEffect(() => {
    try {
      window.localStorage.setItem("patriasoul-spoji-correct", String(correctAnswers));
      window.localStorage.setItem("patriasoul-cuvarov-bonus", String(guardianBonuses));
    } catch {}
  }, [correctAnswers, guardianBonuses]);

  const choose = (index, pointerId) => {
    if (!pointerActive.current || pointerId !== activePointerId.current || selectedRef.current.includes(index) || solved) return;
    const next = [...selectedRef.current, index];
    selectedRef.current = next;
    setSelected(next);
  };

  const start = (index, event) => {
    if (solved || pointerActive.current || !event.isPrimary) return;
    event.preventDefault();
    pointerActive.current = true;
    activePointerId.current = event.pointerId;
    selectedRef.current = [index];
    setSelected([index]);
    if (wheelRef.current?.setPointerCapture) {
      try { wheelRef.current.setPointerCapture(event.pointerId); } catch {}
    }
  };

  const moveAcrossWheel = event => {
    if (!pointerActive.current || event.pointerId !== activePointerId.current || !wheelRef.current) return;
    const rect = wheelRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    const radius = Math.min(108, rect.width * 0.375);
    let nearest = -1;
    let nearestDistance = Infinity;
    letters.forEach((_, index) => {
      const angle = (Math.PI * 2 * index / letters.length) - Math.PI / 2;
      const distance = Math.hypot(x - Math.cos(angle) * radius, y - Math.sin(angle) * radius);
      if (distance < nearestDistance) { nearestDistance = distance; nearest = index; }
    });
    if (nearest >= 0 && nearestDistance <= 34) choose(nearest, event.pointerId);
  };

  const finish = event => {
    if (!pointerActive.current || (event && event.pointerId !== activePointerId.current)) return;
    pointerActive.current = false;
    activePointerId.current = null;
    const answer = normalize(selectedRef.current.map(index => letters[index]).join(""));
    if (answer === normalize(item.word)) {
      setSolved(true);
      setPoints(value => value + item.word.length * 10);
      const totalCorrect = correctAnswers + 1;
      setCorrectAnswers(totalCorrect);
      if (totalCorrect % 10 === 0) {
        setGuardianBonuses(bonuses => bonuses + 1);
        setMessage("Točno! Osvojio si Čuvarov bonus! Sada imaš dodatnu pomoć.");
      } else {
        setMessage("Točno! Bravo! Riječ je: " + item.word + ".");
      }
    } else if (selectedRef.current.length) {
      setMessage("Nije točan redoslijed. Pokušaj ponovno!");
    }
    selectedRef.current = [];
    setSelected([]);
  };

  const cancelSelection = event => {
    if (event && activePointerId.current !== null && event.pointerId !== activePointerId.current) return;
    pointerActive.current = false;
    activePointerId.current = null;
    selectedRef.current = [];
    setSelected([]);
  };

  const resetSelection = () => {
    pointerActive.current = false;
    activePointerId.current = null;
    selectedRef.current = [];
    setSelected([]);
  };

  const next = () => {
    if (isComplete) {
      setRound(0);
      setPoints(0);
    } else {
      setRound(value => value + 1);
    }
    setSolved(false);
    setHint(false);
    setShuffleKey(value => value + 1);
    resetSelection();
    setMessage("Nova riječ čeka. Poveži slova!");
  };

  const revealHint = () => {
    if (solved || hint || guardianBonuses < 1) return;
    setGuardianBonuses(value => value - 1);
    setHint(true);
    setMessage("Čuvarov bonus iskorišten! Otkriveno je prvo slovo: " + item.word[0] + ".");
  };

  return <Frame>
    <div className="mb-4 flex items-center justify-between gap-3">
      <button type="button" onClick={onBack} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/15 px-3 text-sm font-bold text-white/80"><ArrowLeft className="h-4 w-4"/> Natrag</button>
      <span className="text-[10px] font-black tracking-[.18em] text-amber-200">PATRIA SOUL · RIJEČI DOMOVINE</span>
    </div>

    <header className="text-center">
      <p className="text-xs font-black tracking-[.2em] text-amber-200">SPOJI SLOVA</p>
      <h2 className="mt-1 text-3xl font-black sm:text-4xl">Otkrij riječ</h2>
      <p className="mt-2 text-sm text-white/60">Riječ {round + 1} od {WORDS.length} · Razina težine: {item.difficulty}</p>
      <div className="mt-3 flex justify-center gap-5 text-xs font-bold text-white/65"><span className="inline-flex items-center gap-1"><Trophy className="h-4 w-4 text-amber-200"/> {points} bodova</span><span>{item.word.length} slova u krugu</span></div>
      <div className="mx-auto mt-3 flex max-w-xs items-center justify-between gap-3 text-xs font-bold text-amber-100">
        <span>Do sljedećeg bonusa: {10 - (correctAnswers % 10)}/10</span>
        <span>Čuvarov bonus: {guardianBonuses}</span>
      </div>
      <div className="mx-auto mt-2 h-1.5 max-w-xs overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-amber-200 transition-all" style={{ width: ((round + (solved ? 1 : 0)) / WORDS.length * 100) + "%" }}/></div>
    </header>

    <div className="mx-auto mt-6 max-w-xl rounded-2xl border border-amber-200/20 bg-[#061321]/65 p-4 text-center">
      <p className="text-[10px] font-black tracking-[.2em] text-amber-200">POGODI RIJEČ</p>
      <p className="mt-2 text-sm leading-relaxed text-white/80">{item.clue}</p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {Array.from({ length: item.word.length }, (_, index) => <span key={index} className={`grid h-10 w-9 place-items-center rounded-lg border-b-2 text-lg font-black ${solved ? "border-emerald-300 bg-emerald-500/20 text-emerald-100" : "border-amber-200/50 bg-white/[.04] text-white"}`}>{solved ? item.word[index] : hint && index === 0 ? item.word[0] : ""}</span>)}
      </div>
    </div>

    <div className="mt-5 rounded-2xl border border-white/10 bg-white/[.045] p-3 sm:p-4">
      <div className="mb-2 flex items-center justify-between"><p className="text-xs font-black tracking-widest text-amber-200">POVEŽI SLOVA</p><button type="button" disabled={solved} onClick={() => { resetSelection(); setShuffleKey(value => value + 1); }} className="inline-flex items-center gap-1 text-xs font-bold text-white/55 disabled:opacity-30"><Shuffle className="h-3.5 w-3.5"/> Promiješaj</button></div>
      <div ref={wheelRef} className="relative mx-auto h-72 w-72 max-w-full select-none rounded-full border border-amber-200/15 bg-[radial-gradient(circle,#173b59_0%,#0a1c2d_68%,#071426_100%)]" style={{ touchAction: "none" }} onPointerMove={moveAcrossWheel} onPointerUp={finish} onPointerCancel={cancelSelection} onLostPointerCapture={cancelSelection}>
        {letters.map((letter, index) => {
          const angle = (Math.PI * 2 * index / letters.length) - Math.PI / 2;
          const radius = 108;
          const active = selected.includes(index);
          return <button key={index} type="button" disabled={solved} onPointerDown={event => start(index, event)} onClick={event => event.preventDefault()} className={`absolute grid h-11 w-11 place-items-center rounded-full border-2 text-base font-black shadow-lg disabled:cursor-default ${active ? "border-emerald-200 bg-emerald-500 text-white" : "border-amber-200/60 bg-gradient-to-b from-[#315b7b] to-[#102a43] text-white"}`} style={{ left: `calc(50% + ${Math.cos(angle) * radius}px)`, top: `calc(50% + ${Math.sin(angle) * radius}px)`, transform: "translate(-50%, -50%)" }}>{letter}</button>;
        })}
        <div className="pointer-events-none absolute inset-0 grid place-items-center px-16 text-center"><span className="text-xs font-black tracking-widest text-amber-100/70">{currentWord || (solved ? "POGOĐENO" : "SPOJI")}</span></div>
      </div>
      <p className="mt-2 min-h-6 text-center text-xs text-white/55">Pritisni prvo slovo pa povlači prstom preko ostalih, pravilnim redoslijedom.</p>
    </div>

    {hint && !solved && <p className="mt-3 text-center text-xs text-amber-100/70">Mali trag: riječ počinje slovom {item.word[0]}.</p>}
    <p role="status" aria-live="polite" className="mt-4 min-h-10 text-center text-sm font-semibold text-amber-100">{message}</p>
    <div className="mt-3 flex flex-wrap gap-2">
      <button type="button" onClick={revealHint} disabled={solved || hint || guardianBonuses < 1} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-amber-200/30 px-3 text-sm font-bold text-amber-100 disabled:opacity-40"><Lightbulb className="h-4 w-4"/> Iskoristi Čuvarov bonus ({guardianBonuses})</button>
      <button type="button" onClick={() => { resetSelection(); setMessage("Kreni ponovno!"); }} disabled={solved} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 px-3 text-sm font-bold text-white/80 disabled:opacity-40"><RotateCcw className="h-4 w-4"/> Ponovi</button>
      {solved && <button type="button" onClick={next} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-amber-200 px-3 text-sm font-black text-slate-950">{isComplete ? "Igraj ponovno" : "Sljedeća riječ"} <ArrowRight className="h-4 w-4"/></button>}
    </div>
  </Frame>;
}

import { useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Lightbulb, RotateCcw, Shuffle, Trophy } from "lucide-react";

const PUZZLES = [
  {
    title: "Hrvatska priroda",
    words: [
      { word: "MORE", clue: "Velika slana vodena površina uz hrvatsku obalu.", row: 3, col: 1, dir: "across" },
      { word: "DOM", clue: "Mjesto u kojem živimo; vlastita kuća.", row: 1, col: 1, dir: "down" },
      { word: "OBALA", clue: "Kopno uz more ili jezero.", row: 3, col: 2, dir: "down" },
      { word: "RIJEKA", clue: "Tekuća voda koja se ulijeva u more, jezero ili drugu rijeku.", row: 3, col: 3, dir: "down" }
    ]
  },
  {
    title: "Gradovi i baština",
    words: [
      { word: "SINJ", clue: "Grad u kojem se održava viteška igra Alka.", row: 2, col: 1, dir: "across" },
      { word: "SAVA", clue: "Rijeka koja protječe kroz Zagreb.", row: 2, col: 1, dir: "down" },
      { word: "NIN", clue: "Povijesni kraljevski grad u blizini Zadra.", row: 2, col: 3, dir: "down" },
      { word: "JUG", clue: "Strana svijeta suprotna sjeveru.", row: 2, col: 4, dir: "down" }
    ]
  },
  {
    title: "Tradicija i nasljeđe",
    words: [
      { word: "ALKA", clue: "Viteško natjecanje koje se održava u Sinju.", row: 2, col: 1, dir: "across" },
      { word: "ANĐEO", clue: "Nebesko biće u kršćanskoj predaji.", row: 2, col: 1, dir: "down" },
      { word: "LIPA", clue: "Mirisno stablo čiji se cvijet koristi za čaj.", row: 2, col: 2, dir: "down" },
      { word: "KRALJ", clue: "Vladar kraljevstva.", row: 2, col: 3, dir: "down" },
      { word: "ADVENT", clue: "Vrijeme priprave za Božić.", row: 2, col: 4, dir: "down" }
    ]
  }
];

const normalize = (value) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleUpperCase("hr").replace(/Đ/g, "D");
const shuffle = (items) => [...items].sort(() => Math.random() - 0.5);
function makeLetterPool(words) {
  const maxCounts = new Map();
  words.forEach(({ word }) => {
    const counts = new Map();
    [...word].forEach(letter => counts.set(letter, (counts.get(letter) || 0) + 1));
    counts.forEach((count, letter) => maxCounts.set(letter, Math.max(maxCounts.get(letter) || 0, count)));
  });
  return shuffle([...maxCounts].flatMap(([letter, count]) => Array(count).fill(letter)));
}

function makeBoard(words) {
  const cells = new Map();
  words.forEach((entry, wordIndex) => [...entry.word].forEach((letter, offset) => {
    const row = entry.row + (entry.dir === "down" ? offset : 0);
    const col = entry.col + (entry.dir === "across" ? offset : 0);
    cells.set(row + ":" + col, { row, col, letter, wordIndex });
  }));
  const rows = [...cells.values()].map(cell => cell.row);
  const cols = [...cells.values()].map(cell => cell.col);
  const minRow = Math.min(...rows), minCol = Math.min(...cols);
  const maxRow = Math.max(...rows), maxCol = Math.max(...cols);
  return { cells, minRow, minCol, rows: maxRow - minRow + 1, cols: maxCol - minCol + 1 };
}

function Frame({ children }) {
  return <section className="mx-auto max-w-3xl rounded-3xl border border-amber-200/20 bg-gradient-to-b from-[#102d4a] via-[#0b1d32] to-[#071426] p-4 text-white shadow-2xl sm:p-6">{children}</section>;
}

export default function SpojiSlova({ onBack }) {
  const [level, setLevel] = useState(0);
  const [found, setFound] = useState([]);
  const [selected, setSelected] = useState([]);
  const [message, setMessage] = useState("Poveži slova redom i pronađi skrivene riječi.");
  const [points, setPoints] = useState(0);
  const [hint, setHint] = useState(false);
  const [shuffleKey, setShuffleKey] = useState(0);
  const pointerActive = useRef(false);
  const selectedRef = useRef([]);
  const wheelRef = useRef(null);
  const puzzle = PUZZLES[level % PUZZLES.length];
  const board = useMemo(() => makeBoard(puzzle.words), [puzzle]);
  const letterPool = useMemo(() => makeLetterPool(puzzle.words), [puzzle, shuffleKey]);
  const currentWord = selected.map(index => letterPool[index]).join("");
  const complete = found.length === puzzle.words.length;

  const choose = (index) => {
    if (!pointerActive.current || selectedRef.current.includes(index)) return;
    const nextSelection = [...selectedRef.current, index];
    selectedRef.current = nextSelection;
    setSelected(nextSelection);
  };
  const start = (index, event) => {
    if (complete) return;
    event.preventDefault();
    pointerActive.current = true;
    selectedRef.current = [index];
    setSelected([index]);
    if (wheelRef.current?.setPointerCapture) {
      try { wheelRef.current.setPointerCapture(event.pointerId); } catch {}
    }
  };
  const moveAcrossWheel = (event) => {
    if (!pointerActive.current || !wheelRef.current) return;
    const rect = wheelRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    const radius = Math.min(91, rect.width * 0.36);
    let nearest = -1;
    let nearestDistance = Infinity;
    letterPool.forEach((_, index) => {
      const angle = (Math.PI * 2 * index / letterPool.length) - Math.PI / 2;
      const dx = x - Math.cos(angle) * radius;
      const dy = y - Math.sin(angle) * radius;
      const distance = Math.hypot(dx, dy);
      if (distance < nearestDistance) { nearestDistance = distance; nearest = index; }
    });
    if (nearest >= 0 && nearestDistance <= 27) choose(nearest);
  };
  const finish = () => {
    if (!pointerActive.current) return;
    pointerActive.current = false;
    const answer = normalize(selectedRef.current.map(index => letterPool[index]).join(""));
    const match = puzzle.words.findIndex((entry, index) => normalize(entry.word) === answer && !found.includes(index));
    if (match >= 0) {
      setFound(previous => [...previous, match]);
      setPoints(value => value + puzzle.words[match].word.length * 10);
      setMessage("Odlično! Pronašao/la si riječ: " + puzzle.words[match].word + ".");
    } else if (selectedRef.current.length > 1) {
      setMessage("Ta riječ nije u križaljci. Pokušaj ponovno.");
    }
    selectedRef.current = [];
    setSelected([]);
  };
  const next = () => {
    setLevel(value => value + 1);
    setFound([]);
    selectedRef.current = [];
    setSelected([]);
    setHint(false);
    setMessage("Nova križaljka čeka. Poveži slova!");
    setShuffleKey(value => value + 1);
  };
  const revealHint = () => {
    const nextWord = puzzle.words.findIndex((entry, index) => !found.includes(index));
    if (nextWord < 0) return;
    setHint(true);
    setMessage("Pomoć: " + puzzle.words[nextWord].clue);
  };

  return <Frame>
    <div className="mb-4 flex items-center justify-between gap-3">
      <button type="button" onClick={onBack} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/15 px-3 text-sm font-bold text-white/80"><ArrowLeft className="h-4 w-4"/> Natrag</button>
      <span className="text-[10px] font-black tracking-[.18em] text-amber-200">PATRIA SOUL · RIJEČI DOMOVINE</span>
    </div>
    <header className="text-center">
      <p className="text-xs font-black tracking-[.2em] text-amber-200">SPOJI SLOVA</p>
      <h2 className="mt-1 text-3xl font-black sm:text-4xl">Otkrij riječ</h2>
      <p className="mt-2 text-sm text-white/60">{puzzle.title} · Razina {level + 1}</p>
      <div className="mt-3 flex justify-center gap-5 text-xs font-bold text-white/65"><span className="inline-flex items-center gap-1"><Trophy className="h-4 w-4 text-amber-200"/> {points} bodova</span><span>{found.length}/{puzzle.words.length} riječi</span></div>
    </header>

    <div className="mx-auto mt-6 w-full max-w-md overflow-x-auto">
      <div className="mx-auto grid w-max gap-1 rounded-2xl border border-white/10 bg-[#061321]/80 p-3" style={{ gridTemplateColumns: `repeat(${board.cols}, minmax(2.15rem, 2.15rem))` }}>
        {Array.from({ length: board.rows * board.cols }, (_, index) => {
          const row = Math.floor(index / board.cols) + board.minRow;
          const col = index % board.cols + board.minCol;
          const cell = board.cells.get(row + ":" + col);
          if (!cell) return <span key={index} className="h-9 w-9 sm:h-10 sm:w-10"/>;
          const solved = puzzle.words.some((entry, wordIndex) => found.includes(wordIndex) && [...entry.word].some((_, offset) => entry.row + (entry.dir === "down" ? offset : 0) === row && entry.col + (entry.dir === "across" ? offset : 0) === col));
          return <span key={index} className={`grid h-9 w-9 place-items-center rounded-md border text-sm font-black sm:h-10 sm:w-10 sm:text-base ${solved ? "border-emerald-300 bg-emerald-500 text-white" : "border-amber-200/30 bg-[#173b59] text-white"}`}>{solved ? cell.letter : ""}</span>;
        })}
      </div>
    </div>

    <div className="mt-5 rounded-2xl border border-white/10 bg-white/[.045] p-3 sm:p-4">
      <div className="mb-2 flex items-center justify-between"><p className="text-xs font-black tracking-widest text-amber-200">POVEŽI SLOVA</p><button type="button" onClick={() => { selectedRef.current = []; setSelected([]); setShuffleKey(value => value + 1); }} className="inline-flex items-center gap-1 text-xs font-bold text-white/55"><Shuffle className="h-3.5 w-3.5"/> Promiješaj</button></div>
      <div ref={wheelRef} className="relative mx-auto h-64 w-64 max-w-full select-none rounded-full border border-amber-200/10 bg-[radial-gradient(circle,#173b59_0%,#0a1c2d_68%,#071426_100%)]" style={{ touchAction: "none" }} onPointerMove={moveAcrossWheel} onPointerUp={finish} onPointerCancel={finish}>
        {letterPool.map((letter, index) => {
          const angle = (Math.PI * 2 * index / letterPool.length) - Math.PI / 2;
          const radius = 91;
          const active = selected.includes(index);
          return <button key={index} type="button" onPointerDown={event => start(index, event)} onClick={event => event.preventDefault()} className={`absolute grid h-10 w-10 place-items-center rounded-full border-2 text-base font-black shadow-lg ${active ? "border-emerald-200 bg-emerald-500 text-white" : "border-amber-200/60 bg-gradient-to-b from-[#315b7b] to-[#102a43] text-white"}`} style={{ left: `calc(50% + ${Math.cos(angle) * radius}px)`, top: `calc(50% + ${Math.sin(angle) * radius}px)`, transform: "translate(-50%, -50%)" }}>{letter}</button>;
        })}
        <div className="pointer-events-none absolute inset-0 grid place-items-center px-16 text-center"><span className="text-xs font-black tracking-widest text-amber-100/70">{currentWord || "SPOJI"}</span></div>
      </div>
      <p className="mt-2 min-h-6 text-center text-xs text-white/55">Pritisni slovo i povlači prstom preko ostalih slova.</p>
    </div>

    <div className="mt-4 space-y-2">
      {puzzle.words.map((entry, index) => <div key={entry.word} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[.04] px-3 py-2"><div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-widest text-white/40">Riječ {index + 1}</p><p className="font-black tracking-[.16em] text-amber-100">{found.includes(index) ? entry.word : "＿ ".repeat(entry.word.length)}</p>{hint && !found.includes(index) && <p className="mt-1 text-xs text-white/60">{entry.clue}</p>}</div>{found.includes(index) && <span className="text-emerald-300">✓</span>}</div>)}
    </div>

    <p role="status" aria-live="polite" className="mt-4 min-h-10 text-center text-sm font-semibold text-amber-100">{message}</p>
    <div className="mt-3 flex flex-wrap gap-2">
      <button type="button" onClick={revealHint} disabled={complete} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 px-3 text-sm font-bold text-white/80 disabled:opacity-40"><Lightbulb className="h-4 w-4"/> Pomoć</button>
      <button type="button" onClick={() => { setFound([]); selectedRef.current = []; setSelected([]); setMessage("Kreni ponovno!"); }} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 px-3 text-sm font-bold text-white/80"><RotateCcw className="h-4 w-4"/> Ponovi</button>
      {complete && <button type="button" onClick={next} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-amber-200 px-3 text-sm font-black text-slate-950">Sljedeća razina <ArrowRight className="h-4 w-4"/></button>}
    </div>
  </Frame>;
}

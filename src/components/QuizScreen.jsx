import { useEffect, useRef, useState } from "react";
import { QUESTIONS } from "../data/questions.js";
import { LETTERS, TILE_COLORS, TIME_LIMIT } from "../data/game.js";
import { calcPoints } from "../utils/scoring.js";
import { play } from "../services/sound.js";

export default function QuizScreen({ name, room, st, setSt, claim, go }) {
  const { i, score, sel, t0 } = st;
  const q = QUESTIONS[i];
  const [left, setLeft] = useState(TIME_LIMIT);
  const locked = useRef(sel !== null);   // mencegah menjawab berkali-kali
  const timer = useRef();

  useEffect(() => () => clearTimeout(timer.current), []);

  // Hitung mundur; waktu habis = jawaban dianggap salah
  useEffect(() => {
    if (sel !== null) return;
    const id = setInterval(() => {
      const l = Math.max(0, TIME_LIMIT - Math.floor((Date.now() - t0) / 1000));
      setLeft(l);
      if (l === 0) { clearInterval(id); answer(-1); }
    }, 250);
    return () => clearInterval(id);
  }, [i, sel]);

  const answer = (k) => {
    if (locked.current) return;
    locked.current = true;
    const secs = Math.min(TIME_LIMIT, (Date.now() - t0) / 1000);
    const ok = k === q.a;
    const gain = ok ? calcPoints(secs) : 0;
    claim(ok);
    play(ok ? "correct" : k === -1 ? "timeout" : "wrong");
    setSt((s) => ({ ...s, sel: k, gain, secs: Math.round(secs), score: s.score + gain, hist: [...s.hist, ok] }));
    timer.current = setTimeout(() => go("hasil"), 900);
  };

  return (
    <div className="screen dark">
      <div className="qtop"><span>Soal {i + 1} / {QUESTIONS.length}</span><span>{name} · {score} poin</span></div>
      <div className="pb"><b style={{ width: ((i + (sel !== null ? 1 : 0)) / QUESTIONS.length) * 100 + "%" }} /></div>
      <div className="qc">{q.q}<small>⏱ {sel === null ? left + " detik tersisa" : "Jawaban terkunci"}{room ? " · Room " + room : ""}</small></div>
      <div className="grid4">
        {q.o.map((o, k) => {
          let c = "tile";
          if (sel !== null) c += k === q.a ? " ok" : k === sel ? " no" : " dim";
          return (
            <button key={k} disabled={sel !== null} className={c} style={{ background: TILE_COLORS[k] }} onClick={() => answer(k)}>
              {LETTERS[k]}<span>{o}</span>
            </button>
          );
        })}
      </div>
      <div className="foot">
        {sel === null ? "Ketuk satu jawaban. Jawaban tercepat yang benar dapat poin lebih besar."
          : sel === q.a ? "✅ Jawabanmu benar!" : "❌ Belum tepat. Jawaban benar: " + LETTERS[q.a]}
      </div>
      {sel !== null && <div className="acts" style={{ paddingTop: 0 }}><button className="obtn" onClick={() => go("hasil")}>Lihat Hasil →</button></div>}
    </div>
  );
}

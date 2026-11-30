import { useEffect } from "react";
import { QUESTIONS } from "../data/questions.js";
import { LETTERS } from "../data/game.js";
import { buildBoard, rankOf } from "../utils/scoring.js";
import { load } from "../utils/storage.js";
import { play } from "../services/sound.js";

export default function ResultScreen({ name, st, setSt, go, onRestart, onExit, onFinish }) {
  const { i, sel, gain, secs, score } = st;
  const q = QUESTIONS[i];
  const last = i === QUESTIONS.length - 1;
  const ok = sel === q.a;
  const board = buildBoard(name, score, i + 1);
  const rank = rankOf(board);

  useEffect(() => { if (last) { onFinish(score); play("finish"); } }, []);

  if (last) {
    const benar = st.hist.filter(Boolean).length;
    return (
      <div className="screen dark">
        <div className="qtop"><span>Kuis selesai</span><span>{name}</span></div>
        <div className="res g"><div className="ic">🏁</div><h2>Selesai!</h2><p>{benar} dari {QUESTIONS.length} soal benar</p></div>
        <div className="two"><div><small>Peringkat akhir</small><b>#{rank}</b></div><div><small>Total poin</small><b>{score}</b></div></div>
        <div className="pemb">
          <small>Papan skor · rekor terbaikmu: {Math.max(load("bita_best", 0), score)}</small>
          {board.slice(0, 4).map((x, k) => (
            <div key={x.name} style={{ display: "flex", justifyContent: "space-between", padding: "3px 0", fontWeight: x.me ? 800 : 400 }}>
              <span>#{k + 1} {x.name}</span><span>{x.points}</span>
            </div>
          ))}
        </div>
        <div className="acts">
          <button className="obtn" onClick={() => go("grid")}>Lihat Territory Grid</button>
          <button className="ghost" onClick={onRestart}>Main Lagi</button>
          <button className="ghost" onClick={onExit}>Kembali ke dashboard</button>
        </div>
      </div>
    );
  }

  return (
    <div className="screen dark">
      <div className="qtop"><span>Soal {i + 1} / {QUESTIONS.length}</span><span>{name}</span></div>
      <div className={"res " + (ok ? "g" : "r")}>
        <div className="ic">{ok ? "✓" : "✕"}</div>
        <h2>{ok ? "Benar!" : "Belum Tepat"}</h2>
        <p>{ok ? `+${gain} poin · menjawab dalam ${secs} detik`
          : sel === -1 ? "Waktu habis · 0 poin" : `Jawaban benar: ${LETTERS[q.a]}. ${q.o[q.a]}`}</p>
      </div>
      <div className="two"><div><small>Peringkat</small><b>#{rank}</b></div><div><small>Total poin</small><b>{score}</b></div></div>
      <div className="pemb"><small>Pembahasan</small>{q.e}</div>
      <div className="acts">
        <button className="obtn" onClick={() => { setSt((s) => ({ ...s, i: s.i + 1, sel: null, t0: Date.now() })); go("quiz"); }}>Soal Berikutnya →</button>
        <button className="ghost" onClick={() => go("quiz")}>Kembali ke soal</button>
        <button className="ghost" onClick={onExit}>Kembali ke dashboard</button>
      </div>
    </div>
  );
}

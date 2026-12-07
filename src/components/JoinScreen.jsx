import { useState } from "react";
import { validateRoomCode } from "../services/roomService.js";
import { ArrowLeft } from "./Icons.jsx";

const fmt = (v) => {
  const d = v.replace(/\D/g, "").slice(0, 6);
  return d.length > 3 ? d.slice(0, 3) + " " + d.slice(3) : d;
};

export default function JoinScreen({ defaultName, onEnter, onGrid, onHome }) {
  const [code, setCode] = useState("");
  const [nick, setNick] = useState("");
  const [err, setErr] = useState("");
  const [scanning, setScanning] = useState(false);

  const submit = () => {
    const result = validateRoomCode(code);
    if (!result.ok) {
      setErr(result.message);
      return;
    }
    onEnter(result.code, nick.trim());
  };
  // Simulasi pemindaian QR (tanpa kamera): mengisi kode contoh
  const scan = () => {
    setScanning(true);
    setTimeout(() => { setCode("482 913"); setErr(""); setScanning(false); }, 1100);
  };

  return (
    <div className="screen dark join">
      <button type="button" className="arena-home" onClick={onHome}>
        <ArrowLeft />
        Kembali ke beranda
      </button>
      <div className="logo">A</div>
      <h2>ASALink Arena</h2>
      <p className="d">Masukkan kode yang tampil di smartboard kelas.</p>

      <label>Kode room</label>
      <input className="inp big" inputMode="numeric" placeholder="000 000" value={code}
        onChange={(e) => { setCode(fmt(e.target.value)); setErr(""); }}
        onKeyDown={(e) => e.key === "Enter" && submit()} />
      {err && <div className="err">⚠ {err}</div>}

      <label>Nama panggilan</label>
      <input className="inp" placeholder={"Contoh: " + defaultName} value={nick} maxLength={14}
        onChange={(e) => setNick(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} />
      <div className="hint">Dikosongkan = memakai nama "{defaultName}".</div>

      <button className="ghost" onClick={scan}>{scanning ? "Memindai…" : "▦ Pindai QR di smartboard"}</button>
      <div style={{ flex: 1, minHeight: 20 }} />
      <button className="obtn" onClick={submit}>Masuk Arena</button>
      <button className="link" onClick={onGrid}>Lihat Territory Grid</button>
    </div>
  );
}

import { useState } from 'react';
import './login.css';

export default function LoginScreen({ onLogin }) {
  const [kodeKelas, setKodeKelas] = useState('');
  const [nis, setNis] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await onLogin({ kodeKelas: kodeKelas.trim().toUpperCase(), nis: nis.trim() });
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login">
      <div className="login__brand">
        <img src="./assets/images/bita-logo.png" alt="Logo BITA" />
        <p>Belajar Informatika &amp; Teknologi</p>
      </div>

      <section className="login__card" aria-labelledby="login-title">
        <h1 id="login-title">Masuk ke BITA</h1>
        <p className="login__intro">Gunakan kode kelas dan NIS dari akun siswa.</p>

        <form className="login__form" onSubmit={handleSubmit}>
          <label htmlFor="student-class-code">Kode kelas</label>
          <input
            id="student-class-code"
            type="text"
            placeholder="Contoh: KLS-7Q2"
            value={kodeKelas}
            onChange={(event) => setKodeKelas(event.target.value)}
            required
          />

          <label htmlFor="student-nis">NIS</label>
          <input
            id="student-nis"
            type="text"
            inputMode="numeric"
            placeholder="Masukkan NIS"
            value={nis}
            onChange={(event) => setNis(event.target.value)}
            required
          />

          {error && <p role="alert" className="login__error">{error}</p>}
          <button type="submit" disabled={loading}>
            {loading ? 'Menghubungkan...' : 'Masuk sebagai siswa'}
          </button>
        </form>

        <p className="login__notice">Terhubung ke API DOLAN pada localhost:3000.</p>
      </section>
    </main>
  );
}

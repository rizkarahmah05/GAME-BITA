import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import SoundToggle from '../../components/SoundToggle.jsx';
import { ArrowRight, QrIcon } from '../../components/Icons.jsx';
import { liveActivity, stats, games } from '../../data/mockData.js';
import './home.css';

export default function HomeScreen() {
  const navigate = useNavigate();
  const { student } = useOutletContext();

  return (
    <div className="home">
      {/* Header identitas siswa */}
      <header className="home__header">
        <div className="home__avatar" aria-hidden="true">{student.name[0]}</div>
        <div className="home__who">
          <p className="home__class">Kelas {student.grade} • {student.school}</p>
          <h1 className="home__hello">Hai, {student.name}</h1>
        </div>
        <SoundToggle />
      </header>

      {/* Kartu aktivitas utama */}
      <section className="live" aria-label="Aktivitas berlangsung">
        <p className="live__status"><span className="live__dot" />{liveActivity.status}</p>
        <h2 className="live__title">{liveActivity.title}<br />{liveActivity.subtitle}</h2>
        <p className="live__detail">{liveActivity.detail}</p>
        <button type="button" className="live__btn" onClick={() => navigate('/arena')}>
          <span>Gabung sekarang</span>
          <span className="live__arrow"><ArrowRight /></span>
        </button>
      </section>

      {/* Punya kode room → */}
      <Link to="/arena" className="roomcard">
        <span className="roomcard__icon"><QrIcon /></span>
        <span className="roomcard__text">
          <strong>Punya kode room?</strong>
          <small>Ketik kode yang tampil di smartboard</small>
        </span>
        <ArrowRight className="roomcard__arrow" />
      </Link>

      {/* Statistik */}
      <section aria-label="Ringkasan statistik">
        <div className="stats">
          {stats.map((s) => (
            <article key={s.id} className="stat">
              <p className="stat__label">{s.label}</p>
              <p className="stat__value">{s.value}</p>
              <div className="stat__bar"><i className={`tone-${s.tone}`} style={{ width: `${s.pct}%` }} /></div>
              <p className={`stat__note note-${s.tone}`}>{s.note}</p>
            </article>
          ))}
        </div>
        <p className="home__demo">Angka statistik adalah data contoh.</p>
      </section>

      {/* Latihan mandiri */}
      <section aria-label="Latihan mandiri">
        <div className="home__section">
          <h2>Latihan mandiri</h2>
          <Link to="/latihan">Semua</Link>
        </div>
        {games.map((g) => (
          <article key={g.id} className="game">
            <span className={`game__badge tone-soft-${g.tone}`}>{g.tag}</span>
            <div className="game__info">
              <h3>{g.title}</h3>
              <p>{g.desc}</p>
            </div>
            <Link to={`/game/${g.id}`} className="game__play" aria-label={`Main ${g.title}`}>Main</Link>
          </article>
        ))}
      </section>
    </div>
  );
}

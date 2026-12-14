import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import '../pages.css';
import { getPracticeScoreSummary } from '../../utils/practiceProgress.js';
import './leaderboard.css';
import { getRanking } from '../../services/dolanApi.js';

const STUDENT_RANKINGS = {
  week: [
    { id: 'dimas', name: 'Dimas', initials: 'DS', score: 96 },
    { id: 'salsabila', name: 'Salsabila', initials: 'SP', score: 91 },
    { id: 'fajar', name: 'Fajar Ramadhan', initials: 'FR', score: 88, movement: '▲ 2', direction: 'up' },
    { id: 'nadia', name: 'Nadia Kusuma', initials: 'NK', score: 85, movement: '▼ 1', direction: 'down' },
    { id: 'bagas', name: 'Bagas Pratama', initials: 'BP', score: 82, movement: '▲ 1', direction: 'up' },
    { id: 'intan', name: 'Intan Permata', initials: 'IP', score: 79, movement: '—' },
  ],
  month: [
    { id: 'dimas', name: 'Dimas', initials: 'DS', score: 94 },
    { id: 'salsabila', name: 'Salsabila', initials: 'SP', score: 90 },
    { id: 'fajar', name: 'Fajar Ramadhan', initials: 'FR', score: 87, movement: '▲ 1', direction: 'up' },
    { id: 'nadia', name: 'Nadia Kusuma', initials: 'NK', score: 84, movement: '—' },
    { id: 'bagas', name: 'Bagas Pratama', initials: 'BP', score: 81, movement: '▼ 2', direction: 'down' },
    { id: 'intan', name: 'Intan Permata', initials: 'IP', score: 78, movement: '▲ 1', direction: 'up' },
  ],
};

const TEAM_RANKINGS = {
  week: [
    { id: 'elang', name: 'Elang', initials: 'EL', points: 2520 },
    { id: 'harimau', name: 'Harimau', initials: 'HM', points: 2360 },
    { id: 'rimba', name: 'Rimba', initials: 'RB', points: 2110 },
    { id: 'sakura', name: 'Sakura', initials: 'SK', points: 1980, movement: '▲ 1', direction: 'up' },
    { id: 'rajawali', name: 'Rajawali', initials: 'RJ', points: 1840, movement: '▼ 1', direction: 'down' },
  ],
  month: [
    { id: 'elang', name: 'Elang', initials: 'EL', points: 10320 },
    { id: 'harimau', name: 'Harimau', initials: 'HM', points: 9870 },
    { id: 'rimba', name: 'Rimba', initials: 'RB', points: 9210 },
    { id: 'sakura', name: 'Sakura', initials: 'SK', points: 8840, movement: '▲ 1', direction: 'up' },
    { id: 'rajawali', name: 'Rajawali', initials: 'RJ', points: 8320, movement: '—' },
  ],
};

function initialsFor(name = '') {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] ?? '').join('').toUpperCase();
}

export default function Leaderboard() {
  const { student } = useOutletContext();
  const [rankingType, setRankingType] = useState('students');
  const [period, setPeriod] = useState('week');
  const [apiRankings, setApiRankings] = useState(null);
  const [rankingError, setRankingError] = useState('');
  useEffect(() => {
    const apiPeriod = period === 'week' ? 'minggu' : 'bulan';
    getRanking(apiPeriod)
      .then((data) => {
        setApiRankings(data);
        setRankingError('');
      })
      .catch((error) => setRankingError(error.message));
  }, [period]);
  const practiceSummary = getPracticeScoreSummary();
  const practiceScore = practiceSummary.score;
  const studentRankings = apiRankings
    ? apiRankings.siswa.map((entry) => ({
        id: String(entry.id),
        name: entry.nama,
        initials: initialsFor(entry.nama),
        score: entry.poin,
        isUser: entry.saya,
      }))
    : [...STUDENT_RANKINGS[period]];
  if (practiceScore !== null) {
    studentRankings.push({ id: 'you', isUser: true, score: practiceScore });
  }
  studentRankings.sort((first, second) => second.score - first.score);
  const isStudentRanking = rankingType === 'students';
  const rankings = isStudentRanking
    ? studentRankings
    : apiRankings
      ? apiRankings.tim.map((entry) => ({
          id: entry.tim,
          name: `Tim ${entry.tim}`,
          initials: entry.tim,
          points: entry.poin,
        }))
      : TEAM_RANKINGS[period];
  const podium = [rankings[1], rankings[0], rankings[2]];
  const userRank = isStudentRanking ? rankings.findIndex((entry) => entry.isUser) + 1 : 0;
  const currentUser = isStudentRanking ? rankings.find((entry) => entry.isUser) : null;

  const getName = (entry) => (entry.isUser ? `${student.name} (kamu)` : entry.name);
  const getInitials = (entry) => (entry.isUser ? initialsFor(student.name) : entry.initials);
  const getScoreLabel = (entry) => (
    isStudentRanking ? `Nilai ${entry.score}%` : `${entry.points.toLocaleString('id-ID')} poin`
  );
  const getScore = (entry) => (
    isStudentRanking ? `${entry.score}%` : entry.points.toLocaleString('id-ID')
  );

  return (
    <div className="leaderboard page--full">
      <header className="leaderboard__header">
        <h1>Peringkat</h1>
        <span>Kelas {student.grade}</span>
      </header>

      <div className="leaderboard__type" role="group" aria-label="Jenis peringkat">
        <button
          type="button"
          className={rankingType === 'students' ? 'is-active' : ''}
          aria-pressed={rankingType === 'students'}
          onClick={() => setRankingType('students')}
        >
          Siswa
        </button>
        <button
          type="button"
          className={rankingType === 'teams' ? 'is-active' : ''}
          aria-pressed={rankingType === 'teams'}
          onClick={() => setRankingType('teams')}
        >
          Tim
        </button>
      </div>

      <div className="leaderboard__period" role="group" aria-label="Periode peringkat">
        <button
          type="button"
          className={period === 'week' ? 'is-active' : ''}
          aria-pressed={period === 'week'}
          onClick={() => setPeriod('week')}
        >
          Minggu ini
        </button>
        <button
          type="button"
          className={period === 'month' ? 'is-active' : ''}
          aria-pressed={period === 'month'}
          onClick={() => setPeriod('month')}
        >
          Bulan ini
        </button>
      </div>

      <section className="leaderboard__podium" aria-label="Tiga peringkat teratas">
        {podium.map((entry, index) => {
          const rank = index === 0 ? 2 : index === 1 ? 1 : 3;
          return (
            <article
              key={entry.id}
              className={`leaderboard__podium-item leaderboard__podium-item--${rank}${entry.isUser ? ' is-user' : ''}`}
            >
              <span className="leaderboard__avatar">{getInitials(entry)}</span>
              <strong className="leaderboard__podium-name">{getName(entry)}</strong>
              <small>{getScoreLabel(entry)}</small>
              <span className="leaderboard__podium-base">{rank}</span>
            </article>
          );
        })}
      </section>

      <section className="leaderboard__list" aria-label="Peringkat lainnya">
        {rankings.slice(3).map((entry, index) => (
          <article className="leaderboard__row" key={entry.id}>
            <strong className="leaderboard__rank">{index + 4}</strong>
            <span className="leaderboard__small-avatar">{getInitials(entry)}</span>
            <strong className="leaderboard__name">{getName(entry)}</strong>
            <span className={`leaderboard__movement${entry.direction ? ` is-${entry.direction}` : ''}`}>
              {entry.movement ?? '—'}
            </span>
            <strong className="leaderboard__points">{getScore(entry)}</strong>
          </article>
        ))}
      </section>

      {rankingType === 'students' ? (
        currentUser ? (
          <aside className="leaderboard__user-position">
            <strong>#{userRank}</strong>
            <span>Nilaimu dari {practiceSummary.completedExercises} latihan selesai</span>
            <strong>{currentUser.score}%</strong>
          </aside>
        ) : (
          <aside className="leaderboard__user-position">
            <span>Selesaikan latihan untuk melihat nilai dan posisi peringkatmu.</span>
          </aside>
        )
      ) : (
        <p className="leaderboard__demo">
          {apiRankings ? 'Peringkat tim diambil dari API DOLAN.' : 'Peringkat tim belum tersedia dari API.'}
        </p>
      )}

      {rankingError && <p className="leaderboard__note" role="alert">{rankingError}</p>}
      <p className="leaderboard__note">
        Nilai siswa dihitung dari latihan yang selesai. Nilai siswa lain dan peringkat tim menggunakan data contoh.
      </p>
    </div>
  );
}

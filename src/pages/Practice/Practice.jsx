import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getAnsweredQuestions,
  getExerciseStatus,
  PRACTICE_EXERCISES,
  PRACTICE_QUESTION_COUNT,
} from '../../data/practiceExercises.js';
import { getPracticeProgress } from '../../utils/practiceProgress.js';
import '../pages.css';
import { getPracticeQuizzes } from '../../services/dolanApi.js';

const categories = ['Semua', 'Multimedia', 'Hardware Software', 'Algoritma'];

export default function Practice() {
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [apiExercises, setApiExercises] = useState(null);
  const [practiceError, setPracticeError] = useState('');
  useEffect(() => {
    getPracticeQuizzes()
      .then(setApiExercises)
      .catch((error) => setPracticeError(error.message));
  }, []);
  const exercises = apiExercises
    ? apiExercises.map((exercise) => ({
        id: String(exercise.id),
        apiId: exercise.id,
        tag: exercise.mapel?.slice(0, 2).toUpperCase() || 'API',
        title: exercise.judul,
        category: exercise.mapel || 'Umum',
        tone: 'teal',
        questionCount: exercise.jumlahSoal,
        apiLinked: true,
        score: exercise.skorTerakhir,
      }))
    : PRACTICE_EXERCISES;
  const visibleExercises = activeCategory === 'Semua'
    ? exercises
    : exercises.filter((exercise) => exercise.category === activeCategory);
  const progress = getPracticeProgress();
  const latestExercise = PRACTICE_EXERCISES.find((exercise) => {
    const answered = getAnsweredQuestions(progress, exercise.id);
    return answered > 0 && answered < PRACTICE_QUESTION_COUNT;
  });
  const latestAnswered = latestExercise ? getAnsweredQuestions(progress, latestExercise.id) : 0;
  const latestStatus = latestExercise ? getExerciseStatus(latestAnswered) : null;

  return (
    <div className="page page--full practice">
      <header className="practice__header">
        <h1>Latihan</h1>
        <p className="page__lead">Belajar mandiri tanpa batas waktu. Nilainya tidak masuk rapor.</p>
      </header>

      {apiExercises && (
        <p className="practice__api-note">Daftar latihan diperbarui dari API DOLAN.</p>
      )}
      {practiceError && (
        <p className="practice__api-note" role="alert">{practiceError}</p>
      )}

      <div className="practice__filters" role="group" aria-label="Filter kategori latihan">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            className={`practice__filter${activeCategory === category ? ' is-active' : ''}`}
            aria-pressed={activeCategory === category}
            onClick={() => setActiveCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {latestExercise && (
        <section className="practice__resume" aria-label="Latihan terakhir">
          <p className="practice__resume-label">Lanjutkan latihan terakhir</p>
          <div className="practice__resume-title">
            <h2>{latestExercise.title}</h2>
            <span className="practice__status practice__status--resume">{latestStatus.label}</span>
          </div>
          <div
            className="practice__progress"
            role="progressbar"
            aria-label={`Progres ${latestExercise.title}`}
            aria-valuemin={0}
            aria-valuemax={PRACTICE_QUESTION_COUNT}
            aria-valuenow={latestAnswered}
          >
            <div className="practice__progress-track">
              <span style={{ width: `${latestAnswered / PRACTICE_QUESTION_COUNT * 100}%` }} />
            </div>
            <strong>{latestAnswered}/{PRACTICE_QUESTION_COUNT}</strong>
          </div>
          <Link className="practice__resume-button" to={`/latihan/${latestExercise.id}`}>
            Lanjutkan
          </Link>
        </section>
      )}

      <section className="practice__list" aria-label="Semua latihan">
        <h2>Semua latihan</h2>
        <div className="practice__cards">
          {visibleExercises.map((exercise) => {
            const status = getExerciseStatus(getAnsweredQuestions(progress, exercise.id));
            return (
              <Link
                key={exercise.id}
                to={exercise.apiLinked ? `/latihan/api/${exercise.apiId}` : `/latihan/${exercise.id}`}
                className="practice__card"
                aria-label={`${exercise.title}, ${status.label}, ${exercise.questionCount ?? PRACTICE_QUESTION_COUNT} soal`}
              >
                <span className={`practice__badge practice__badge--${exercise.tone}`}>{exercise.tag}</span>
                <span className="practice__card-info">
                  <strong>{exercise.title}</strong>
                  <small>{exercise.category} · {exercise.questionCount ?? PRACTICE_QUESTION_COUNT} soal · C1–C4</small>
                </span>
                <span className={`practice__status practice__status--${status.className}`}>{status.label}</span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

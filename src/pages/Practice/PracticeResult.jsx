import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './practiceQuiz.css';

export default function PracticeResult({ questions, attempts, onRetryIncorrect, onRestart }) {
  const [showReview, setShowReview] = useState(false);
  const reviewButtonRef = useRef(null);
  const attemptsByQuestion = new Map(attempts.map((attempt) => [attempt.questionIndex, attempt]));
  const hasCompleteResults = questions.every((_, index) => attemptsByQuestion.has(index));
  const correctCount = questions.reduce(
    (count, _, index) => count + (attemptsByQuestion.get(index)?.isCorrect ? 1 : 0),
    0,
  );
  const incorrectQuestionIndexes = questions.reduce((indexes, _, index) => {
    const attempt = attemptsByQuestion.get(index);
    if (attempt && !attempt.isCorrect) indexes.push(index);
    return indexes;
  }, []);
  const confidentMistakeIndexes = incorrectQuestionIndexes.filter(
    (index) => attemptsByQuestion.get(index).confidence === 'Yakin',
  );
  const levelResults = ['C1', 'C2', 'C3', 'C4'].map((level) => {
    const levelIndexes = questions.reduce((indexes, question, index) => {
      if (question.level === level) indexes.push(index);
      return indexes;
    }, []);
    const levelAttempts = levelIndexes
      .map((index) => attemptsByQuestion.get(index))
      .filter(Boolean);
    const correctForLevel = levelAttempts.filter((attempt) => attempt.isCorrect).length;
    return {
      level,
      percent: levelAttempts.length ? Math.round((correctForLevel / levelAttempts.length) * 100) : null,
    };
  });
  const score = hasCompleteResults ? Math.round((correctCount / questions.length) * 100) : null;
  const resultTitle = score === null
    ? 'Hasil detail belum tersedia'
    : score >= 80
      ? 'Hebat, latihan selesai!'
      : score >= 60
        ? 'Bagus, terus berlatih!'
        : 'Tetap semangat!';
  const formatQuestionIndexes = (indexes) => {
    const numbers = indexes.map((index) => index + 1);
    if (numbers.length === 1) return `soal ${numbers[0]}`;
    if (numbers.length === 2) return `soal ${numbers[0]} dan ${numbers[1]}`;
    return `soal ${numbers.slice(0, -1).join(', ')} dan ${numbers[numbers.length - 1]}`;
  };
  const closeReview = () => {
    setShowReview(false);
    reviewButtonRef.current?.focus();
  };

  return (
    <main className="practice-quiz practice-result">
      <header className="practice-result__header">
        <h1>Hasil latihan</h1>
        <Link to="/latihan" className="practice-result__close" aria-label="Kembali ke menu latihan">×</Link>
      </header>

      <section className="practice-result__hero">
        <div className="practice-result__score">
          <strong>{score === null ? '—' : score}</strong>
          {score !== null && <span>%</span>}
        </div>
        <div className="practice-result__hero-copy">
          <h2>{resultTitle}</h2>
          <p>Unsur-unsur Multimedia</p>
          <small>
            {hasCompleteResults
              ? `${correctCount} dari ${questions.length} soal benar`
              : 'Kerjakan ulang latihan untuk melihat ringkasan jawaban.'}
          </small>
        </div>
      </section>

      {hasCompleteResults && (
        <section className="practice-result__summary" aria-label="Ringkasan jawaban">
          <div>
            <strong>{correctCount}</strong>
            <span>Benar</span>
          </div>
          <div>
            <strong>{incorrectQuestionIndexes.length}</strong>
            <span>Perlu diulang</span>
          </div>
        </section>
      )}

      <section className="practice-result__levels" aria-label="Hasil per level berpikir">
        <h2>Per level berpikir</h2>
        <div className="practice-result__level-list">
          {levelResults.map(({ level, percent }) => (
            <div className="practice-result__level" key={level}>
              <span>{level}</span>
              <div className={`practice-result__level-track practice-result__level-track--${level.toLowerCase()}`}>
                <span style={{ width: `${percent ?? 0}%` }} />
              </div>
              <strong>{percent === null ? '—' : `${percent}%`}</strong>
            </div>
          ))}
        </div>
      </section>

      <aside className="practice-result__tip">
        <span aria-hidden="true">!</span>
        <p>
          {!hasCompleteResults
            ? 'Data jawaban latihan sebelumnya belum tersimpan lengkap.'
            : confidentMistakeIndexes.length > 0
              ? `Kamu yakin pada jawaban ${formatQuestionIndexes(confidentMistakeIndexes)}, tetapi ternyata masih salah. Coba bahas ulang ${formatQuestionIndexes(incorrectQuestionIndexes)} sebelum lanjut.`
              : incorrectQuestionIndexes.length > 0
                ? `Jawaban ${formatQuestionIndexes(incorrectQuestionIndexes)} belum tepat. Coba bahas ulang ${formatQuestionIndexes(incorrectQuestionIndexes)} sebelum lanjut.`
                : 'Hebat! Semua jawabanmu benar.'}
        </p>
      </aside>

      <section className="practice-result__answers" aria-label="Status jawaban tiap soal">
        <h2>Jawabanmu</h2>
        <div className="practice-result__grid">
          {questions.map((_, index) => {
            const attempt = attemptsByQuestion.get(index);
            const statusClass = attempt
              ? attempt.isCorrect ? 'is-correct' : 'is-incorrect'
              : 'is-unanswered';
            const statusText = attempt
              ? attempt.isCorrect ? 'benar' : 'belum tepat'
              : 'belum tercatat';
            return (
              <span
                key={index}
                className={`practice-result__answer ${statusClass}`}
                aria-label={`Soal ${index + 1}, ${statusText}`}
              >
                {index + 1}
              </span>
            );
          })}
        </div>
      </section>

      {hasCompleteResults && incorrectQuestionIndexes.length > 0 ? (
        <button
          type="button"
          className="practice-quiz__primary"
          onClick={() => onRetryIncorrect(incorrectQuestionIndexes)}
        >
          Ulangi {incorrectQuestionIndexes.length} soal yang salah
        </button>
      ) : (
        <button type="button" className="practice-quiz__primary" onClick={onRestart}>
          Kerjakan ulang latihan
        </button>
      )}
      <div className="practice-result__secondary-actions">
        <button
          type="button"
          ref={reviewButtonRef}
          className="practice-result__secondary"
          aria-expanded={showReview}
          aria-controls="practice-result-review"
          onClick={() => setShowReview((visible) => !visible)}
        >
          {showReview ? 'Tutup pembahasan' : 'Lihat pembahasan'}
        </button>
        <Link to="/peringkat" className="practice-result__secondary">Peringkat</Link>
      </div>
      {showReview && (
        <div
          className="practice-result__modal-overlay"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeReview();
          }}
        >
          <section
            className="practice-result__modal"
            id="practice-result-review"
            role="dialog"
            aria-modal="true"
            aria-labelledby="practice-result-review-title"
            onKeyDown={(event) => {
              if (event.key === 'Escape') closeReview();
            }}
          >
            <header className="practice-result__modal-header">
              <div>
                <p>Unsur-unsur Multimedia</p>
                <h2 id="practice-result-review-title">Pembahasan</h2>
              </div>
              <button
                type="button"
                className="practice-result__close"
                aria-label="Tutup pembahasan"
                autoFocus
                onClick={closeReview}
              >
                ×
              </button>
            </header>
            <div className="practice-result__review">
              {questions.map((question, index) => {
                const attempt = attemptsByQuestion.get(index);
                if (!attempt) return null;
                return (
                  <article className="practice-result__review-item" key={index}>
                    <h3>{index + 1}. {question.question}</h3>
                    <p>Jawabanmu: {question.options[attempt.selectedAnswer]}</p>
                    {!attempt.isCorrect && (
                      <p>Jawaban yang benar: {question.options[question.answer]}</p>
                    )}
                    <small>{question.explanation}</small>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

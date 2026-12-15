import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { answerPracticeQuestion, getPracticeResult, startPractice } from '../../services/dolanApi.js';
import './practiceQuiz.css';

export default function ApiPractice() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [attempt, setAttempt] = useState(null);
  const [position, setPosition] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [answerText, setAnswerText] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    startPractice(id)
      .then(setAttempt)
      .catch((loadError) => setError(loadError.message));
  }, [id]);

  if (error) {
    return <main className="practice-quiz"><div className="notice"><strong>Latihan tidak dapat dibuka</strong><p>{error}</p></div></main>;
  }
  if (!attempt) return <main className="practice-quiz"><p>Memuat latihan dari API DOLAN...</p></main>;

  const question = attempt.soal[position];
  if (!question) {
    return <main className="practice-quiz"><p>Memuat hasil...</p></main>;
  }

  async function submitAnswer() {
    try {
      const payload = { soalId: question.id, waktuMs: 5000, yakin: 'cukup' };
      if (question.opsi.length) payload.opsiId = selectedOption;
      else payload.isian = answerText;
      const response = await answerPracticeQuestion(attempt.percobaanId, payload);
      setFeedback(response);
      if (response.percobaanSelesai) {
        const finalResult = await getPracticeResult(attempt.percobaanId);
        setResult(finalResult);
      }
    } catch (answerError) {
      setError(answerError.message);
    }
  }

  if (result) {
    return (
      <main className="practice-quiz practice-result">
        <h1>Hasil latihan API</h1>
        <section className="practice-result__hero">
          <div className="practice-result__score"><strong>{result.akurasi}</strong><span>%</span></div>
          <div className="practice-result__hero-copy">
            <h2>{result.kuisJudul}</h2>
            <small>{result.jumlahBenar} dari {result.jumlahSoal} soal benar</small>
          </div>
        </section>
        <button type="button" className="practice-quiz__primary" onClick={() => navigate('/latihan')}>Kembali</button>
      </main>
    );
  }

  return (
    <main className="practice-quiz">
      <header className="practice-quiz__header">
        <div><p className="practice-quiz__eyebrow">Latihan API DOLAN</p><h1>{attempt.kuisJudul}</h1></div>
      </header>
      <p className="practice-quiz__count">Soal {position + 1} / {attempt.soal.length}</p>
      <section className="practice-quiz__question">
        <h2>{question.teks}</h2>
        {question.opsi.length ? (
          <div className="practice-quiz__answers">
            {question.opsi.map((option) => (
              <button
                type="button"
                key={option.id}
                className={`practice-quiz__answer${selectedOption === option.id ? ' is-selected' : ''}`}
                onClick={() => !feedback && setSelectedOption(option.id)}
                disabled={Boolean(feedback)}
              >
                <span className="practice-quiz__letter">{option.huruf}</span><span>{option.teks}</span>
              </button>
            ))}
          </div>
        ) : (
          <input
            type="text"
            value={answerText}
            onChange={(event) => setAnswerText(event.target.value)}
            disabled={Boolean(feedback)}
            placeholder="Jawaban isian"
          />
        )}
      </section>
      {feedback && (
        <div className={`practice-quiz__feedback ${feedback.benar ? 'is-correct' : 'is-incorrect'}`} role="status">
          <strong>{feedback.benar ? 'Jawabanmu benar!' : 'Belum tepat.'}</strong>
          <p>{feedback.kunciTeks}. {feedback.pembahasan}</p>
        </div>
      )}
      {!feedback ? (
        <button
          type="button"
          className="practice-quiz__primary"
          disabled={question.opsi.length ? selectedOption === null : !answerText.trim()}
          onClick={submitAnswer}
        >
          Periksa jawaban
        </button>
      ) : (
        <button
          type="button"
          className="practice-quiz__primary"
          onClick={() => {
            setPosition((value) => value + 1);
            setSelectedOption(null);
            setAnswerText('');
            setFeedback(null);
          }}
        >
          {position === attempt.soal.length - 1 ? 'Lihat hasil' : 'Soal berikutnya'}
        </button>
      )}
    </main>
  );
}

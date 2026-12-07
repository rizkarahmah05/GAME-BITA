import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from '../../components/Icons.jsx';
import { multimediaQuestions } from '../../data/multimediaQuestions.js';
import PracticeResult from './PracticeResult.jsx';
import {
  getPracticeAttempts,
  getPracticeProgress,
  savePracticeAttempts,
  savePracticeProgress,
} from '../../utils/practiceProgress.js';
import './practiceQuiz.css';

const CONFIDENCE_LEVELS = ['Ragu', 'Cukup yakin', 'Yakin'];
const LETTERS = ['A', 'B', 'C', 'D'];

export default function PracticeQuiz() {
  const { id } = useParams();
  const navigate = useNavigate();
  const questionSet = id === 'multimedia-unsur' ? multimediaQuestions : null;
  const totalQuestions = questionSet?.length ?? 0;
  const savedProgress = getPracticeProgress();
  const savedAnswered = Number.isInteger(savedProgress[id]) ? Math.max(savedProgress[id], 0) : 0;
  const questionIndexes = questionSet ? questionSet.map((_, index) => index) : [];
  const [questionQueue, setQuestionQueue] = useState(questionIndexes);
  const [queuePosition, setQueuePosition] = useState(Math.min(savedAnswered, totalQuestions));
  const [isRetryMode, setIsRetryMode] = useState(false);
  const [attempts, setAttempts] = useState(() => getPracticeAttempts(id));
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [confidence, setConfidence] = useState('');
  const [isChecked, setIsChecked] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const isComplete = queuePosition >= questionQueue.length;
  const questionIndex = questionQueue[queuePosition];

  if (!questionSet) {
    return (
      <main className="practice-quiz">
        <button type="button" className="room-back" onClick={() => navigate('/latihan')} aria-label="Kembali ke latihan">
          <ArrowLeft />
        </button>
        <div className="notice">
          <strong>Soal latihan ini belum tersedia.</strong>
          <p>Soal yang tersedia saat ini adalah Unsur-unsur Multimedia.</p>
          <Link className="practice-quiz__menu-link" to="/latihan">Kembali ke menu latihan</Link>
        </div>
      </main>
    );
  }

  function checkAnswer() {
    if (selectedAnswer === null || !confidence || isChecked) return;
    setIsChecked(true);
    const updatedAttempts = [
      ...attempts.filter((attempt) => attempt.questionIndex !== questionIndex),
      {
        questionIndex,
        selectedAnswer,
        confidence,
        isCorrect: selectedAnswer === questionSet[questionIndex].answer,
      },
    ].sort((first, second) => first.questionIndex - second.questionIndex);
    setAttempts(updatedAttempts);
    savePracticeAttempts(id, updatedAttempts);
    if (!isRetryMode) savePracticeProgress(id, questionIndex + 1);
  }

  function moveToNextQuestion() {
    setQueuePosition((position) => position + 1);
    setSelectedAnswer(null);
    setConfidence('');
    setIsChecked(false);
    setShowHint(false);
  }

  function restartQuiz() {
    savePracticeProgress(id, 0);
    savePracticeAttempts(id, []);
    setAttempts([]);
    setQuestionQueue(questionIndexes);
    setQueuePosition(0);
    setIsRetryMode(false);
    setSelectedAnswer(null);
    setConfidence('');
    setIsChecked(false);
    setShowHint(false);
  }

  function retryIncorrectQuestions(questionIndexesToRetry) {
    setQuestionQueue(questionIndexesToRetry);
    setQueuePosition(0);
    setIsRetryMode(true);
    setSelectedAnswer(null);
    setConfidence('');
    setIsChecked(false);
    setShowHint(false);
  }

  if (isComplete) {
    return (
      <PracticeResult
        questions={questionSet}
        attempts={attempts}
        onRetryIncorrect={retryIncorrectQuestions}
        onRestart={restartQuiz}
      />
    );
  }

  const question = questionSet[questionIndex];
  const isCorrect = selectedAnswer === question.answer;

  return (
    <main className="practice-quiz">
      <header className="practice-quiz__header">
        <button type="button" className="practice-quiz__back" onClick={() => navigate('/latihan')} aria-label="Kembali ke latihan">
          <ArrowLeft />
        </button>
        <div>
          <p className="practice-quiz__eyebrow">Latihan mandiri</p>
          <h1>Unsur-unsur Multimedia</h1>
        </div>
      </header>

      <div
        className="practice-quiz__progress"
        role="progressbar"
        aria-label={isRetryMode
          ? `Soal ulang ${queuePosition + 1} dari ${questionQueue.length}`
          : `Soal ${questionIndex + 1} dari ${totalQuestions}`}
        aria-valuemin={0}
        aria-valuemax={isRetryMode ? questionQueue.length : totalQuestions}
        aria-valuenow={queuePosition}
      >
        <span style={{ width: `${queuePosition / questionQueue.length * 100}%` }} />
      </div>

      <p className="practice-quiz__count">
        Soal {questionIndex + 1} <span>/ {totalQuestions}{isRetryMode && ` · Ulang ${queuePosition + 1}/${questionQueue.length}`}</span>
      </p>

      <section className="practice-quiz__question" aria-labelledby="practice-question">
        <h2 id="practice-question">{question.question}</h2>
        <div className="practice-quiz__answers">
          {question.options.map((option, index) => {
            const isSelected = selectedAnswer === index;
            const isAnswer = question.answer === index;
            let answerClass = 'practice-quiz__answer';
            if (isSelected) answerClass += ' is-selected';
            if (isChecked && isCorrect && isAnswer) answerClass += ' is-correct';
            if (isChecked && isSelected && !isAnswer) answerClass += ' is-incorrect';

            return (
              <button
                key={option}
                type="button"
                className={answerClass}
                aria-pressed={isSelected}
                disabled={isChecked}
                onClick={() => setSelectedAnswer(index)}
              >
                <span className="practice-quiz__letter">{LETTERS[index]}</span>
                <span>{option}</span>
              </button>
            );
          })}
        </div>
      </section>

      <fieldset className="practice-quiz__confidence" disabled={isChecked}>
        <legend>Seberapa yakin dengan jawabanmu?</legend>
        <div>
          {CONFIDENCE_LEVELS.map((level) => (
            <button
              key={level}
              type="button"
              className={`practice-quiz__confidence-option${confidence === level ? ' is-selected' : ''}`}
              aria-pressed={confidence === level}
              onClick={() => setConfidence(level)}
            >
              {level}
            </button>
          ))}
        </div>
      </fieldset>

      <aside className="practice-quiz__hint" id="practice-hint" hidden={!showHint}>
        <strong>Petunjuk</strong>
        <p>{question.hint}</p>
      </aside>

      {isChecked && (
        <div className={`practice-quiz__feedback${isCorrect ? ' is-correct' : ' is-incorrect'}`} role="status">
          <strong>{isCorrect ? 'Jawabanmu benar!' : 'Belum tepat.'}</strong>
          {isCorrect && <p>Jawaban yang benar: {LETTERS[question.answer]}. {question.options[question.answer]}</p>}
        </div>
      )}

      <div className="practice-quiz__actions">
        <button
          type="button"
          className="practice-quiz__hint-toggle"
          aria-expanded={showHint}
          aria-controls="practice-hint"
          onClick={() => setShowHint((visible) => !visible)}
        >
          {showHint ? 'Sembunyikan petunjuk' : 'Petunjuk'}
        </button>
        {isChecked ? (
          <button type="button" className="practice-quiz__primary" onClick={moveToNextQuestion}>
            {queuePosition === questionQueue.length - 1 ? 'Selesaikan latihan' : 'Soal berikutnya'}
          </button>
        ) : (
          <button
            type="button"
            className="practice-quiz__primary"
            disabled={selectedAnswer === null || !confidence}
            onClick={checkAnswer}
          >
            Periksa jawaban
          </button>
        )}
      </div>
    </main>
  );
}

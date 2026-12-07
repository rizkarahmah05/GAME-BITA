import { load, save } from './storage.js';
import { PRACTICE_EXERCISES, PRACTICE_QUESTION_COUNT } from '../data/practiceExercises.js';

const STORAGE_KEY = 'bita-practice-progress';
const ATTEMPTS_STORAGE_KEY = 'bita-practice-attempts';

export function getPracticeProgress() {
  const progress = load(STORAGE_KEY, {});
  return progress && typeof progress === 'object' && !Array.isArray(progress) ? progress : {};
}

export function savePracticeProgress(id, answered) {
  save(STORAGE_KEY, { ...getPracticeProgress(), [id]: answered });
}

export function getPracticeAttempts(id) {
  const attempts = load(ATTEMPTS_STORAGE_KEY, {});
  const exerciseAttempts = attempts && typeof attempts === 'object' && !Array.isArray(attempts)
    ? attempts[id]
    : null;
  return Array.isArray(exerciseAttempts)
    ? exerciseAttempts.filter((attempt) => (
      attempt
      && Number.isInteger(attempt.questionIndex)
      && Number.isInteger(attempt.selectedAnswer)
      && typeof attempt.confidence === 'string'
      && typeof attempt.isCorrect === 'boolean'
    ))
    : [];
}

export function savePracticeAttempts(id, attempts) {
  const storedAttempts = load(ATTEMPTS_STORAGE_KEY, {});
  const allAttempts = storedAttempts && typeof storedAttempts === 'object' && !Array.isArray(storedAttempts)
    ? storedAttempts
    : {};
  save(ATTEMPTS_STORAGE_KEY, { ...allAttempts, [id]: attempts });
}

export function getPracticeScoreSummary() {
  const completedScores = PRACTICE_EXERCISES.flatMap(({ id }) => {
    const attemptsByQuestion = new Map(
      getPracticeAttempts(id).map((attempt) => [attempt.questionIndex, attempt]),
    );
    const hasCompleteAttempt = Array.from(
      { length: PRACTICE_QUESTION_COUNT },
      (_, index) => attemptsByQuestion.has(index),
    ).every(Boolean);
    if (!hasCompleteAttempt) return [];

    const correctCount = Array.from({ length: PRACTICE_QUESTION_COUNT }, (_, index) => (
      attemptsByQuestion.get(index)?.isCorrect ? 1 : 0
    )).reduce((total, correct) => total + correct, 0);

    return [{ correctCount }];
  });
  const totalQuestions = completedScores.length * PRACTICE_QUESTION_COUNT;
  const totalCorrect = completedScores.reduce((total, result) => total + result.correctCount, 0);

  return {
    score: totalQuestions ? Math.round((totalCorrect / totalQuestions) * 100) : null,
    completedExercises: completedScores.length,
    totalExercises: PRACTICE_EXERCISES.length,
  };
}

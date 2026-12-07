export const PRACTICE_QUESTION_COUNT = 10;

export const PRACTICE_EXERCISES = [
  { id: 'multimedia-unsur', tag: 'MM', title: 'Unsur-unsur Multimedia', category: 'Multimedia', tone: 'orange' },
  { id: 'multimedia-jenis', tag: 'MM', title: 'Jenis-jenis Multimedia', category: 'Multimedia', tone: 'orange' },
  { id: 'hardware-software', tag: 'HS', title: 'Pengenalan Hardware dan Software', category: 'Hardware Software', tone: 'blue' },
  { id: 'sistem-operasi', tag: 'HS', title: 'Sistem Operasi', category: 'Hardware Software', tone: 'blue' },
  { id: 'konsep-algoritma', tag: 'ALG', title: 'Konsep Dasar Algoritma', category: 'Algoritma', tone: 'teal' },
  { id: 'bahasa-pemrograman', tag: 'ALG', title: 'Pengenalan Bahasa Pemrograman', category: 'Algoritma', tone: 'teal' },
];

export function getAnsweredQuestions(progress, exerciseId) {
  const answered = progress[exerciseId];
  return Number.isInteger(answered)
    ? Math.min(Math.max(answered, 0), PRACTICE_QUESTION_COUNT)
    : 0;
}

export function getExerciseStatus(answered) {
  if (answered >= PRACTICE_QUESTION_COUNT) return { label: 'Selesai', className: 'complete' };
  if (answered > 0) return { label: 'Sedang', className: 'in-progress' };
  return { label: 'Baru', className: 'new' };
}

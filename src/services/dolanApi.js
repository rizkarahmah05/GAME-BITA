const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/$/, '');

async function request(path, options = {}) {
  const token = localStorage.getItem('dolan-token');
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  let body;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    throw new Error(body?.pesan || 'Tidak dapat terhubung ke API DOLAN');
  }
  return body?.data;
}

export function loginStudent(kodeKelas, nis) {
  return request('/mobile/masuk', {
    method: 'POST',
    body: JSON.stringify({ kodeKelas, nis }),
  });
}

export function getMobileHome() {
  return request('/mobile/beranda');
}

export function getPracticeQuizzes() {
  return request('/mobile/latihan');
}

export function startPractice(quizId) {
  return request(`/mobile/latihan/${quizId}/mulai`, { method: 'POST' });
}

export function answerPracticeQuestion(attemptId, answer) {
  return request(`/mobile/latihan/percobaan/${attemptId}/jawab`, {
    method: 'POST',
    body: JSON.stringify(answer),
  });
}

export function getPracticeResult(attemptId) {
  return request(`/mobile/latihan/percobaan/${attemptId}/hasil`);
}

export function getRanking(period = 'minggu') {
  return request(`/mobile/peringkat?periode=${period}`);
}

export function joinRoom(kodeRoom) {
  return request('/mobile/sesi/gabung', {
    method: 'POST',
    body: JSON.stringify({ kodeRoom }),
  });
}

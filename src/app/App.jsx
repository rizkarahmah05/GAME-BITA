import { useState } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import SplashScreen from '../features/splash/SplashScreen.jsx';
import LoginScreen from '../features/auth/LoginScreen.jsx';
import AppLayout from './AppLayout.jsx';
import HomeScreen from '../features/home/HomeScreen.jsx';
import ArenaEntryPage from '../features/arena/ArenaEntryPage.jsx';
import Practice from '../pages/Practice/Practice.jsx';
import Leaderboard from '../pages/Leaderboard/Leaderboard.jsx';
import Profile from '../pages/Profile/Profile.jsx';
import GamePlaceholder from '../pages/Game/GamePlaceholder.jsx';
import PracticeQuiz from '../pages/Practice/PracticeQuiz.jsx';

export default function App() {
  const [splashDone, setSplashDone] = useState(false);
  const [student, setStudent] = useState(() => {
    const savedStudent = localStorage.getItem('bita-student');
    return savedStudent ? JSON.parse(savedStudent) : null;
  });

  if (!splashDone) {
    return (
      <div className="app-shell">
        <SplashScreen onFinish={() => setSplashDone(true)} />
      </div>
    );
  }

  if (!student) {
    return (
      <div className="app-shell">
        <LoginScreen onLogin={(email) => {
          const name = email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
          const profile = { name, email, grade: '8', school: 'SMP Nurul Huda' };
          window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#/`);
          localStorage.setItem('bita-student', JSON.stringify(profile));
          setStudent(profile);
        }} />
      </div>
    );
  }

  return (
    <HashRouter>
      <div className="app-shell">
        <Routes>
          <Route element={<AppLayout student={student} />}>
            <Route path="/" element={<HomeScreen />} />
            <Route path="/latihan" element={<Practice />} />
            <Route path="/peringkat" element={<Leaderboard />} />
            <Route path="/profil" element={<Profile student={student} onSave={(profile) => {
              localStorage.setItem('bita-student', JSON.stringify(profile));
              setStudent(profile);
            }} onLogout={() => {
              localStorage.removeItem('bita-student');
              setStudent(null);
            }} />}
            />
          </Route>
          <Route path="/arena" element={<ArenaEntryPage student={student} />} />
          <Route path="/latihan/:id" element={<PracticeQuiz />} />
          <Route path="/room" element={<Navigate to="/arena" replace />} />
          {/* Slot integrasi game: Dewi (game-1) & Alfi (game-2). Lihat docs/INTEGRASI.md */}
          <Route path="/game/:id" element={<GamePlaceholder />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </HashRouter>
  );
}

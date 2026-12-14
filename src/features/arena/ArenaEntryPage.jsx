import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import JoinScreen from '../../components/JoinScreen.jsx';
import QuizScreen from '../../components/QuizScreen.jsx';
import ResultScreen from '../../components/ResultScreen.jsx';
import SoundToggle from '../../components/SoundToggle.jsx';
import TerritoryGrid from '../../components/TerritoryGrid.jsx';
import { seedGrid } from '../../data/game.js';
import { claimCells } from '../../utils/grid.js';
import { load, save } from '../../utils/storage.js';
import { play, setMusicWanted } from '../../services/sound.js';
import './arenaEntry.css';
import { joinRoom } from '../../services/dolanApi.js';

const freshQuiz = () => ({ i: 0, score: 0, sel: null, gain: 0, secs: 0, t0: Date.now(), hist: [] });

export default function ArenaEntryPage({ student }) {
  const navigate = useNavigate();
  const [screen, setScreen] = useState('join');
  const [name, setName] = useState(student.name);
  const [room, setRoom] = useState('');
  const [quiz, setQuiz] = useState(freshQuiz);
  const [cells, setCells] = useState(seedGrid);

  const enter = async (roomCode, nickname) => {
    try {
      await joinRoom(roomCode);
      setRoom(roomCode);
    } catch (error) {
      window.alert(error.message);
      return;
    }
    if (nickname) {
      setName(nickname);
      save('bita_name', nickname);
    }
    setQuiz(freshQuiz());
    setScreen('quiz');
  };

  const restart = () => {
    setQuiz(freshQuiz());
    setScreen('quiz');
  };
  const claim = (correct) => setCells((current) => claimCells(current, correct));
  const finish = (score) => {
    if (score > load('bita_best', 0)) save('bita_best', score);
  };

  useEffect(() => {
    setMusicWanted(screen !== 'join');
    return () => setMusicWanted(false);
  }, [screen]);

  let content;
  if (screen === 'join') {
    content = <JoinScreen defaultName={name} onEnter={enter} onGrid={() => setScreen('grid')} onHome={() => navigate('/')} />;
  } else if (screen === 'quiz') {
    content = <QuizScreen key={quiz.i} name={name} room={room} st={quiz} setSt={setQuiz} claim={claim} go={setScreen} />;
  } else if (screen === 'hasil') {
    content = (
      <ResultScreen
        name={name}
        st={quiz}
        setSt={setQuiz}
        go={setScreen}
        onRestart={restart}
        onExit={() => navigate('/')}
        onFinish={finish}
      />
    );
  } else {
    content = (
      <TerritoryGrid
        cells={cells}
        onBack={() => setScreen('join')}
        onReset={() => setCells(seedGrid())}
      />
    );
  }

  const playButtonSound = (event) => {
    if (event.target.closest('button:not(.tile)')) play('click');
  };

  return (
    <div className="arena-page" onClickCapture={playButtonSound}>
      <div className="arena-sound">
        <SoundToggle variant="onblue" />
      </div>
      {content}
    </div>
  );
}

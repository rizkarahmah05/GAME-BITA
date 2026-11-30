const MUTE_KEY = 'bita.muted';
const LEGACY_MUTE_KEY = 'bita_muted';
let ctx = null;

function readMuted() {
  try {
    const saved = localStorage.getItem(MUTE_KEY);
    if (saved !== null) {
      localStorage.removeItem(LEGACY_MUTE_KEY);
      return saved === '1';
    }

    const legacy = localStorage.getItem(LEGACY_MUTE_KEY);
    if (legacy === null) return false;

    const value = legacy === '1' || JSON.parse(legacy) === true;
    localStorage.setItem(MUTE_KEY, value ? '1' : '0');
    localStorage.removeItem(LEGACY_MUTE_KEY);
    return value;
  } catch (error) {
    console.warn('Tidak dapat membaca preferensi suara.', error);
    return false;
  }
}

let muted = readMuted();
let wantMusic = false;
let musicTimer = null;
let musicGain = null;
let nextMusicTime = 0;
let musicStep = 0;

export const isMuted = () => muted;

export function setMuted(value) {
  muted = value;
  try {
    localStorage.setItem(MUTE_KEY, value ? '1' : '0');
    localStorage.removeItem(LEGACY_MUTE_KEY);
  } catch (error) {
    console.warn('Tidak dapat menyimpan preferensi suara.', error);
  }
  syncMusic();
}

function getCtx() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    try {
      ctx = new C();
    } catch (error) {
      console.warn('Tidak dapat membuat konteks audio.', error);
      return null;
    }
  }
  return ctx;
}

async function resumeCtx(audioContext) {
  if (audioContext.state === 'suspended') {
    try {
      await audioContext.resume();
    } catch (error) {
      console.warn('Tidak dapat memulai audio.', error);
      return false;
    }
  }
  return audioContext.state === 'running';
}

function tone(audioContext, freq, start, dur, type = 'sine', vol = 0.18, endFreq, destination, attack = 0) {
  const o = audioContext.createOscillator();
  const g = audioContext.createGain();
  const at = audioContext.currentTime + start;
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, at + dur);
  if (attack > 0) {
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + attack);
  } else {
    g.gain.setValueAtTime(vol, at);
  }
  g.gain.exponentialRampToValueAtTime(0.001, at + dur);
  o.connect(g).connect(destination || audioContext.destination);
  o.start(at);
  o.stop(at + dur + 0.02);
}

const SOUNDS = {
  click: (a) => tone(a, 660, 0, 0.07, 'triangle', 0.12),
  correct: (a) => [523, 659, 784].forEach((f, i) => tone(a, f, i * 0.11, 0.22, 'triangle', 0.2)),
  wrong: (a) => {
    tone(a, 220, 0, 0.2, 'sawtooth', 0.12);
    tone(a, 150, 0.18, 0.35, 'sawtooth', 0.12, 90);
  },
  timeout: (a) => tone(a, 300, 0, 0.5, 'square', 0.1, 120),
  finish: (a) => [523, 659, 784, 1047].forEach((f, i) => tone(a, f, i * 0.13, 0.3, 'triangle', 0.2)),
};

export function play(name) {
  if (muted) return;
  const sound = SOUNDS[name];
  if (!sound) {
    console.warn(`Efek suara tidak dikenal: ${name}`);
    return;
  }

  const audioContext = getCtx();
  if (!audioContext) return;

  const playSound = () => {
    if (muted) return;
    try {
      sound(audioContext);
    } catch (error) {
      console.warn(`Tidak dapat memutar efek suara "${name}".`, error);
    }
  };

  if (audioContext.state === 'suspended') {
    audioContext.resume().then(playSound).catch((error) => {
      console.warn('Tidak dapat memulai audio.', error);
    });
  } else if (audioContext.state === 'running') {
    playSound();
  }
}

export async function playIntro() {
  if (muted) return false;
  const audioContext = getCtx();
  if (!audioContext || !(await resumeCtx(audioContext))) return false;
  [523.25, 659.25, 783.99].forEach((freq, i) => tone(audioContext, freq, i * 0.16, 0.5, 'sine', 0.1, undefined, undefined, 0.03));
  return true;
}

export async function playTap() {
  if (muted) return;
  const audioContext = getCtx();
  if (!audioContext || !(await resumeCtx(audioContext))) return;
  tone(audioContext, 660, 0, 0.08, 'sine', 0.05, undefined, undefined, 0.03);
}

const CHORDS = [
  [261.63, 329.63, 392.0],
  [220.0, 261.63, 329.63],
  [174.61, 220.0, 261.63],
  [196.0, 246.94, 293.66],
];
const BASS = [130.81, 110.0, 87.31, 98.0];
const ARP = [0, 1, 2, 1, 0, 1, 2, 1];
const MUSIC_STEP = 0.25;

function scheduleMusic() {
  const audioContext = getCtx();
  if (!audioContext) return;

  while (nextMusicTime < audioContext.currentTime + 0.4) {
    const bar = Math.floor(musicStep / 8) % 4;
    const note = musicStep % 8;
    const start = Math.max(0, nextMusicTime - audioContext.currentTime);
    tone(audioContext, CHORDS[bar][ARP[note]] * 2, start, 0.22, 'triangle', 0.07, undefined, musicGain);
    if (note % 4 === 0) tone(audioContext, BASS[bar], start, 0.45, 'sine', 0.13, undefined, musicGain);
    if (note === 7 && bar % 2 === 1) tone(audioContext, CHORDS[bar][2] * 4, start, 0.12, 'square', 0.025, undefined, musicGain);
    nextMusicTime += MUSIC_STEP;
    musicStep++;
  }
}

function stopMusic() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
  if (musicGain) {
    try {
      musicGain.disconnect();
    } catch (error) {
      console.warn('Tidak dapat menghentikan saluran musik.', error);
    }
    musicGain = null;
  }
}

function syncMusic() {
  if (wantMusic && !muted && !musicTimer) {
    const audioContext = getCtx();
    if (!audioContext) return;
    if (audioContext.state === 'suspended') {
      audioContext.resume().catch((error) => console.warn('Tidak dapat memulai musik.', error));
    }
    musicGain = audioContext.createGain();
    musicGain.gain.value = 0.55;
    musicGain.connect(audioContext.destination);
    nextMusicTime = audioContext.currentTime + 0.05;
    musicStep = 0;
    musicTimer = setInterval(scheduleMusic, 100);
  } else if ((!wantMusic || muted) && musicTimer) {
    stopMusic();
  }
}

export function setMusicWanted(value) {
  wantMusic = value;
  syncMusic();
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) {
      ctx.suspend().catch((error) => console.warn('Tidak dapat menjeda audio.', error));
    } else if (!muted) {
      ctx.resume().catch((error) => console.warn('Tidak dapat melanjutkan audio.', error));
    }
  });
}

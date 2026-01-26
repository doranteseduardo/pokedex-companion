const audioContext = typeof window !== "undefined" ? new (window.AudioContext || (window as any).webkitAudioContext)() : null;

function playTone(frequency: number, duration: number, type: OscillatorType = "sine", volume: number = 0.3) {
  if (!audioContext) return;
  
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  oscillator.frequency.value = frequency;
  oscillator.type = type;
  
  gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
  
  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + duration);
}

function playChord(frequencies: number[], duration: number, type: OscillatorType = "sine", volume: number = 0.15) {
  frequencies.forEach(freq => playTone(freq, duration, type, volume));
}

export const sounds = {
  correct: () => {
    playTone(523.25, 0.1, "sine", 0.3);
    setTimeout(() => playTone(659.25, 0.1, "sine", 0.3), 100);
    setTimeout(() => playTone(783.99, 0.15, "sine", 0.3), 200);
  },
  
  wrong: () => {
    playTone(200, 0.15, "sawtooth", 0.2);
    setTimeout(() => playTone(150, 0.2, "sawtooth", 0.15), 150);
  },
  
  win: () => {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((note, i) => {
      setTimeout(() => playTone(note, 0.2, "sine", 0.25), i * 100);
    });
  },
  
  achievement: () => {
    playChord([523.25, 659.25, 783.99], 0.3, "sine", 0.2);
    setTimeout(() => playChord([587.33, 739.99, 880], 0.4, "sine", 0.2), 300);
  },
  
  click: () => {
    playTone(800, 0.05, "sine", 0.1);
  },
  
  flip: () => {
    playTone(400, 0.08, "triangle", 0.15);
  },
  
  match: () => {
    playTone(600, 0.1, "sine", 0.2);
    setTimeout(() => playTone(800, 0.15, "sine", 0.2), 100);
  },
  
  countdown: () => {
    playTone(440, 0.1, "square", 0.1);
  },
  
  start: () => {
    playTone(440, 0.1, "sine", 0.2);
    setTimeout(() => playTone(554.37, 0.1, "sine", 0.2), 100);
    setTimeout(() => playTone(659.25, 0.15, "sine", 0.25), 200);
  },
  
  reveal: () => {
    playTone(300, 0.3, "sine", 0.15);
    playTone(450, 0.3, "sine", 0.1);
  },
};

export function useSoundEnabled(): [boolean, (enabled: boolean) => void] {
  const stored = typeof localStorage !== "undefined" ? localStorage.getItem("soundEnabled") : null;
  const isEnabled = stored !== "false";
  
  const setEnabled = (enabled: boolean) => {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem("soundEnabled", String(enabled));
    }
  };
  
  return [isEnabled, setEnabled];
}

export function playSound(soundName: keyof typeof sounds) {
  const stored = typeof localStorage !== "undefined" ? localStorage.getItem("soundEnabled") : null;
  if (stored === "false") return;
  
  if (audioContext?.state === "suspended") {
    audioContext.resume();
  }
  
  sounds[soundName]?.();
}

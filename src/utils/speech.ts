let speaking = false;

export const speak = (text: string, rate: number = 1.1, pitch: number = 1.3) => {
  if (!('speechSynthesis' in window)) {
    console.warn('Speech synthesis not supported in this browser.');
    return;
  }

  try {
    // Stop any currently speaking voice to keep feedback fast and relevant
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = rate; // slightly faster for a lively feel
    utterance.pitch = pitch; // slightly higher pitch to sound kid-friendly

    // Try to find a nice English voice
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(v => 
      v.lang.startsWith('en-US') && v.name.toLowerCase().includes('google') ||
      v.lang.startsWith('en') && v.name.toLowerCase().includes('female') ||
      v.lang.startsWith('en')
    );

    if (englishVoice) {
      utterance.voice = englishVoice;
    }

    utterance.onstart = () => {
      speaking = true;
    };
    utterance.onend = () => {
      speaking = false;
    };
    utterance.onerror = () => {
      speaking = false;
    };

    window.speechSynthesis.speak(utterance);
  } catch (e) {
    console.warn('Speech synthesis failed:', e);
  }
};

export const speakLetter = (letter: string) => {
  speak(letter.toUpperCase(), 0.9, 1.4);
};

export const speakLetterAndWord = (letter: string, word: string) => {
  speak(`${letter}! It's for ${word}!`, 1.0, 1.35);
};

export const speakPraise = () => {
  const praises = [
    'Superb slicing!',
    'Great job!',
    'Incredible cuts!',
    'Awesome alphabet runner!',
    'You are a true spelling ninja!',
    'Amazing!',
    'Wow! Outstanding!'
  ];
  const phrase = praises[Math.floor(Math.random() * praises.length)];
  speak(phrase, 1.1, 1.35);
};

import { AlphabetItem } from '../types';

export const alphabetData: AlphabetItem[] = [
  { letter: 'A', word: 'Apple', color: '#ff4d4d', emoji: '🍎', icon: 'apple', phonetic: 'ah-ple' },
  { letter: 'B', word: 'Banana', color: '#ffeb3b', emoji: '🍌', icon: 'banana', phonetic: 'buh-nah-nuh' },
  { letter: 'C', word: 'Cat', color: '#4caf50', emoji: '🐱', icon: 'cat', phonetic: 'kat' },
  { letter: 'D', word: 'Dog', color: '#2196f3', emoji: '🐶', icon: 'dog', phonetic: 'dog' },
  { letter: 'E', word: 'Elephant', color: '#9c27b0', emoji: '🐘', icon: 'elephant', phonetic: 'eh-luh-funt' },
  { letter: 'F', word: 'Fish', color: '#ff9800', emoji: '🐟', icon: 'fish', phonetic: 'fish' },
  { letter: 'G', word: 'Grape', color: '#9c27b0', emoji: '🍇', icon: 'grape', phonetic: 'grayp' },
  { letter: 'H', word: 'Hat', color: '#795548', emoji: '🎩', icon: 'hat', phonetic: 'hat' },
  { letter: 'I', word: 'Ice-cream', color: '#e91e63', emoji: '🍦', icon: 'ice-cream', phonetic: 'ice-creem' },
  { letter: 'J', word: 'Jelly', color: '#ff5722', emoji: '🍮', icon: 'jelly', phonetic: 'jeh-lee' },
  { letter: 'K', word: 'Kite', color: '#00bcd4', emoji: '🪁', icon: 'kite', phonetic: 'kite' },
  { letter: 'L', word: 'Lion', color: '#ffc107', emoji: '🦁', icon: 'lion', phonetic: 'lie-un' },
  { letter: 'M', word: 'Monkey', color: '#8d6e63', emoji: '🐵', icon: 'monkey', phonetic: 'mung-kee' },
  { letter: 'N', word: 'Nest', color: '#cddc39', emoji: '🪹', icon: 'nest', phonetic: 'nest' },
  { letter: 'O', word: 'Orange', color: '#ff9800', emoji: '🍊', icon: 'orange', phonetic: 'or-enj' },
  { letter: 'P', word: 'Picnic', color: '#ff5722', emoji: '🧺', icon: 'picnic', phonetic: 'pik-nik' },
  { letter: 'Q', word: 'Queen', color: '#3f51b5', emoji: '👑', icon: 'queen', phonetic: 'kween' },
  { letter: 'R', word: 'Robot', color: '#607d8b', emoji: '🤖', icon: 'robot', phonetic: 'roh-bot' },
  { letter: 'S', word: 'Sun', color: '#ffeb3b', emoji: '☀️', icon: 'sun', phonetic: 'sun' },
  { letter: 'T', word: 'Train', color: '#03a9f4', emoji: '🚂', icon: 'train', phonetic: 'trayn' },
  { letter: 'U', word: 'Umbrella', color: '#e040fb', emoji: '☔', icon: 'umbrella', phonetic: 'um-brel-uh' },
  { letter: 'V', word: 'Violin', color: '#8e24aa', emoji: '🎻', icon: 'violin', phonetic: 'vie-uh-lin' },
  { letter: 'W', word: 'Watermelon', color: '#4caf50', emoji: '🍉', icon: 'watermelon', phonetic: 'wah-ter-mel-un' },
  { letter: 'X', word: 'Xylophone', color: '#00e676', emoji: '🪘', icon: 'xylophone', phonetic: 'zi-loh-fone' },
  { letter: 'Y', word: 'Yo-yo', color: '#ff1744', emoji: '🪀', icon: 'yoyo', phonetic: 'yoh-yoh' },
  { letter: 'Z', word: 'Zebra', color: '#37474f', emoji: '🦓', icon: 'zebra', phonetic: 'zee-bruh' }
];

export const getAlphabetItem = (letter: string): AlphabetItem => {
  const upper = letter.toUpperCase();
  return alphabetData.find(item => item.letter === upper) || {
    letter: upper,
    word: 'Letter ' + upper,
    color: '#ffc107',
    emoji: '⭐',
    icon: 'star',
    phonetic: upper
  };
};

export const wordList = [
  'CAT', 'DOG', 'SUN', 'HAT', 'KITE', 'LION', 'FISH', 'FROG', 'NEST', 'TRAIN', 'BALL', 'CAKE', 'STAR'
];

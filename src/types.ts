export type GameMode = 'MENU' | 'CLASSIC' | 'AZ_ORDER' | 'WORD_SPELL' | 'TRACING';

export interface AlphabetItem {
  letter: string;
  word: string;
  color: string;
  emoji: string;
  icon: string;
  phonetic: string;
}

export interface SliceableItem {
  id: string;
  letter: string;
  word: string;
  emoji: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  isSliced: boolean;
  sliceAngle: number;
  sliceProgress: number; // 0 to 1 for split animation
  leftPieceX: number;
  leftPieceY: number;
  rightPieceX: number;
  rightPieceY: number;
  color: string;
  isWrong?: boolean; // AZ_ORDER mistakes
  createdAt: number;
}

export interface TouchPoint {
  x: number;
  y: number;
  time: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  decay: number;
  gravity?: number;
  angle?: number;
  spin?: number;
}

export interface TracingPoint {
  x: number;
  y: number;
}

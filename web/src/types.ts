export interface PuzzleView {
  id: string;
  title: string;
  prompt: string;
  unlocked: boolean;
  solved: boolean;
  hintsUsed: number;
  hintsLeft: number;
}

export interface RoomState {
  room: { id: string; name: string; intro: string };
  playerName: string;
  finished: boolean;
  puzzles: PuzzleView[];
}

export interface ScoreEntry {
  playerName: string;
  score: number;
  seconds: number;
  hintsUsed: number;
}

import { EscapeRoom } from "./engine";

interface Entry {
  sessionId: string;
  playerName: string;
  score: number;
  seconds: number;
  hintsUsed: number;
  at: string;
}

const entries = new Map<string, Entry>();

export class Leaderboard {
  /**
   * The browser asks to be put on the board. We don't take its word for anything:
   * we ask the game engine ourselves whether this session really escaped, and what it scored.
   */
  static async submitScore(sessionId: string): Promise<string> {
    let result;
    try {
      result = JSON.parse(await EscapeRoom.checkRoomCompletion(sessionId));
    } catch (err) {
      return JSON.stringify({ accepted: false, reason: `Engine couldn't find that game: ${(err as Error).message}` });
    }
    if (!result.completed) {
      return JSON.stringify({ accepted: false, reason: `Not finished: ${result.solved} of ${result.total} puzzles solved.` });
    }
    if (entries.has(sessionId)) {
      return JSON.stringify({ accepted: false, reason: "This game is already on the board." });
    }
    entries.set(sessionId, {
      sessionId,
      playerName: result.playerName,
      score: result.score,
      seconds: result.seconds,
      hintsUsed: result.hintsUsed,
      at: new Date().toISOString(),
    });
    return JSON.stringify({ accepted: true, score: result.score });
  }

  static getTopScores(limit: number): string {
    const top = [...entries.values()]
      .sort((a, b) => b.score - a.score || a.seconds - b.seconds)
      .slice(0, Math.max(1, Math.min(limit, 50)));
    return JSON.stringify(top.map(({ sessionId, ...rest }) => rest));
  }
}

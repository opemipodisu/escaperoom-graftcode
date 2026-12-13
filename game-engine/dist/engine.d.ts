export declare class EscapeRoom {
    /** Starts a new game and returns its session id. */
    static startSession(playerName: string): string;
    /** What the player is allowed to see: prompts and progress, never answers. */
    static getPuzzleState(sessionId: string): string;
    /** Checks an answer on the server. Returns whether it was right, never what the right answer is. */
    static validateAnswer(sessionId: string, puzzleId: string, answer: string): string;
    /** Gives the next hint for a puzzle and counts it against the score. */
    static getAvailableHint(sessionId: string, puzzleId: string): string;
    /** The source of truth for "did they really escape?" and their score. */
    static checkRoomCompletion(sessionId: string): string;
}

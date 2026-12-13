export declare class Leaderboard {
    /**
     * The browser asks to be put on the board. We don't take its word for anything:
     * we ask the game engine ourselves whether this session really escaped, and what it scored.
     */
    static submitScore(sessionId: string): Promise<string>;
    static getTopScores(limit: number): string;
}

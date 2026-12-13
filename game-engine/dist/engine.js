"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EscapeRoom = void 0;
const crypto_1 = require("crypto");
const room_1 = require("./room");
// Sessions live in the memory of whichever process runs the engine.
// When the engine runs in Gateway, every Caller shares this map.
const sessions = new Map();
function getSession(sessionId) {
    const session = sessions.get(sessionId);
    if (!session)
        throw new Error(`Unknown session: ${sessionId}`);
    return session;
}
function isUnlocked(session, requires) {
    return requires.every((id) => session.progress[id].solved);
}
class EscapeRoom {
    /** Starts a new game and returns its session id. */
    static startSession(playerName) {
        const session = {
            id: (0, crypto_1.randomUUID)(),
            playerName: playerName.trim().slice(0, 40) || "Anonymous",
            startedAt: Date.now(),
            finishedAt: null,
            progress: Object.fromEntries(room_1.ROOM.puzzles.map((p) => [p.id, { solved: false, wrongAttempts: 0, hintsUsed: 0 }])),
        };
        sessions.set(session.id, session);
        return session.id;
    }
    /** What the player is allowed to see: prompts and progress, never answers. */
    static getPuzzleState(sessionId) {
        const session = getSession(sessionId);
        return JSON.stringify({
            room: { id: room_1.ROOM.id, name: room_1.ROOM.name, intro: room_1.ROOM.intro },
            playerName: session.playerName,
            finished: session.finishedAt !== null,
            puzzles: room_1.ROOM.puzzles.map((p) => {
                const progress = session.progress[p.id];
                const unlocked = isUnlocked(session, p.requires);
                return {
                    id: p.id,
                    title: p.title,
                    prompt: unlocked ? p.prompt : "Locked. Solve the other puzzles first.",
                    unlocked,
                    solved: progress.solved,
                    hintsUsed: progress.hintsUsed,
                    hintsLeft: p.hints.length - progress.hintsUsed,
                };
            }),
        });
    }
    /** Checks an answer on the server. Returns whether it was right, never what the right answer is. */
    static validateAnswer(sessionId, puzzleId, answer) {
        const session = getSession(sessionId);
        const puzzle = room_1.ROOM.puzzles.find((p) => p.id === puzzleId);
        if (!puzzle)
            return JSON.stringify({ correct: false, message: "No such puzzle." });
        const progress = session.progress[puzzle.id];
        if (progress.solved)
            return JSON.stringify({ correct: true, message: "Already solved." });
        if (!isUnlocked(session, puzzle.requires)) {
            return JSON.stringify({ correct: false, message: "This puzzle is still locked." });
        }
        const correct = puzzle.answers.some((a) => (0, room_1.normalise)(a) === (0, room_1.normalise)(answer));
        if (correct) {
            progress.solved = true;
            if (room_1.ROOM.puzzles.every((p) => session.progress[p.id].solved))
                session.finishedAt = Date.now();
            return JSON.stringify({ correct: true, message: "Correct! Something clicks somewhere in the lab." });
        }
        progress.wrongAttempts += 1;
        return JSON.stringify({ correct: false, message: "That's not it. Try again." });
    }
    /** Gives the next hint for a puzzle and counts it against the score. */
    static getAvailableHint(sessionId, puzzleId) {
        const session = getSession(sessionId);
        const puzzle = room_1.ROOM.puzzles.find((p) => p.id === puzzleId);
        if (!puzzle)
            return JSON.stringify({ hint: null, message: "No such puzzle." });
        const progress = session.progress[puzzle.id];
        if (progress.solved)
            return JSON.stringify({ hint: null, message: "You've already solved this one." });
        if (progress.hintsUsed >= puzzle.hints.length) {
            return JSON.stringify({ hint: null, message: "No hints left for this one." });
        }
        const hint = puzzle.hints[progress.hintsUsed];
        progress.hintsUsed += 1;
        return JSON.stringify({ hint, hintsLeft: puzzle.hints.length - progress.hintsUsed });
    }
    /** The source of truth for "did they really escape?" and their score. */
    static checkRoomCompletion(sessionId) {
        const session = getSession(sessionId);
        const all = Object.values(session.progress);
        const solved = all.filter((p) => p.solved).length;
        const completed = solved === all.length;
        const hintsUsed = all.reduce((n, p) => n + p.hintsUsed, 0);
        const wrongAttempts = all.reduce((n, p) => n + p.wrongAttempts, 0);
        const seconds = completed ? Math.round((session.finishedAt - session.startedAt) / 1000) : null;
        const score = completed ? Math.max(0, 1000 - hintsUsed * 50 - wrongAttempts * 10 - seconds) : 0;
        return JSON.stringify({
            sessionId,
            playerName: session.playerName,
            completed,
            solved,
            total: all.length,
            hintsUsed,
            wrongAttempts,
            seconds,
            score,
        });
    }
}
exports.EscapeRoom = EscapeRoom;

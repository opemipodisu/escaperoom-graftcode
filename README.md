# The Locked Lab: an escape room on a shared TypeScript game engine

One game engine, used by three Callers through the same Graft:

```
game-engine/   Receiver: EscapeRoom (startSession, getPuzzleState, validateAnswer,
               getAvailableHint, checkRoomCompletion). Answers never leave this package.
leaderboard/   Node backend. Receiver for the browser (Leaderboard.submitScore, getTopScores)
               AND Caller of the engine: it re-checks every finished game before saving it.
web/           React app (Vite). Calls the engine and the leaderboard over WebSocket.
selftest/      Node script that plays the whole room with the engine loaded in-process.
```

## Run it

Needs Node.js 22+ and Graftcode Gateway (`gg`).

```bash
# 1. Game engine (terminal 1, keep it running)
cd game-engine && npm install && npm run build
npm run serve                     # gg on 8080, prints an npm install command

# 2. Leaderboard (terminal 2)
cd leaderboard && npm install
npm install --registry <from terminal 1> @graft/npm-game-engine@1.0.0
npm run build
npm run serve                     # gg on 8090, prints another npm install command

# 3. Web (terminal 3)
cd web && npm install
npm install --registry <from terminal 1> @graft/npm-game-engine@1.0.0
npm install --registry <from terminal 2> @graft/npm-leaderboard@1.0.0
npm run dev                       # http://localhost:5173

# 4. In-process self-test (any time, no Gateway needed)
cd selftest && npm install
npm install --registry <from terminal 1> @graft/npm-game-engine@1.0.0
npm test
```

The answers are in `game-engine/src/room.ts` if you get stuck. The browser never sees them.

## Things to try

- Open the browser's network tab: the WebSocket frames carry method calls and results, never answers.
- Call `Leaderboard.submitScore` with a made-up session id, or before finishing: it's refused.
- Restart the engine Gateway mid-game: sessions are in memory, so the game is gone.
  That's the "state lives where the engine runs" lesson from the post.

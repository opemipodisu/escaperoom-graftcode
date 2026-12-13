import { useEffect, useState } from "react";
import { EscapeRoom, Leaderboard } from "./grafts";
import type { PuzzleView, RoomState, ScoreEntry } from "./types";

export default function App() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [state, setState] = useState<RoomState | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function refresh(id: string) {
    setState(JSON.parse(await EscapeRoom.getPuzzleState(id)));
  }

  async function start(name: string) {
    try {
      const id = await EscapeRoom.startSession(name);
      setSessionId(id);
      await refresh(id);
    } catch (err) {
      setError(`Can't reach the game engine: ${(err as Error).message}`);
    }
  }

  if (error) return <main><p className="error">{error}</p></main>;
  if (!sessionId || !state) return <StartScreen onStart={start} />;

  return (
    <main>
      <h1>{state.room.name}</h1>
      <p className="intro">{state.room.intro}</p>
      <div className="puzzles">
        {state.puzzles.map((p) => (
          <PuzzleCard key={p.id} sessionId={sessionId} puzzle={p} onChange={() => refresh(sessionId)} />
        ))}
      </div>
      {state.finished && <Finish sessionId={sessionId} />}
    </main>
  );
}

function StartScreen({ onStart }: { onStart: (name: string) => void }) {
  const [name, setName] = useState("");
  return (
    <main className="start">
      <h1>The Locked Lab</h1>
      <p>Four puzzles stand between you and the door. Hints cost points.</p>
      <form onSubmit={(e) => { e.preventDefault(); onStart(name); }}>
        <input aria-label="Your name" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
        <button type="submit">Start the clock</button>
      </form>
    </main>
  );
}

function PuzzleCard({ sessionId, puzzle, onChange }: { sessionId: string; puzzle: PuzzleView; onChange: () => void }) {
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [hints, setHints] = useState<string[]>([]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    // The browser never knows the answer. It just asks the engine.
    const result = JSON.parse(await EscapeRoom.validateAnswer(sessionId, puzzle.id, answer));
    setFeedback(result.message);
    if (result.correct) onChange();
  }

  async function askForHint() {
    const result = JSON.parse(await EscapeRoom.getAvailableHint(sessionId, puzzle.id));
    if (result.hint) setHints((h) => [...h, result.hint]);
    else setFeedback(result.message);
    onChange();
  }

  return (
    <section className={`card ${puzzle.solved ? "solved" : ""} ${puzzle.unlocked ? "" : "locked"}`} aria-label={puzzle.title}>
      <h2>{puzzle.solved ? "✓ " : ""}{puzzle.title}</h2>
      <p>{puzzle.prompt}</p>
      {hints.map((h) => <p key={h} className="hint">Hint: {h}</p>)}
      {puzzle.unlocked && !puzzle.solved && (
        <form onSubmit={submit}>
          <input aria-label={`Answer for ${puzzle.title}`} value={answer} onChange={(e) => setAnswer(e.target.value)} />
          <button type="submit">Try it</button>
          <button type="button" className="secondary" disabled={puzzle.hintsLeft === 0} onClick={askForHint}>
            Hint ({puzzle.hintsLeft} left)
          </button>
        </form>
      )}
      {feedback && !puzzle.solved && <p className="feedback">{feedback}</p>}
    </section>
  );
}

function Finish({ sessionId }: { sessionId: string }) {
  const [result, setResult] = useState<string | null>(null);
  const [top, setTop] = useState<ScoreEntry[]>([]);

  useEffect(() => {
    (async () => {
      // We only send the session id. The leaderboard asks the engine for the real score itself.
      const r = JSON.parse(await Leaderboard.submitScore(sessionId));
      setResult(r.accepted ? `You escaped! Score: ${r.score}` : `Not recorded: ${r.reason}`);
      setTop(JSON.parse(await Leaderboard.getTopScores(5)));
    })();
  }, [sessionId]);

  return (
    <section className="finish">
      <h2>{result ?? "Checking your escape..."}</h2>
      {top.length > 0 && (
        <ol>
          {top.map((e, i) => (
            <li key={i}>{e.playerName}: {e.score} points ({e.seconds}s, {e.hintsUsed} hints)</li>
          ))}
        </ol>
      )}
    </section>
  );
}

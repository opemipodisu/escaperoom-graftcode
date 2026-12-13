// Plays the whole room in-process: no Gateway, no network.
// graftcode-config.json in this folder tells the same Graft to load the engine into this process.
import { EscapeRoom } from "@graft/npm-game-engine";

const solutions = { clock: "2015", cipher: "open sesame", riddle: "keyboard", keypad: "528" };
const started = performance.now();

const id = await EscapeRoom.startSession("Self-test bot");
for (const [puzzleId, answer] of Object.entries(solutions)) {
  const { correct, message } = JSON.parse(await EscapeRoom.validateAnswer(id, puzzleId, answer));
  console.log(`${correct ? "PASS" : "FAIL"}  ${puzzleId.padEnd(7)} ${message}`);
  if (!correct) process.exit(1);
}
const result = JSON.parse(await EscapeRoom.checkRoomCompletion(id));
console.log(`\nEscaped: ${result.completed}, score ${result.score}, in ${(performance.now() - started).toFixed(1)} ms`);
process.exit(result.completed ? 0 : 1);

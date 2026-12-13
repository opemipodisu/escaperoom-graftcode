// The leaderboard reaches the game engine through its Graft, the same package React uses.
import { GraftConfig, EscapeRoom } from "@graft/npm-game-engine";

GraftConfig.host = process.env.ENGINE_HOST ?? "ws://localhost:8080/ws";
GraftConfig.stateless = true;

export { EscapeRoom };

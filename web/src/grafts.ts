import { GraftConfig as EngineConfig, EscapeRoom } from "@graft/npm-game-engine";
import { GraftConfig as LeaderboardConfig, Leaderboard } from "@graft/npm-leaderboard";

// Two Grafts, two Gateways. Set hosts before the first call: they're read once and cached.
EngineConfig.host = import.meta.env.VITE_ENGINE_HOST ?? "ws://localhost:8080/ws";
EngineConfig.stateless = true;
LeaderboardConfig.host = import.meta.env.VITE_LEADERBOARD_HOST ?? "ws://localhost:8090/ws";
LeaderboardConfig.stateless = true;

export { EscapeRoom, Leaderboard };

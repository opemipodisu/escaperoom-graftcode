"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EscapeRoom = void 0;
// The leaderboard reaches the game engine through its Graft, the same package React uses.
const npm_game_engine_1 = require("@graft/npm-game-engine");
Object.defineProperty(exports, "EscapeRoom", { enumerable: true, get: function () { return npm_game_engine_1.EscapeRoom; } });
npm_game_engine_1.GraftConfig.host = process.env.ENGINE_HOST ?? "ws://localhost:8080/ws";
npm_game_engine_1.GraftConfig.stateless = true;

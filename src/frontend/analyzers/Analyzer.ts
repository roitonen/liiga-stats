import type { GameData } from "../GameData.js";

export interface Analyzer<T> {
  games: GameData[];
  runAnalysis(): T;
}

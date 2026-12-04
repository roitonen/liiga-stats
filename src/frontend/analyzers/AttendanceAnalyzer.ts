import type { Analyzer } from "./Analyzer.js";
import type { GameData } from "../GameData.js";

export class AttendanceAnalyzer implements Analyzer<{
  labels: string[];
  data: number[];
  dates: Date[];
}> {
  constructor(public games: GameData[]) {}

  runAnalysis(): { labels: string[]; data: number[]; dates: Date[] } {
    const topGames = this.games
      .toSorted((a, b) => b[7] - a[7])
      .slice(0, 10);

    return {
      labels: topGames.map(game => `${game[1]} - ${game[2]}`),
      data: topGames.map(game => game[7]),
      dates: topGames.map(game => game[0])
    };
  }
}
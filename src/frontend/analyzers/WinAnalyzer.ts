import type { Analyzer } from "./Analyzer.js";
import type { GameData } from "../GameData.js";
import { getMatchPoints } from "../utilities.js";

export class WinAnalyzer implements Analyzer<{ labels: string[]; data: number[] }> {
  constructor(public games: GameData[]) {}

  runAnalysis(): { labels: string[]; data: number[] } {
    const wins = new Map<string, number>();

    for (const game of this.games) {
      const homeTeam = game[1];
      const awayTeam = game[2];

      if (!wins.has(homeTeam)) wins.set(homeTeam, 0);
      if (!wins.has(awayTeam)) wins.set(awayTeam, 0);

      const [homePoints, awayPoints] = getMatchPoints(game[5]);
      const winner = homePoints > awayPoints ? homeTeam : awayTeam;

      wins.set(winner, wins.get(winner)! + 1);
    }

    const sortedTeams = [...wins.entries()].sort((a, b) => b[1] - a[1]);

    return {
      labels: sortedTeams.map(item => item[0]),
      data: sortedTeams.map(item => item[1])
    };
  }
}

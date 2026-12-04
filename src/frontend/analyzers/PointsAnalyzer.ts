import type { Analyzer } from "./Analyzer.js";
import type { GameData } from "../GameData.js";
import { getMatchPoints } from "../utilities.js";

export class PointsAnalyzer implements Analyzer<{ labels: string[]; data: number[] }> {
  constructor(public games: GameData[]) {}

  runAnalysis(): { labels: string[]; data: number[] } {
    const points = new Map<string, number>();

    for (const game of this.games) {
      const homeTeam = game[1];
      const awayTeam = game[2];

      const [homePoints, awayPoints] = getMatchPoints(game[5]);

      points.set(homeTeam, (points.get(homeTeam) ?? 0) + homePoints);
      points.set(awayTeam, (points.get(awayTeam) ?? 0) + awayPoints);
    }

    const sortedTeams = [...points.entries()].sort((a, b) => b[1] - a[1]);

    return {
      labels: sortedTeams.map(item => item[0]),
      data: sortedTeams.map(item => item[1])
    };
  }
}

import type { Analyzer } from "./Analyzer.js";
import type { GameData } from "../GameData.js";

export class AverageAttendanceAnalyzer implements Analyzer<{ labels: string[]; data: number[] }> {
  constructor(public games: GameData[]) {}

  runAnalysis(): { labels: string[]; data: number[] } {
    const attendance = new Map<string, { total: number; count: number }>();

    for (const game of this.games) {
      const team = game[1];
      const spectators = game[7];

      const stats = attendance.get(team) ?? { total: 0, count: 0 };

      stats.total += spectators;
      stats.count++;

      attendance.set(team, stats);
    }

    const averages = [...attendance.entries()]
      .map(([team, stats]) => ({ team, average: stats.total / stats.count }))
      .sort((a, b) => b.average - a.average);

    return {
      labels: averages.map(item => item.team),
      data: averages.map(item => Math.round(item.average))
    };
  }
}

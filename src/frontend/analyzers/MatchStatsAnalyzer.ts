import type { Analyzer } from "./Analyzer.js";
import type { GameData } from "../GameData.js";
import { getMatchPoints } from "../utilities.js";

export class MatchStatsAnalyzer implements Analyzer<{ labels: string[]; data: number[] }> {
  constructor(public games: GameData[]) {}

  runAnalysis(teamName: string = "all"): { labels: string[]; data: number[] } {
    let homeWins = 0;
    let awayWins = 0;
    let homeLosses = 0;
    let awayLosses = 0;

    for (const game of this.games) {
      if (teamName !== "all" && game[1] !== teamName && game[2] !== teamName) {
        continue;
      }

      const [homePoints, awayPoints] = getMatchPoints(game[5]);

      if (homePoints > awayPoints) {
        if (teamName === "all" || game[1] === teamName) homeWins++;
        if (teamName === "all" || game[2] === teamName) awayLosses++;
      } else {
        if (teamName === "all" || game[2] === teamName) awayWins++;
        if (teamName === "all" || game[1] === teamName) homeLosses++;
      }
    }

    return {
      labels: [
        "Kotivoitot",
        "Vierasvoitot",
        "Kotitappiot",
        "Vierastappiot"
      ],
      data: [homeWins, awayWins, homeLosses, awayLosses]
    };
  }
}

import { dateStringToDate } from "./utilities.js";
import { Result } from "./Result.js";
import type { GameData } from "./GameData.js";
import { ApiReader } from "./ApiReader.js";


interface DataReader {
  read(): Promise<void> | void;
  data: string[][];
}

export class GameReader {

  static apiData(filename: string): GameReader {
    return new GameReader(new ApiReader(filename));
  }

  games: GameData[] = [];
  constructor(public reader: DataReader) {}

  async load(): Promise<void> {
    await this.reader.read();
    this.games = this.reader.data.map((row): GameData => [
      dateStringToDate(row[0]),
      row[1],
      row[2],
      parseInt(row[3]),
      parseInt(row[4]),
      row[5] as Result,
      row[6],
      parseInt(row[7])
    ]);
  }
}

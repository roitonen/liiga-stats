import { Result } from "./Result.js";

export const dateStringToDate = (dateString: string): Date => {
  const dayMonthYear = dateString
    .split("/")
    .map((value: string): number => {
      return parseInt(value);
    });
  return new Date(
    dayMonthYear[2],
    dayMonthYear[1] - 1,
    dayMonthYear[0]
  );

};


export function getMatchPoints(result: Result): [number, number] {
  switch (result) {
    case Result.kotivoitto:
      return [3, 0];

    case Result.vierasvoitto:
      return [0, 3];

    case Result.kotivoittoJatkoajalla:
    case Result.kotivoittoRankkareilla:
      return [2, 1];

    case Result.vierasvoittoJatkoajalla:
    case Result.vierasvoittoRankkareilla:
      return [1, 2];
  }
}

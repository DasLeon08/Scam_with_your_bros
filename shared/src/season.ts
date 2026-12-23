/** Special shifts for a time of the year. */
export type Season = "xmas" | "newyear" | "fasnacht" | "valentine";
export const SEASONS: Season[] = ["xmas", "newyear", "fasnacht", "valentine"];

/** Easter Sunday as [month, day], month counted from 0. */
export function easter(year: number): [number, number] {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return [Math.floor(n / 31) - 1, (n % 31) + 1];
}

/**
 * Christmas from December to the first week of January, with New Year in between (30 December to 1 January).
 * Valentine's Day from 12 to 14 February. Carnival from the Thursday before Ash Wednesday to the Wednesday a week after it.
 */
export function seasonOf(date: Date): Season | null {
  const month = date.getMonth();
  const day = date.getDate();
  if ((month === 11 && day >= 30) || (month === 0 && day === 1)) return "newyear";
  if (month === 11 || (month === 0 && day <= 6)) return "xmas";
  if (month === 1 && day >= 12 && day <= 14) return "valentine";
  const [em, ed] = easter(date.getFullYear());
  const before = Math.round((Date.UTC(date.getFullYear(), em, ed) - Date.UTC(date.getFullYear(), month, day)) / 86_400_000);
  return before >= 39 && before <= 52 ? "fasnacht" : null;
}

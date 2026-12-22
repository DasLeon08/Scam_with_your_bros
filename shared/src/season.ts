/** Special shifts for a time of the year. */
export type Season = "xmas" | "newyear";

/** Christmas from December to the first week of January, with New Year in between (30 December to 1 January). */
export function seasonOf(date: Date): Season | null {
  const month = date.getMonth();
  const day = date.getDate();
  if ((month === 11 && day >= 30) || (month === 0 && day === 1)) return "newyear";
  return month === 11 || (month === 0 && day <= 6) ? "xmas" : null;
}

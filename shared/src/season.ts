/** Special shifts for a time of the year. */
export type Season = "xmas";

/** December until the first week of January. */
export function seasonOf(date: Date): Season | null {
  const month = date.getMonth();
  return month === 11 || (month === 0 && date.getDate() <= 6) ? "xmas" : null;
}

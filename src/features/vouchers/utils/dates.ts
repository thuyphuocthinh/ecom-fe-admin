/**
 * A voucher's start and end are picked as calendar days, but the backend keeps exact moments.
 * The start is the first moment of that day and the end is the last one, in the browser's time
 * zone, so a voucher ending "on the 31st" still works on the 31st.
 */
export function dayToIso(day: string, edge: "start" | "end"): string {
  const [year, month, date] = day.split("-").map(Number);
  const moment =
    edge === "start"
      ? new Date(year, month - 1, date, 0, 0, 0, 0)
      : new Date(year, month - 1, date, 23, 59, 59, 0);
  return moment.toISOString();
}

/** The calendar day (YYYY-MM-DD, browser time zone) of a moment the backend sent. */
export function isoToDay(iso: string): string {
  const moment = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${moment.getFullYear()}-${pad(moment.getMonth() + 1)}-${pad(moment.getDate())}`;
}

/** Today as YYYY-MM-DD in the browser's time zone. */
export function today(): string {
  return isoToDay(new Date().toISOString());
}

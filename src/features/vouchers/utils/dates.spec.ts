import { describe, it, expect } from "vitest";
import { dayToIso, isoToDay } from "./dates";

describe("voucher dates", () => {
  it("starts a day at its first moment and ends it at its last, in local time", () => {
    const start = new Date(dayToIso("2026-10-31", "start"));
    const end = new Date(dayToIso("2026-10-31", "end"));

    expect([start.getFullYear(), start.getMonth(), start.getDate()]).toEqual([2026, 9, 31]);
    expect([start.getHours(), start.getMinutes(), start.getSeconds()]).toEqual([0, 0, 0]);
    expect([end.getDate(), end.getHours(), end.getMinutes(), end.getSeconds()]).toEqual([31, 23, 59, 59]);
  });

  it("a one-day voucher lasts that whole day (the end is after the start)", () => {
    expect(new Date(dayToIso("2026-10-31", "end")).getTime()).toBeGreaterThan(
      new Date(dayToIso("2026-10-31", "start")).getTime(),
    );
  });

  it("gives back the same calendar day it was made from", () => {
    expect(isoToDay(dayToIso("2026-01-05", "start"))).toBe("2026-01-05");
    expect(isoToDay(dayToIso("2026-12-31", "end"))).toBe("2026-12-31");
  });
});

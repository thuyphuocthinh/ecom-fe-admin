import { describe, it, expect } from "vitest";
import { computePopoverPosition } from "./popover-position";

describe("computePopoverPosition (Admin)", () => {
  it("clamps popover inside tablet/mobile viewport margins without overflowing left edge", () => {
    expect(
      computePopoverPosition({
        anchorRect: { left: 120, right: 152, width: 32, height: 32 },
        viewportWidth: 640,
        preferredWidth: 380,
        edgeMargin: 12,
      }),
    ).toEqual({
      width: 380,
      left: -108, // 120 - 108 = 12px from left edge
    });
  });

  it("right-aligns flush on desktop", () => {
    expect(
      computePopoverPosition({
        anchorRect: { left: 1180, right: 1212, width: 32, height: 32 },
        viewportWidth: 1280,
        preferredWidth: 380,
        edgeMargin: 12,
      }),
    ).toEqual({
      width: 380,
      left: -348, // 1180 - 348 = 832; 832 + 380 = 1212 === anchor.right
    });
  });
});

export interface PopoverPositionStyle {
  width?: number;
  left?: number;
}

export interface ComputePopoverPositionParams {
  anchorRect: Pick<DOMRect, "left" | "right" | "width" | "height">;
  viewportWidth: number;
  preferredWidth: number;
  edgeMargin?: number;
}

/**
 * Keeps an anchor-right popover within `[edgeMargin, viewportWidth - edgeMargin]` across desktop,
 * tablet, and mobile viewports even if the trigger sits near the left edge.
 */
export function computePopoverPosition({
  anchorRect,
  viewportWidth,
  preferredWidth,
  edgeMargin = 12,
}: ComputePopoverPositionParams): PopoverPositionStyle {
  const hasAnchorBox =
    anchorRect.width > 0 ||
    anchorRect.height > 0 ||
    anchorRect.left !== 0 ||
    anchorRect.right !== 0;

  if (viewportWidth <= 0 || !hasAnchorBox) {
    return {};
  }

  const width = Math.min(
    preferredWidth,
    Math.max(0, viewportWidth - edgeMargin * 2),
  );
  const maxViewportLeft = Math.max(
    edgeMargin,
    viewportWidth - width - edgeMargin,
  );
  const idealViewportLeft = anchorRect.right - width;
  const clampedViewportLeft = Math.max(
    edgeMargin,
    Math.min(idealViewportLeft, maxViewportLeft),
  );

  return {
    width: Math.round(width),
    left: Math.round(clampedViewportLeft - anchorRect.left),
  };
}

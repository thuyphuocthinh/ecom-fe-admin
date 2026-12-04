import {
  useState,
  useRef,
  useEffect,
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
  type MouseEvent as ReactMouseEvent,
  type FocusEvent as ReactFocusEvent,
} from "react";
import { createPortal } from "react-dom";
import { cx } from "@/utils/cx";

export type TooltipSide = "right" | "left" | "top" | "bottom";

export interface TooltipProps {
  /** The content displayed inside the tooltip */
  content: ReactNode;
  /** Whether the tooltip is disabled (e.g. when sidebar is expanded) */
  disabled?: boolean;
  /** Side to position the tooltip relative to target (default: 'right') */
  side?: TooltipSide;
  /** Delay in milliseconds before showing tooltip (default: 80) */
  delay?: number;
  /** Distance in pixels between target element and tooltip (default: 10) */
  offset?: number;
  /** Additional class names for tooltip popover */
  className?: string;
  /** Single child element that triggers the tooltip */
  children: ReactElement<PropsWithOptionalRef>;
}


interface Coords {
  x: number;
  y: number;
  transform: string;
}

interface PropsWithOptionalRef {
  ref?: React.Ref<HTMLElement>;
  onMouseEnter?: (e: ReactMouseEvent) => void;
  onMouseLeave?: (e: ReactMouseEvent) => void;
  onFocus?: (e: ReactFocusEvent) => void;
  onBlur?: (e: ReactFocusEvent) => void;
}

export function Tooltip({
  content,
  disabled = false,
  side = "right",
  delay = 80,
  offset = 10,
  className = "",
  children,
}: TooltipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState<Coords>({ x: 0, y: 0, transform: "" });
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const calculateCoords = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const hasMeasuredBox = rect.width > 0 || rect.height > 0;
    const edgePadding = 16;

    const clampY = (val: number) =>
      hasMeasuredBox && typeof window !== "undefined"
        ? Math.min(window.innerHeight - edgePadding, Math.max(edgePadding, val))
        : val;
    const clampX = (val: number) =>
      hasMeasuredBox && typeof window !== "undefined"
        ? Math.min(window.innerWidth - edgePadding, Math.max(edgePadding, val))
        : val;

    let x = 0;
    let y = 0;
    let transform = "";

    switch (side) {
      case "right":
        x = rect.right + offset;
        y = clampY(rect.top + rect.height / 2);
        transform = "translateY(-50%)";
        break;
      case "left":
        x = rect.left - offset;
        y = clampY(rect.top + rect.height / 2);
        transform = "translate(-100%, -50%)";
        break;
      case "top":
        x = clampX(rect.left + rect.width / 2);
        y = rect.top - offset;
        transform = "translate(-50%, -100%)";
        break;
      case "bottom":
        x = clampX(rect.left + rect.width / 2);
        y = rect.bottom + offset;
        transform = "translate(-50%, 0)";
        break;
    }

    setCoords({ x, y, transform });
  };

  const handleOpen = () => {
    if (disabled || !content) return;
    clearTimer();
    timerRef.current = setTimeout(() => {
      calculateCoords();
      setIsOpen(true);
    }, delay);
  };

  const handleClose = () => {
    clearTimer();
    setIsOpen(false);
  };

  // Close immediately if disabled becomes true while open
  useEffect(() => {
    if (disabled && isOpen) {
      handleClose();
    }
  }, [disabled, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleScrollOrResize = () => handleClose();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };

    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    return () => clearTimer();
  }, []);

  if (!isValidElement(children)) {
    return <>{children}</>;
  }

  // If disabled or no content, return children as is without any handlers
  if (disabled || !content) {
    return children;
  }

  const childProps = children.props as PropsWithOptionalRef;

  const trigger = cloneElement(children, {
    ref: (node: HTMLElement | null) => {
      triggerRef.current = node;
      const childRef =
        childProps.ref ??
        (children as ReactElement & { ref?: React.Ref<HTMLElement> }).ref;
      if (typeof childRef === "function") {
        childRef(node);
      } else if (childRef && "current" in childRef) {
        (childRef as React.MutableRefObject<HTMLElement | null>).current = node;
      }
    },
    onMouseEnter: (e: ReactMouseEvent) => {
      handleOpen();
      childProps.onMouseEnter?.(e);
    },
    onMouseLeave: (e: ReactMouseEvent) => {
      handleClose();
      childProps.onMouseLeave?.(e);
    },
    onFocus: (e: ReactFocusEvent) => {
      handleOpen();
      childProps.onFocus?.(e);
    },
    onBlur: (e: ReactFocusEvent) => {
      handleClose();
      childProps.onBlur?.(e);
    },
  });

  return (
    <>
      {trigger}
      {isOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="tooltip"
            data-side={side}
            style={{
              position: "fixed",
              left: `${coords.x}px`,
              top: `${coords.y}px`,
              transform: coords.transform,
            }}
            className={cx(
              "z-[9999] pointer-events-none px-2.5 py-1 text-xs font-medium text-[var(--fg)] bg-[var(--surface)] border border-[var(--line-strong)] rounded-lg shadow-xl w-max max-w-[min(320px,calc(100vw-24px))] whitespace-normal break-words animate-in fade-in zoom-in-95 duration-100",
              className
            )}
          >
            {/* Arrow Indicator */}
            {side === "right" && (
              <span className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 rotate-45 bg-[var(--surface)] border-l border-b border-[var(--line-strong)]" />
            )}
            {side === "left" && (
              <span className="absolute -right-1 top-1/2 -translate-y-1/2 w-2 h-2 rotate-45 bg-[var(--surface)] border-r border-t border-[var(--line-strong)]" />
            )}
            {side === "top" && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 bg-[var(--surface)] border-r border-b border-[var(--line-strong)]" />
            )}
            {side === "bottom" && (
              <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 bg-[var(--surface)] border-l border-t border-[var(--line-strong)]" />
            )}
            <span className="relative z-10">{content}</span>
          </div>,
          document.body
        )}
    </>
  );
}

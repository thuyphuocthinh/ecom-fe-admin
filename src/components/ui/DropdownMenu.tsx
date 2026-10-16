import {
  useState,
  useRef,
  useEffect,
  type ReactNode,
  type MouseEvent,
} from "react";
import { cx } from "@/utils/cx";

export interface DropdownMenuItem {
  key: string;
  label: ReactNode;
  icon?: ReactNode;
  onClick?: () => void;
  danger?: boolean;
  disabled?: boolean;
  dividerBefore?: boolean;
  as?: "button" | "text";
}

export interface DropdownMenuProps {
  /** The element that toggles the dropdown, or a render function */
  trigger: ReactNode | ((props: { isOpen: boolean; toggle: () => void }) => ReactNode);
  /** List of structured menu items */
  items?: DropdownMenuItem[];
  /** Custom children if not using the items prop */
  children?: ReactNode;
  /** Alignment relative to the trigger */
  align?: "left" | "right";
  /** Placement direction: 'bottom' (default), 'top', or 'auto' (detect viewport collision) */
  placement?: "bottom" | "top" | "auto";
  /** Additional container class */
  className?: string;
  /** Additional dropdown panel class */
  menuClassName?: string;
}

export function DropdownMenu({
  trigger,
  items,
  children,
  align = "right",
  placement = "auto",
  className = "",
  menuClassName = "",
}: DropdownMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [computedPlacement, setComputedPlacement] = useState<"bottom" | "top">(
    placement === "top" ? "top" : "bottom"
  );

  const containerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const toggle = () => {
    setIsOpen((prev) => !prev);
  };

  const close = () => {
    setIsOpen(false);
  };

  // Smart placement calculation on open
  useEffect(() => {
    if (!isOpen || placement !== "auto") return;

    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const estimatedMenuHeight = 200; // Estimated max height of dropdown
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;

      // If space below is not enough and space above is larger, open upwards
      if (spaceBelow < estimatedMenuHeight && spaceAbove > spaceBelow) {
        setComputedPlacement("top");
      } else {
        setComputedPlacement("bottom");
      }
    }
  }, [isOpen, placement]);

  // Handle click outside and Escape key
  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(event: MouseEvent | globalThis.MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        close();
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const alignClass = align === "left" ? "left-0" : "right-0";
  const placementClass =
    computedPlacement === "top"
      ? "bottom-full mb-1.5"
      : "top-full mt-1.5";

  return (
    <div className={cx("relative inline-block text-left", className)} ref={containerRef}>
      {/* Trigger Button/Element */}
      <div
        onClick={(e) => {
          e.stopPropagation();
          toggle();
        }}
        className="inline-flex items-center"
      >
        {typeof trigger === "function" ? trigger({ isOpen, toggle }) : trigger}
      </div>

      {/* Dropdown Menu Panel */}
      {isOpen && (
        <div
          ref={menuRef}
          role="menu"
          aria-orientation="vertical"
          tabIndex={-1}
          className={cx(
            "absolute z-50 min-w-[170px] rounded-xl border border-[var(--line-strong)] bg-[var(--surface)] p-1 text-xs text-[var(--fg)] shadow-xl animate-in fade-in zoom-in-95 duration-150 focus:outline-none",
            alignClass,
            placementClass,
            menuClassName
          )}
        >
          {items ? (
            <div className="space-y-0.5">
              {items.map((item) => (
                <div key={item.key}>
                  {item.dividerBefore && (
                    <div className="h-px bg-[var(--line)] my-1 -mx-1" />
                  )}
                  {item.as === "text" ? (
                    <div className="px-2.5 py-1.5 text-[11px] text-[var(--muted)] italic select-none">
                      {item.label}
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={item.disabled}
                      onClick={(e) => {
                        e.stopPropagation();
                        close();
                        item.onClick?.();
                      }}
                      className={cx(
                        "w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left font-medium transition-colors cursor-pointer select-none",
                        item.danger
                          ? "text-[var(--bad)] hover:bg-[var(--bad-bg)] focus:bg-[var(--bad-bg)]"
                          : "text-[var(--fg)] hover:bg-[var(--subtle)] focus:bg-[var(--subtle)]",
                        item.disabled ? "opacity-50 cursor-not-allowed pointer-events-none" : ""
                      )}
                    >
                      {item.icon && (
                        <span className="shrink-0 text-current flex items-center justify-center w-4 h-4">
                          {item.icon}
                        </span>
                      )}
                      <span className="flex-1 truncate">{item.label}</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            children
          )}
        </div>
      )}
    </div>
  );
}

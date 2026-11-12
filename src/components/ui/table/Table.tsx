import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type TdHTMLAttributes,
  type ThHTMLAttributes,
} from "react";
import { cx } from "@/utils/cx";
import { Checkbox } from "../Checkbox";

export interface TableContextValue<T extends { id: string } = { id: string }> {
  items: T[];
  selectedIds: string[];
  allSelected: boolean;
  isIndeterminate: boolean;
  isSelected: (id: string) => boolean;
  toggleSelectAll: () => void;
  toggleRow: (id: string) => void;
  clearSelection: () => void;
}

const TableContext = createContext<TableContextValue | null>(null);

export function useTableContext<T extends { id: string } = { id: string }>(): TableContextValue<T> {
  const context = useContext(TableContext);
  if (!context) {
    throw new Error("Table compound components must be rendered within a Table.Root provider");
  }
  return context as unknown as TableContextValue<T>;
}

export interface TableRootProps<T extends { id: string }>
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  items: T[];
  selectedIds?: string[];
  onSelectionChange?: (selectedIds: string[]) => void;
  isSelectable?: (item: T) => boolean;
  children: ReactNode | ((context: TableContextValue<T>) => ReactNode);
}

function TableRoot<T extends { id: string }>({
  items,
  selectedIds: controlledSelectedIds,
  onSelectionChange,
  isSelectable,
  className,
  children,
  ...props
}: TableRootProps<T>) {
  const [internalSelectedIds, setInternalSelectedIds] = useState<string[]>([]);
  const isControlled = controlledSelectedIds !== undefined;
  const selectedIds = isControlled ? controlledSelectedIds : internalSelectedIds;

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const selectableItems = useMemo(() => {
    return isSelectable ? items.filter(isSelectable) : items;
  }, [items, isSelectable]);

  const allSelected = useMemo(() => {
    return (
      selectableItems.length > 0 &&
      selectableItems.every((item) => selectedSet.has(item.id))
    );
  }, [selectableItems, selectedSet]);

  const isIndeterminate = selectedIds.length > 0 && !allSelected;

  const setSelected = useCallback(
    (updater: (prev: string[]) => string[]) => {
      if (!isControlled) {
        setInternalSelectedIds((prev) => {
          const next = updater(prev);
          onSelectionChange?.(next);
          return next;
        });
      } else {
        const next = updater(selectedIds);
        onSelectionChange?.(next);
      }
    },
    [isControlled, onSelectionChange, selectedIds]
  );

  const toggleSelectAll = useCallback(() => {
    if (allSelected) {
      setSelected(() => []);
    } else {
      setSelected(() => selectableItems.map((item) => item.id));
    }
  }, [allSelected, selectableItems, setSelected]);

  const toggleRow = useCallback(
    (id: string) => {
      setSelected((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      );
    },
    [setSelected]
  );

  const clearSelection = useCallback(() => {
    setSelected(() => []);
  }, [setSelected]);

  const isSelected = useCallback(
    (id: string) => selectedSet.has(id),
    [selectedSet]
  );

  // Auto-prune stale selectedIds when items change (e.g. pagination or filtering)
  useEffect(() => {
    if (!isControlled) {
      setInternalSelectedIds((prev) => {
        if (prev.length === 0) return prev;
        const itemIds = new Set(items.map((item) => item.id));
        const validIds = prev.filter((id) => itemIds.has(id));
        if (validIds.length !== prev.length) {
          onSelectionChange?.(validIds);
          return validIds;
        }
        return prev;
      });
    }
  }, [items, isControlled, onSelectionChange]);

  const contextValue: TableContextValue<T> = useMemo(
    () => ({
      items,
      selectedIds,
      allSelected,
      isIndeterminate,
      isSelected,
      toggleSelectAll,
      toggleRow,
      clearSelection,
    }),
    [
      items,
      selectedIds,
      allSelected,
      isIndeterminate,
      isSelected,
      toggleSelectAll,
      toggleRow,
      clearSelection,
    ]
  );

  return (
    <TableContext.Provider value={contextValue}>
      <div
        className={cx(
          "rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--fg)] shadow-xs flex flex-col justify-between min-h-0",
          className
        )}
        {...props}
      >
        {typeof children === "function" ? children(contextValue) : children}
      </div>
    </TableContext.Provider>
  );
}

export interface TableBulkBarSlotProps {
  selectedIds: string[];
  selectedCount: number;
  clearSelection: () => void;
}

export interface TableBulkBarProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  children?: ReactNode | ((props: TableBulkBarSlotProps) => ReactNode);
}

function TableBulkBar({ className, children, ...props }: TableBulkBarProps) {
  const { selectedIds, clearSelection } = useTableContext();

  if (selectedIds.length === 0) {
    return null;
  }

  const slotProps: TableBulkBarSlotProps = {
    selectedIds,
    selectedCount: selectedIds.length,
    clearSelection,
  };

  return (
    <div
      className={cx(
        "shrink-0 flex items-center justify-between gap-3 px-4 py-2 bg-[var(--accent-soft)] border-b border-[var(--line)] text-xs first:rounded-t-xl",
        className
      )}
      {...props}
    >
      {typeof children === "function" ? children(slotProps) : children}
    </div>
  );
}

export interface TableContainerProps extends HTMLAttributes<HTMLDivElement> {
  tableClassName?: string;
}

function TableContainer({
  className,
  tableClassName,
  children,
  ...props
}: TableContainerProps) {
  return (
    <div className={cx("overflow-x-auto flex-1 min-h-0", className)} {...props}>
      <table className={cx("w-full text-left text-xs border-collapse", tableClassName)}>
        {children}
      </table>
    </div>
  );
}

export interface TableHeaderProps extends HTMLAttributes<HTMLTableSectionElement> {
  rowClassName?: string;
}

function TableHeader({
  className,
  rowClassName,
  children,
  ...props
}: TableHeaderProps) {
  return (
    <thead className={className} {...props}>
      <tr
        className={cx(
          "border-b border-[var(--line)] bg-[var(--subtle)] text-[var(--muted)] font-medium",
          rowClassName
        )}
      >
        {children}
      </tr>
    </thead>
  );
}

export interface TableHeadProps extends ThHTMLAttributes<HTMLTableCellElement> {
  type?: "default" | "select";
  ariaLabel?: string;
}

function TableHead({
  type = "default",
  ariaLabel = "Chọn tất cả",
  className,
  children,
  ...props
}: TableHeadProps) {
  const { allSelected, isIndeterminate, toggleSelectAll } = useTableContext();

  if (type === "select") {
    return (
      <th
        className={cx("py-2.5 px-3 w-10 text-center", className)}
        {...props}
      >
        <Checkbox
          checked={allSelected}
          indeterminate={isIndeterminate}
          onChange={toggleSelectAll}
          aria-label={ariaLabel}
        />
      </th>
    );
  }

  return (
    <th className={cx("py-2.5 px-3", className)} {...props}>
      {children}
    </th>
  );
}

export interface TableBodyProps<T extends { id: string } = { id: string }>
  extends Omit<HTMLAttributes<HTMLTableSectionElement>, "children"> {
  colSpan?: number;
  isLoading?: boolean;
  loadingMessage?: string;
  emptyMessage?: string;
  children?: ((item: T, isSelected: boolean) => ReactNode) | ReactNode;
}

function TableBody<T extends { id: string } = { id: string }>({
  colSpan = 1,
  isLoading = false,
  loadingMessage = "Đang tải dữ liệu…",
  emptyMessage = "Không tìm thấy dữ liệu phù hợp.",
  className,
  children,
  ...props
}: TableBodyProps<T>) {
  const { items, isSelected } = useTableContext<T>();

  let bodyContent: ReactNode;
  if (isLoading) {
    bodyContent = (
      <tr>
        <td
          colSpan={colSpan}
          className="py-12 text-center text-xs text-[var(--muted)]"
        >
          {loadingMessage}
        </td>
      </tr>
    );
  } else if (items.length === 0) {
    bodyContent = (
      <tr>
        <td
          colSpan={colSpan}
          className="py-12 text-center text-xs text-[var(--muted)]"
        >
          {emptyMessage}
        </td>
      </tr>
    );
  } else if (typeof children === "function") {
    bodyContent = items.map((item) => children(item, isSelected(item.id)));
  } else {
    bodyContent = children;
  }

  return (
    <tbody className={cx("divide-y divide-[var(--line)]", className)} {...props}>
      {bodyContent}
    </tbody>
  );
}

export interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
  id?: string;
  selected?: boolean;
}

function TableRow({
  id,
  selected: explicitSelected,
  className,
  children,
  ...props
}: TableRowProps) {
  const { isSelected: checkIsSelected } = useTableContext();
  const isRowSelected =
    explicitSelected !== undefined
      ? explicitSelected
      : id
      ? checkIsSelected(id)
      : false;

  return (
    <tr
      className={cx(
        "hover:bg-[var(--subtle)] transition-colors",
        isRowSelected && "bg-[var(--accent-soft)]/40",
        className
      )}
      {...props}
    >
      {children}
    </tr>
  );
}

export interface TableCellProps extends TdHTMLAttributes<HTMLTableCellElement> {
  type?: "default" | "select";
  itemId?: string;
  disabled?: boolean;
  hideCheckbox?: boolean;
  ariaLabel?: string;
}

function TableCell({
  type = "default",
  itemId,
  disabled = false,
  hideCheckbox = false,
  ariaLabel,
  className,
  children,
  ...props
}: TableCellProps) {
  const { isSelected, toggleRow } = useTableContext();

  if (type === "select") {
    const checked = itemId ? isSelected(itemId) : false;
    return (
      <td
        className={cx("py-2.5 px-3 text-center", className)}
        onClick={(e) => {
          e.stopPropagation();
          props.onClick?.(e);
        }}
        {...props}
      >
        {hideCheckbox ? (
          <span className="w-4 h-4 inline-block" />
        ) : (
          <Checkbox
            checked={checked}
            onChange={() => itemId && toggleRow(itemId)}
            disabled={disabled}
            aria-label={ariaLabel}
          />
        )}
      </td>
    );
  }

  return (
    <td className={cx("py-2.5 px-3", className)} {...props}>
      {children}
    </td>
  );
}

export const Table = Object.assign(TableRoot, {
  Root: TableRoot,
  BulkBar: TableBulkBar,
  Container: TableContainer,
  Header: TableHeader,
  Head: TableHead,
  Body: TableBody,
  Row: TableRow,
  Cell: TableCell,
});

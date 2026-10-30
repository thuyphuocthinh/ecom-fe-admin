import { useEffect, useState, useRef, type ChangeEvent } from "react";
import { Input, type InputProps } from "./Input";
import { Icon } from "@/components/common/Icon";
import { useDebounce } from "@/hooks/useDebounce";

export interface DebouncedSearchInputProps
  extends Omit<InputProps, "onChange" | "value"> {
  value?: string;
  onSearch: (debouncedQuery: string) => void;
  debounceMs?: number;
}

export function DebouncedSearchInput({
  value: initialValue = "",
  onSearch,
  debounceMs = 250,
  leftIcon = <Icon name="search" size={16} />,
  type = "search",
  ...props
}: DebouncedSearchInputProps) {
  const [localValue, setLocalValue] = useState(initialValue);
  const debouncedValue = useDebounce(localValue, debounceMs);
  const lastEmittedValue = useRef(initialValue);

  // Sync with outside value changes (e.g. url params or clear filter buttons)
  useEffect(() => {
    setLocalValue(initialValue);
    lastEmittedValue.current = initialValue;
  }, [initialValue]);

  // Emit onSearch only when debounced value changes from last emitted
  useEffect(() => {
    if (debouncedValue !== lastEmittedValue.current) {
      lastEmittedValue.current = debouncedValue;
      onSearch(debouncedValue);
    }
  }, [debouncedValue, onSearch]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setLocalValue(e.target.value);
  };

  return (
    <Input
      type={type}
      value={localValue}
      onChange={handleChange}
      leftIcon={leftIcon}
      {...props}
    />
  );
}

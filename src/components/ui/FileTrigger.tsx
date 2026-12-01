import { useRef, type ChangeEvent, type ReactNode } from "react";

export interface FileTriggerProps {
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  onSelectFiles: (files: File[]) => void;
  children: (openPicker: () => void) => ReactNode;
}

/**
 * Primitive bọc `<input type="file" className="hidden" />` cho Admin UI,
 * giúp feature components không chứa raw `<input>` HTML.
 */
export function FileTrigger({
  accept,
  multiple = false,
  disabled = false,
  onSelectFiles,
  children,
}: FileTriggerProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const openPicker = () => {
    if (disabled) return;
    inputRef.current?.click();
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = "";
    if (files.length > 0) {
      onSelectFiles(files);
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={handleChange}
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
      />
      {children(openPicker)}
    </>
  );
}

import {
  useCallback,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";

export interface UseFileUploadOptions {
  allowedExtensions?: readonly string[];
  maxSizeBytes?: number;
  requiredMessage?: string;
  invalidExtensionMessage?: string;
  tooLargeMessage?: string;
  onValidFile?: (file: File) => void;
}

export interface UseFileUploadReturn {
  file: File | null;
  error: string | null;
  isDragging: boolean;
  inputRef: React.RefObject<HTMLInputElement | null>;
  selectFile: (next: File | null) => boolean;
  validateRequired: () => File | null;
  clear: () => void;
  openPicker: () => void;
  inputProps: {
    onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  };
  dropzoneProps: {
    onDragOver: (e: DragEvent<HTMLElement>) => void;
    onDragLeave: (e: DragEvent<HTMLElement>) => void;
    onDrop: (e: DragEvent<HTMLElement>) => void;
  };
}

/**
 * Shared hook quản lý chọn tệp, kéo-thả và kiểm tra định dạng/dung lượng client-side.
 * Tái sử dụng cho mọi tính năng upload tài liệu (PDF/MD/TXT, CSV import...).
 */
export function useFileUpload(
  options: UseFileUploadOptions = {},
): UseFileUploadReturn {
  const {
    allowedExtensions,
    maxSizeBytes,
    requiredMessage = "Vui lòng chọn tệp.",
    invalidExtensionMessage = "Định dạng tệp không được hỗ trợ.",
    tooLargeMessage = "Tệp vượt quá dung lượng cho phép.",
    onValidFile,
  } = options;

  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const validateCandidate = useCallback(
    (candidate: File | null): string | null => {
      if (!candidate) return requiredMessage;
      if (allowedExtensions && allowedExtensions.length > 0) {
        const lower = candidate.name.toLowerCase();
        const matches = allowedExtensions.some((ext) =>
          lower.endsWith(ext.toLowerCase()),
        );
        if (!matches) return invalidExtensionMessage;
      }
      if (maxSizeBytes !== undefined && candidate.size > maxSizeBytes) {
        return tooLargeMessage;
      }
      return null;
    },
    [
      allowedExtensions,
      invalidExtensionMessage,
      maxSizeBytes,
      requiredMessage,
      tooLargeMessage,
    ],
  );

  const selectFile = useCallback(
    (next: File | null): boolean => {
      const validationError = validateCandidate(next);
      if (validationError) {
        setFile(null);
        setError(validationError);
        return false;
      }
      setFile(next);
      setError(null);
      if (next) onValidFile?.(next);
      return true;
    },
    [onValidFile, validateCandidate],
  );

  const validateRequired = useCallback((): File | null => {
    const validationError = validateCandidate(file);
    setError(validationError);
    return validationError ? null : file;
  }, [file, validateCandidate]);

  const clear = useCallback(() => {
    setFile(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  }, []);

  const openPicker = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const onChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const selected = e.target.files?.[0] ?? null;
      if (!selected && !file) return;
      selectFile(selected);
    },
    [file, selectFile],
  );

  const onDragOver = useCallback((e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const onDrop = useCallback(
    (e: DragEvent<HTMLElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      const dropped = e.dataTransfer.files?.[0] ?? null;
      if (dropped) selectFile(dropped);
    },
    [selectFile],
  );

  return {
    file,
    error,
    isDragging,
    inputRef,
    selectFile,
    validateRequired,
    clear,
    openPicker,
    inputProps: { onChange },
    dropzoneProps: { onDragOver, onDragLeave, onDrop },
  };
}

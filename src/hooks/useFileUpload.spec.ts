import { act, renderHook } from "@testing-library/react";
import type { ChangeEvent, DragEvent } from "react";
import { describe, expect, it, vi } from "vitest";
import { useFileUpload } from "./useFileUpload";

function makeFile(name: string, size: number, type = "application/pdf"): File {
  const file = new File(["x"], name, { type });
  Object.defineProperty(file, "size", { value: size });
  return file;
}

describe("useFileUpload", () => {
  it("khởi tạo state rỗng ban đầu", () => {
    const { result } = renderHook(() => useFileUpload());

    expect(result.current.file).toBeNull();
    expect(result.current.error).toBeNull();
    expect(result.current.isDragging).toBe(false);
  });

  it("chấp nhận tệp hợp lệ (không phân biệt hoa thường) và gọi onValidFile", () => {
    const onValidFile = vi.fn();
    const { result } = renderHook(() =>
      useFileUpload({
        allowedExtensions: [".pdf", ".md", ".txt"],
        maxSizeBytes: 1024,
        onValidFile,
      }),
    );

    const file = makeFile("Return-Policy.PDF", 1024);
    let ok = false;
    act(() => {
      ok = result.current.selectFile(file);
    });

    expect(ok).toBe(true);
    expect(result.current.file).toBe(file);
    expect(result.current.error).toBeNull();
    expect(onValidFile).toHaveBeenCalledWith(file);
  });

  it("từ chối tệp sai định dạng và tệp vượt quá dung lượng biên", () => {
    const { result } = renderHook(() =>
      useFileUpload({
        allowedExtensions: [".pdf", ".md", ".txt"],
        maxSizeBytes: 10 * 1024 * 1024,
        invalidExtensionMessage: "Sai định dạng",
        tooLargeMessage: "Quá 10MB",
      }),
    );

    act(() => {
      expect(result.current.selectFile(makeFile("malware.exe", 100))).toBe(false);
    });
    expect(result.current.file).toBeNull();
    expect(result.current.error).toBe("Sai định dạng");

    act(() => {
      expect(
        result.current.selectFile(
          makeFile("scan.pdf", 10 * 1024 * 1024 + 1),
        ),
      ).toBe(false);
    });
    expect(result.current.file).toBeNull();
    expect(result.current.error).toBe("Quá 10MB");
  });

  it("validateRequired báo lỗi khi chưa chọn tệp và trả về File khi đã chọn", () => {
    const { result } = renderHook(() =>
      useFileUpload({ requiredMessage: "Bắt buộc chọn tệp" }),
    );

    let validated: File | null = null;
    act(() => {
      validated = result.current.validateRequired();
    });
    expect(validated).toBeNull();
    expect(result.current.error).toBe("Bắt buộc chọn tệp");

    const file = makeFile("faq.md", 256, "text/markdown");
    act(() => {
      result.current.selectFile(file);
    });
    act(() => {
      validated = result.current.validateRequired();
    });
    expect(validated).toBe(file);
    expect(result.current.error).toBeNull();
  });

  it("hỗ trợ input change, drag-drop và clear()", () => {
    const { result } = renderHook(() =>
      useFileUpload({ allowedExtensions: [".txt"] }),
    );

    const dragEvent = {
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
      dataTransfer: { files: [] },
    } as unknown as DragEvent<HTMLElement>;

    act(() => {
      result.current.dropzoneProps.onDragOver(dragEvent);
    });
    expect(result.current.isDragging).toBe(true);

    const droppedFile = makeFile("sop.txt", 64, "text/plain");
    act(() => {
      result.current.dropzoneProps.onDrop({
        ...dragEvent,
        dataTransfer: { files: [droppedFile] },
      } as unknown as DragEvent<HTMLElement>);
    });
    expect(result.current.isDragging).toBe(false);
    expect(result.current.file).toBe(droppedFile);

    act(() => {
      result.current.clear();
    });
    expect(result.current.file).toBeNull();
    expect(result.current.error).toBeNull();

    const changedFile = makeFile("guide.txt", 128, "text/plain");
    act(() => {
      result.current.inputProps.onChange({
        target: { files: [changedFile] },
      } as unknown as ChangeEvent<HTMLInputElement>);
    });
    expect(result.current.file).toBe(changedFile);
  });
});

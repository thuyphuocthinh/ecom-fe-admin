import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { ImageUpload } from "./ImageUpload";

// Mock React Query mutation hook từ features/products
vi.mock("@/features/products/hooks/useProductMutations", () => ({
  useUploadProductImageMutation: () => ({
    mutateAsync: vi.fn().mockResolvedValue({ url: "https://cloudinary.com/test.png" }),
    isPending: false,
  }),
}));

describe("ImageUpload", () => {
  it("renders empty dropzone with instructions when no image is selected", () => {
    render(<ImageUpload label="Ảnh sản phẩm" />);

    expect(screen.getByText("Ảnh sản phẩm")).toBeInTheDocument();
    expect(screen.getByText(/Chọn ảnh từ máy tính/)).toBeInTheDocument();
    expect(screen.getByText(/JPG, PNG hoặc WebP/)).toBeInTheDocument();
  });

  it("renders image preview and action buttons when value is provided", () => {
    render(
      <ImageUpload
        label="Ảnh đại diện"
        value="https://res.cloudinary.com/demo/image.png"
      />,
    );

    const img = screen.getByRole("img");
    expect(img).toHaveAttribute("src", "https://res.cloudinary.com/demo/image.png");
    expect(screen.getByRole("button", { name: /Thay ảnh/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Xóa/ })).toBeInTheDocument();
  });

  it("calls onChange with null when clicking Remove button", () => {
    const handleChange = vi.fn();
    render(
      <ImageUpload
        value="https://res.cloudinary.com/demo/image.png"
        onChange={handleChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Xóa/ }));
    expect(handleChange).toHaveBeenCalledWith(null);
  });

  it("rejects files that exceed maximum size limit", async () => {
    const handleChange = vi.fn();
    const { container } = render(
      <ImageUpload
        maxSizeBytes={1024} // 1 KB
        onChange={handleChange}
      />,
    );

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const oversizedFile = new File([new ArrayBuffer(2048)], "large.png", { type: "image/png" });

    fireEvent.change(fileInput, { target: { files: [oversizedFile] } });

    await waitFor(() => {
      expect(screen.getByText(/Dung lượng ảnh vượt quá giới hạn/)).toBeInTheDocument();
    });
    expect(handleChange).not.toHaveBeenCalled();
  });

  it("rejects invalid file types like SVG or PDF", async () => {
    const handleChange = vi.fn();
    const { container } = render(<ImageUpload onChange={handleChange} />);

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const svgFile = new File(["<svg></svg>"], "test.svg", { type: "image/svg+xml" });

    fireEvent.change(fileInput, { target: { files: [svgFile] } });

    await waitFor(() => {
      expect(screen.getByText(/Định dạng ảnh không hợp lệ/)).toBeInTheDocument();
    });
    expect(handleChange).not.toHaveBeenCalled();
  });

  it("calls custom onUpload when provided", async () => {
    const handleUpload = vi.fn().mockResolvedValue("https://custom-upload.com/pic.png");
    const handleChange = vi.fn();
    const { container } = render(
      <ImageUpload onUpload={handleUpload} onChange={handleChange} />,
    );

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File([new ArrayBuffer(100)], "valid.png", { type: "image/png" });

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(handleUpload).toHaveBeenCalledWith(file);
      expect(handleChange).toHaveBeenCalledWith("https://custom-upload.com/pic.png");
    });
  });
});

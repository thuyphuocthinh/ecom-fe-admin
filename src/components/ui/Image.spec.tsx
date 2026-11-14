import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Image } from "./Image";

describe("Image Component", () => {
  it("renders image with given src and alt", () => {
    render(<Image src="https://example.com/test.jpg" alt="Sản phẩm thử nghiệm" />);
    const img = screen.getByRole("img", { name: /sản phẩm thử nghiệm/i });
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute("src", "https://example.com/test.jpg");
  });

  it("renders fallback container with icon when src is missing or empty", () => {
    render(<Image src="" alt="Không có ảnh" fallbackIcon="products" />);
    const fallback = screen.getByRole("img", { name: /không có ảnh/i });
    expect(fallback).toBeInTheDocument();
  });

  it("switches to fallbackSrc on image error if provided", () => {
    render(
      <Image
        src="https://example.com/broken.jpg"
        fallbackSrc="https://example.com/backup.jpg"
        alt="Ảnh lỗi"
      />
    );
    const img = screen.getByRole("img", { name: /ảnh lỗi/i });
    fireEvent.error(img);
    expect(img).toHaveAttribute("src", "https://example.com/backup.jpg");
  });

  it("renders fallback node when image loading errors out without fallbackSrc", () => {
    render(<Image src="https://example.com/broken.jpg" alt="Ảnh hỏng" />);
    const img = screen.getByRole("img", { name: /ảnh hỏng/i });
    fireEvent.error(img);
    // After error, fallback div is displayed
    const fallbackDiv = screen.getByRole("img", { name: /ảnh hỏng/i });
    expect(fallbackDiv.tagName).toBe("DIV");
  });
});

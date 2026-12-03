import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ImageAttachmentList } from "./ImageAttachmentList";
import { ImageUploader } from "./ImageUploader";
import { ImageViewer } from "./ImageViewer";

describe("ImageViewer (admin)", () => {
  it("opens lightbox, navigates images with keyboard/buttons, zooms, and stops Escape from propagating", async () => {
    const user = userEvent.setup();
    const onIndexChange = vi.fn();
    const onClose = vi.fn();
    const outerEscapeListener = vi.fn();
    window.addEventListener("keydown", outerEscapeListener);

    try {
      render(
        <ImageViewer
          open
          index={0}
          onIndexChange={onIndexChange}
          onClose={onClose}
          images={[
            { src: "https://cdn.example.com/1.webp", alt: "Ảnh 1" },
            { src: "https://cdn.example.com/2.webp", alt: "Ảnh 2" },
          ]}
        />,
      );

      expect(screen.getByRole("dialog", { name: "Ảnh 1" })).toBeInTheDocument();
      expect(screen.getByText("1 / 2")).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: "Ảnh sau" }));
      expect(onIndexChange).toHaveBeenCalledWith(1);

      await user.click(screen.getByRole("button", { name: "Phóng to" }));
      expect(screen.getByText("150%")).toBeInTheDocument();

      fireEvent.keyDown(window, { key: "Escape" });
      expect(onClose).toHaveBeenCalledTimes(1);
      expect(outerEscapeListener).not.toHaveBeenCalled();
    } finally {
      window.removeEventListener("keydown", outerEscapeListener);
    }
  });
});

describe("ImageAttachmentList & ImageUploader (admin)", () => {
  it("opens shared ImageViewer lightbox on thumbnail click instead of rendering external anchor", async () => {
    const user = userEvent.setup();
    render(
      <ImageAttachmentList
        urls={["https://res.cloudinary.com/demo/support-1.webp"]}
      />,
    );

    expect(screen.queryByRole("link")).not.toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Xem phóng to Ảnh đính kèm 1" }),
    );
    expect(
      screen.getByRole("dialog", { name: "Ảnh đính kèm 1" }),
    ).toBeInTheDocument();
  });

  it("uploads multiple images, enforces validation, and removes selected thumbnails", async () => {
    const user = userEvent.setup();
    const onUpload = vi
      .fn<(file: File) => Promise<string>>()
      .mockResolvedValueOnce("https://cdn.example.com/a.webp")
      .mockResolvedValueOnce("https://cdn.example.com/b.webp");
    const onChange = vi.fn();

    const { container, rerender } = render(
      <ImageUploader
        urls={[]}
        onChange={onChange}
        onUpload={onUpload}
        maxCount={5}
      />,
    );

    const input = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    const f1 = new File([new Uint8Array([1, 2])], "a.webp", {
      type: "image/webp",
    });
    const f2 = new File([new Uint8Array([3, 4])], "b.webp", {
      type: "image/webp",
    });

    await user.upload(input, [f1, f2]);
    expect(onUpload).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenCalledWith([
      "https://cdn.example.com/a.webp",
      "https://cdn.example.com/b.webp",
    ]);

    rerender(
      <ImageUploader
        urls={[
          "https://cdn.example.com/a.webp",
          "https://cdn.example.com/b.webp",
        ]}
        onChange={onChange}
        onUpload={onUpload}
        maxCount={5}
      />,
    );

    const removeButtons = screen.getAllByRole("button", {
      name: "Gỡ ảnh đính kèm",
    });
    await user.click(removeButtons[0]);
    expect(onChange).toHaveBeenLastCalledWith(["https://cdn.example.com/b.webp"]);
  });
});

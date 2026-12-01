import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AiChatComposer } from "./AiChatComposer";

describe("AiChatComposer (admin)", () => {
  it("submits on Enter, inserts newline on Shift+Enter, and ignores whitespace-only submit", async () => {
    const onSubmit = vi.fn();
    render(<AiChatComposer onSubmit={onSubmit} />);

    const textarea = screen.getByLabelText(
      "Nội dung tin nhắn gửi trợ lý vận hành",
    );
    const sendButton = screen.getByRole("button", { name: "Gửi tin nhắn" });
    expect(sendButton).toBeDisabled();

    await userEvent.type(textarea, "   ");
    expect(sendButton).toBeDisabled();

    await userEvent.clear(textarea);
    await userEvent.type(textarea, "Dòng 1{Shift>}{Enter}{/Shift}Dòng 2");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(textarea).toHaveValue("Dòng 1\nDòng 2");
    expect(sendButton).toBeEnabled();

    await userEvent.keyboard("{Enter}");
    expect(onSubmit).toHaveBeenCalledWith("Dòng 1\nDòng 2");
    expect(textarea).toHaveValue("");
  });

  it("renders compact 13px Admin Textarea and hides scrollbar at rest", () => {
    render(<AiChatComposer onSubmit={vi.fn()} />);

    const textarea = screen.getByLabelText(
      "Nội dung tin nhắn gửi trợ lý vận hành",
    );
    expect(textarea.className).toContain("text-[13px]");
    expect(textarea.className).toContain("min-h-[40px]");
    expect(textarea.className).toContain("overflow-y-hidden");
    expect(textarea.className).toContain("resize-none");
  });

  it("shows stop button when streaming and invokes onStop on click", async () => {
    const user = userEvent.setup();
    const onStop = vi.fn();

    render(
      <AiChatComposer onSubmit={vi.fn()} isStreaming onStop={onStop} />,
    );

    expect(
      screen.queryByRole("button", { name: "Gửi tin nhắn" }),
    ).not.toBeInTheDocument();

    const stopBtn = screen.getByRole("button", { name: "Dừng phản hồi" });
    await user.click(stopBtn);

    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it("uploads attached image via FileTrigger and submits URLs alongside prompt", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const onUploadImage = vi
      .fn<(file: File) => Promise<string>>()
      .mockResolvedValue("https://cdn.example.com/admin-evidence.webp");

    const { container } = render(
      <AiChatComposer onSubmit={onSubmit} onUploadImage={onUploadImage} />,
    );

    expect(
      screen.getByRole("button", { name: "Đính kèm ảnh" }),
    ).toBeInTheDocument();

    const fileInput = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    const file = new File([new Uint8Array([1, 2, 3])], "evidence.webp", {
      type: "image/webp",
    });
    await user.upload(fileInput, file);

    expect(onUploadImage).toHaveBeenCalledWith(file);
    expect(await screen.findByAltText("Ảnh sắp gửi")).toHaveAttribute(
      "src",
      "https://cdn.example.com/admin-evidence.webp",
    );

    const textarea = screen.getByLabelText(
      "Nội dung tin nhắn gửi trợ lý vận hành",
    );
    await user.type(textarea, "Đối chiếu đơn bị hỏng{Enter}");

    expect(onSubmit).toHaveBeenCalledWith("Đối chiếu đơn bị hỏng", [
      "https://cdn.example.com/admin-evidence.webp",
    ]);
  });
});

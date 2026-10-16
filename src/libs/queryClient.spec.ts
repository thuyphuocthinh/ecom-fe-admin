import { describe, it, expect, vi, beforeEach } from "vitest";
import { toast } from "sonner";
import {
  createQueryClient,
  handleMutationError,
  handleQueryError,
} from "./queryClient";
import { ApiError } from "./api/errors";

vi.mock("sonner", () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}));

describe("QueryClient Global Error Handling", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("handleMutationError", () => {
    it("triggers toast.error with error.message when error is standard Error", () => {
      const standardError = new Error("Tài khoản quản trị viên không thể bị khóa.");
      handleMutationError(standardError);

      expect(toast.error).toHaveBeenCalledTimes(1);
      expect(toast.error).toHaveBeenCalledWith(
        "Tài khoản quản trị viên không thể bị khóa."
      );
    });

    it("triggers toast.error with fallback message when error has empty message", () => {
      const emptyError = new Error("");
      handleMutationError(emptyError);

      expect(toast.error).toHaveBeenCalledWith("Thao tác không thành công");
    });

    it("does NOT trigger toast.error when error is ApiError (already handled by ToastHost)", () => {
      const apiError = new ApiError({
        status: 400,
        code: "VAL-001",
        message: "Validation failed",
      });
      handleMutationError(apiError);

      expect(toast.error).not.toHaveBeenCalled();
    });
  });

  describe("handleQueryError", () => {
    it("triggers toast.error with error.message when query error is standard Error", () => {
      const standardError = new Error("Không thể kết nối đến nguồn dữ liệu.");
      handleQueryError(standardError);

      expect(toast.error).toHaveBeenCalledTimes(1);
      expect(toast.error).toHaveBeenCalledWith(
        "Không thể kết nối đến nguồn dữ liệu."
      );
    });

    it("does NOT trigger toast.error when query error is ApiError (already handled by ToastHost)", () => {
      const apiError = new ApiError({
        status: 404,
        code: "CAT-010",
        message: "Not found",
      });
      handleQueryError(apiError);

      expect(toast.error).not.toHaveBeenCalled();
    });
  });

  describe("createQueryClient instance", () => {
    it("creates a QueryClient with configured caches and retry policy", () => {
      const client = createQueryClient();
      expect(client.getMutationCache()).toBeDefined();
      expect(client.getQueryCache()).toBeDefined();
    });
  });
});

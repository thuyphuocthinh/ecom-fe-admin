import { describe, it, expect, vi, beforeEach } from "vitest";
import { staffService } from "./staff.service";
import { api } from "@/libs/api";

vi.mock("@/libs/api", () => ({
  api: {
    post: vi.fn(),
    get: vi.fn(),
    patch: vi.fn(),
  },
  toPagedList: vi.fn(),
}));

describe("StaffService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("createStaff gửi request POST đến /admin/staff với body chính xác", async () => {
    const payload = {
      email: "newstaff@ecom.vn",
      displayName: "New Staff",
      role: "WAREHOUSE_STAFF" as any,
    };
    (api.post as any).mockResolvedValue({
      data: { staff: { id: "s1" }, temporaryPassword: "tempPass123!" },
    });

    const res = await staffService.createStaff(payload);
    expect(api.post).toHaveBeenCalledWith("/admin/staff", { body: payload });
    expect(res.temporaryPassword).toBe("tempPass123!");
  });

  it("resetStaffPassword gửi request POST đến /admin/staff/{id}/reset-password", async () => {
    (api.post as any).mockResolvedValue({
      data: { message: "Thành công" },
    });

    const res = await staffService.resetStaffPassword(
      "staff_99",
      "NewPass123!",
    );
    expect(api.post).toHaveBeenCalledWith(
      "/admin/staff/{id}/reset-password",
      {
        params: { id: "staff_99" },
        body: { newPassword: "NewPass123!" },
      },
    );
    expect(res.message).toBe("Thành công");
  });
});

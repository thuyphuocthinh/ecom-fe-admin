import type {
  Voucher,
  VoucherFilterParams,
  VoucherKpiSummary,
  VoucherStatus,
} from "../types/voucher.types";
import type { VoucherFormValues } from "../schemas/voucher.schema";

const STORAGE_KEY_VOUCHERS = "ecom_admin_vouchers";

export const INITIAL_VOUCHERS: Voucher[] = [
  {
    id: "vouch-001",
    code: "SUMMER2026",
    name: "Ưu đãi chào hè rực rỡ",
    description: "Giảm 15% cho đơn từ 250k, áp dụng toàn bộ cửa hàng",
    discountType: "PERCENTAGE",
    discountValue: 15,
    maxDiscountAmount: 50000,
    minOrderValue: 250000,
    usageLimit: 200,
    usagePerUser: 1,
    usedCount: 78,
    startDate: "2026-06-01T00:00:00.000Z",
    endDate: "2026-08-31T23:59:59.000Z",
    status: "ACTIVE",
    scope: "ALL",
    createdAt: "2026-05-25T10:00:00.000Z",
  },
  {
    id: "vouch-002",
    code: "FREESHIP50K",
    name: "Miễn phí vận chuyển toàn quốc",
    description: "Hỗ trợ phí giao hàng tối đa 30k cho đơn từ 150k",
    discountType: "FREE_SHIPPING",
    discountValue: 30000,
    minOrderValue: 150000,
    usageLimit: 500,
    usagePerUser: 2,
    usedCount: 312,
    startDate: "2026-01-01T00:00:00.000Z",
    endDate: "2026-12-31T23:59:59.000Z",
    status: "ACTIVE",
    scope: "ALL",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "vouch-003",
    code: "VIPMEMBER",
    name: "Tri ân khách hàng thân thiết",
    description: "Giảm trực tiếp 100k cho đơn hàng từ 500k",
    discountType: "FIXED_AMOUNT",
    discountValue: 100000,
    minOrderValue: 500000,
    usageLimit: 100,
    usagePerUser: 1,
    usedCount: 45,
    startDate: "2026-10-01T00:00:00.000Z",
    endDate: "2026-10-31T23:59:59.000Z",
    status: "ACTIVE",
    scope: "ALL",
    createdAt: "2026-09-28T14:30:00.000Z",
  },
  {
    id: "vouch-004",
    code: "FLASHDEAL20",
    name: "Flash Sale Giờ Vàng",
    description: "Giảm 20% cho áo sơ mi nam, áp dụng 3 ngày cuối tuần",
    discountType: "PERCENTAGE",
    discountValue: 20,
    maxDiscountAmount: 80000,
    minOrderValue: 200000,
    usageLimit: 50,
    usagePerUser: 1,
    usedCount: 50,
    startDate: "2026-09-01T00:00:00.000Z",
    endDate: "2026-09-03T23:59:59.000Z",
    status: "EXPIRED",
    scope: "CATEGORY",
    categoryIds: ["cat-somi"],
    createdAt: "2026-08-28T09:00:00.000Z",
  },
  {
    id: "vouch-005",
    code: "TET2027",
    name: "Mừng xuân rộn ràng 2027",
    description: "Quà tặng năm mới giảm 50k cho đơn từ 300k",
    discountType: "FIXED_AMOUNT",
    discountValue: 50000,
    minOrderValue: 300000,
    usageLimit: 300,
    usagePerUser: 1,
    usedCount: 0,
    startDate: "2027-01-01T00:00:00.000Z",
    endDate: "2027-02-15T23:59:59.000Z",
    status: "UPCOMING",
    scope: "ALL",
    createdAt: "2026-10-10T11:00:00.000Z",
  },
  {
    id: "vouch-006",
    code: "OFFLINE_PROMO",
    name: "Mã khuyến mãi sự kiện khai trương",
    description: "Tạm dừng chương trình theo quyết định ban giám đốc",
    discountType: "PERCENTAGE",
    discountValue: 10,
    maxDiscountAmount: 30000,
    minOrderValue: 100000,
    usageLimit: 150,
    usagePerUser: 1,
    usedCount: 12,
    startDate: "2026-08-01T00:00:00.000Z",
    endDate: "2026-11-30T23:59:59.000Z",
    status: "DISABLED",
    scope: "ALL",
    createdAt: "2026-07-20T08:00:00.000Z",
  },
];

function resolveVoucherStatus(v: Voucher): VoucherStatus {
  if (v.status === "DISABLED") return "DISABLED";
  const now = Date.now();
  const start = new Date(v.startDate).getTime();
  const end = new Date(v.endDate).getTime();

  if (now > end || v.usedCount >= v.usageLimit) return "EXPIRED";
  if (now < start) return "UPCOMING";
  return "ACTIVE";
}

export const voucherService = {
  getStoredVouchers(): Voucher[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_VOUCHERS);
      if (!raw) {
        localStorage.setItem(STORAGE_KEY_VOUCHERS, JSON.stringify(INITIAL_VOUCHERS));
        return INITIAL_VOUCHERS;
      }
      const parsed = JSON.parse(raw) as Voucher[];
      return parsed.map((v) => ({
        ...v,
        status: resolveVoucherStatus(v),
      }));
    } catch {
      return INITIAL_VOUCHERS;
    }
  },

  saveStoredVouchers(vouchers: Voucher[]): void {
    try {
      localStorage.setItem(STORAGE_KEY_VOUCHERS, JSON.stringify(vouchers));
    } catch {
      // Ignored if storage full/blocked
    }
  },

  async getVouchers(filters: VoucherFilterParams = {}): Promise<Voucher[]> {
    let list = this.getStoredVouchers();

    if (filters.status) {
      list = list.filter((v) => v.status === filters.status);
    }

    if (filters.discountType) {
      list = list.filter((v) => v.discountType === filters.discountType);
    }

    if (filters.scope) {
      list = list.filter((v) => v.scope === filters.scope);
    }

    if (filters.query?.trim()) {
      const q = filters.query.trim().toLowerCase();
      list = list.filter(
        (v) =>
          v.code.toLowerCase().includes(q) ||
          v.name.toLowerCase().includes(q) ||
          (v.description && v.description.toLowerCase().includes(q))
      );
    }

    return list;
  },

  async getVoucherById(id: string): Promise<Voucher> {
    const list = this.getStoredVouchers();
    const found = list.find((v) => v.id === id);
    if (!found) {
      throw new Error(`Không tìm thấy voucher có mã ID ${id}`);
    }
    return found;
  },

  async getVoucherKpis(): Promise<VoucherKpiSummary> {
    const list = this.getStoredVouchers();
    const activeVouchers = list.filter((v) => v.status === "ACTIVE");
    const totalUsedCount = list.reduce((acc, v) => acc + v.usedCount, 0);

    // Approximate metrics based on usage
    const totalDiscountAmount = list.reduce((acc, v) => {
      const perUse =
        v.discountType === "FIXED_AMOUNT"
          ? v.discountValue
          : (v.maxDiscountAmount || 35000);
      return acc + perUse * v.usedCount;
    }, 0);

    const totalRevenueDriven = totalDiscountAmount * 5.2;

    return {
      activeCount: activeVouchers.length,
      totalUsedCount,
      totalRevenueDriven,
      totalDiscountAmount,
    };
  },

  async createVoucher(data: VoucherFormValues): Promise<Voucher> {
    const list = this.getStoredVouchers();

    // Check duplicate code
    const existing = list.find(
      (v) => v.code.toUpperCase() === data.code.trim().toUpperCase()
    );
    if (existing) {
      throw new Error(`Mã voucher "${data.code.trim().toUpperCase()}" đã tồn tại. Vui lòng chọn mã khác.`);
    }

    const newVoucher: Voucher = {
      id: `vouch-${Date.now()}`,
      code: data.code.trim().toUpperCase(),
      name: data.name.trim(),
      description: data.description?.trim(),
      discountType: data.discountType,
      discountValue: data.discountValue,
      maxDiscountAmount: data.maxDiscountAmount,
      minOrderValue: data.minOrderValue,
      usageLimit: data.usageLimit,
      usagePerUser: data.usagePerUser,
      usedCount: 0,
      startDate: data.startDate,
      endDate: data.endDate,
      status: "ACTIVE",
      scope: data.scope,
      createdAt: new Date().toISOString(),
    };

    newVoucher.status = resolveVoucherStatus(newVoucher);
    const updatedList = [newVoucher, ...list];
    this.saveStoredVouchers(updatedList);
    return newVoucher;
  },

  async updateVoucher(id: string, data: Partial<VoucherFormValues>): Promise<Voucher> {
    const list = this.getStoredVouchers();
    const index = list.findIndex((v) => v.id === id);
    if (index === -1) {
      throw new Error("Không tìm thấy voucher để cập nhật.");
    }

    // Check duplicate code if changed
    if (data.code && data.code.toUpperCase() !== list[index].code.toUpperCase()) {
      const dup = list.find(
        (v) => v.id !== id && v.code.toUpperCase() === data.code?.trim().toUpperCase()
      );
      if (dup) {
        throw new Error(`Mã voucher "${data.code.trim().toUpperCase()}" đã tồn tại.`);
      }
    }

    const updated: Voucher = {
      ...list[index],
      ...data,
      code: data.code ? data.code.trim().toUpperCase() : list[index].code,
    };

    updated.status = resolveVoucherStatus(updated);
    list[index] = updated;
    this.saveStoredVouchers(list);
    return updated;
  },

  async toggleVoucherStatus(id: string): Promise<Voucher> {
    const list = this.getStoredVouchers();
    const index = list.findIndex((v) => v.id === id);
    if (index === -1) {
      throw new Error("Không tìm thấy voucher.");
    }

    const current = list[index];
    const newStatus: VoucherStatus =
      current.status === "DISABLED" ? "ACTIVE" : "DISABLED";

    const updated: Voucher = {
      ...current,
      status: newStatus,
    };

    list[index] = updated;
    this.saveStoredVouchers(list);
    return updated;
  },

  async deleteVoucher(id: string): Promise<void> {
    const list = this.getStoredVouchers();
    const filtered = list.filter((v) => v.id !== id);
    this.saveStoredVouchers(filtered);
  },
};

import type { Voucher, VoucherKpiSummary } from "@/features/vouchers/types/voucher.types";
import type { InventoryItem, InventoryStats } from "@/features/inventory/types/inventory.types";
import type { Order } from "@/features/orders/types/order.types";
import type { User } from "@/features/users/types/user.types";
import type {
  DashboardKpis,
  ChartDataPoint,
  TopProduct,
} from "@/features/dashboard/services/dashboard.service";

export interface AdminPaths {
  // ── Phase 1: Vouchers ──────────────────────────────────────────────────
  "/api/v1/admin/vouchers": {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get: {
      parameters: {
        query?: {
          page?: number;
          limit?: number;
          q?: string;
          status?: string;
          type?: string;
        };
      };
      responses: {
        200: {
          content: {
            "application/json": Voucher[];
          };
        };
      };
    };
    post: {
      requestBody: {
        content: {
          "application/json": {
            code: string;
            name: string;
            type: "FIXED_AMOUNT" | "PERCENTAGE";
            value: number;
            maxDiscount?: number | null;
            minOrderValue?: number;
            totalLimit: number;
            perUserLimit?: number;
            startsAt: string;
            endsAt: string;
            active?: boolean;
          };
        };
      };
      responses: {
        201: {
          content: {
            "application/json": Voucher;
          };
        };
      };
    };
  };
  "/api/v1/admin/vouchers/kpis": {
    get: {
      responses: {
        200: {
          content: {
            "application/json": VoucherKpiSummary;
          };
        };
      };
    };
  };
  "/api/v1/admin/vouchers/{id}": {
    parameters: {
      path: { id: string };
    };
    get: {
      parameters: {
        path: { id: string };
      };
      responses: {
        200: {
          content: {
            "application/json": Voucher;
          };
        };
      };
    };
    patch: {
      parameters: {
        path: { id: string };
      };
      requestBody: {
        content: {
          "application/json": {
            name?: string;
            type?: "FIXED_AMOUNT" | "PERCENTAGE";
            value?: number;
            maxDiscount?: number | null;
            minOrderValue?: number;
            totalLimit?: number;
            perUserLimit?: number;
            startsAt?: string;
            endsAt?: string;
            active?: boolean;
          };
        };
      };
      responses: {
        200: {
          content: {
            "application/json": Voucher;
          };
        };
      };
    };
    delete: {
      parameters: {
        path: { id: string };
      };
      responses: {
        200: {
          content: {
            "application/json": null;
          };
        };
      };
    };
  };
  "/api/v1/admin/vouchers/{id}/status": {
    parameters: {
      path: { id: string };
    };
    patch: {
      parameters: {
        path: { id: string };
      };
      requestBody: {
        content: {
          "application/json": {
            active: boolean;
          };
        };
      };
      responses: {
        200: {
          content: {
            "application/json": Voucher;
          };
        };
      };
    };
  };

  // ── Phase 2: Inventory ─────────────────────────────────────────────────
  "/api/v1/admin/inventory": {
    get: {
      parameters: {
        query?: {
          page?: number;
          limit?: number;
          q?: string;
          status?: string;
        };
      };
      responses: {
        200: {
          content: {
            "application/json": InventoryItem[];
          };
        };
      };
    };
  };
  "/api/v1/admin/inventory/stats": {
    get: {
      responses: {
        200: {
          content: {
            "application/json": InventoryStats;
          };
        };
      };
    };
  };
  "/api/v1/admin/inventory/{skuId}": {
    parameters: {
      path: { skuId: string };
    };
    patch: {
      parameters: {
        path: { skuId: string };
      };
      requestBody: {
        content: {
          "application/json": {
            totalStock: number;
          };
        };
      };
      responses: {
        200: {
          content: {
            "application/json": InventoryItem;
          };
        };
      };
    };
  };

  // ── Phase 3: Orders ────────────────────────────────────────────────────
  "/api/v1/admin/orders": {
    get: {
      parameters: {
        query?: {
          page?: number;
          limit?: number;
          status?: string;
          paymentMethod?: string;
          createdFrom?: string;
          createdTo?: string;
          q?: string;
        };
      };
      responses: {
        200: {
          content: {
            "application/json": Order[];
          };
        };
      };
    };
  };
  "/api/v1/admin/orders/counts": {
    get: {
      responses: {
        200: {
          content: {
            "application/json": Record<string, number>;
          };
        };
      };
    };
  };
  "/api/v1/admin/orders/{id}": {
    parameters: {
      path: { id: string };
    };
    get: {
      parameters: {
        path: { id: string };
      };
      responses: {
        200: {
          content: {
            "application/json": Order;
          };
        };
      };
    };
  };
  "/api/v1/admin/orders/{id}/cancel": {
    parameters: {
      path: { id: string };
    };
    post: {
      parameters: {
        path: { id: string };
      };
      requestBody: {
        content: {
          "application/json": {
            reason?: string;
          };
        };
      };
      responses: {
        200: {
          content: {
            "application/json": Order;
          };
        };
      };
    };
  };
  "/api/v1/admin/orders/{id}/ship": {
    parameters: {
      path: { id: string };
    };
    post: {
      parameters: {
        path: { id: string };
      };
      responses: {
        200: {
          content: {
            "application/json": Order;
          };
        };
      };
    };
  };
  "/api/v1/admin/orders/{id}/deliver": {
    parameters: {
      path: { id: string };
    };
    post: {
      parameters: {
        path: { id: string };
      };
      responses: {
        200: {
          content: {
            "application/json": Order;
          };
        };
      };
    };
  };

  // ── Phase 4: Users ─────────────────────────────────────────────────────
  "/api/v1/admin/users": {
    get: {
      parameters: {
        query?: {
          page?: number;
          limit?: number;
          q?: string;
          role?: string;
          status?: string;
        };
      };
      responses: {
        200: {
          content: {
            "application/json": User[];
          };
        };
      };
    };
  };
  "/api/v1/admin/users/{id}": {
    parameters: {
      path: { id: string };
    };
    get: {
      parameters: {
        path: { id: string };
      };
      responses: {
        200: {
          content: {
            "application/json": User;
          };
        };
      };
    };
  };
  "/api/v1/admin/users/{id}/role": {
    parameters: {
      path: { id: string };
    };
    patch: {
      parameters: {
        path: { id: string };
      };
      requestBody: {
        content: {
          "application/json": {
            role: "ADMIN" | "CUSTOMER";
          };
        };
      };
      responses: {
        200: {
          content: {
            "application/json": User;
          };
        };
      };
    };
  };
  "/api/v1/admin/users/{id}/suspend": {
    parameters: {
      path: { id: string };
    };
    post: {
      parameters: {
        path: { id: string };
      };
      responses: {
        200: {
          content: {
            "application/json": null;
          };
        };
        204: {
          content: {
            "application/json": null;
          };
        };
      };
    };
  };
  "/api/v1/admin/users/{id}/reinstate": {
    parameters: {
      path: { id: string };
    };
    post: {
      parameters: {
        path: { id: string };
      };
      responses: {
        200: {
          content: {
            "application/json": null;
          };
        };
        204: {
          content: {
            "application/json": null;
          };
        };
      };
    };
  };

  // ── Phase 5: Dashboard ─────────────────────────────────────────────────
  "/api/v1/admin/dashboard/kpis": {
    get: {
      parameters: {
        query?: {
          rangeDays?: number;
        };
      };
      responses: {
        200: {
          content: {
            "application/json": DashboardKpis;
          };
        };
      };
    };
  };
  "/api/v1/admin/dashboard/revenue-chart": {
    get: {
      parameters: {
        query?: {
          rangeDays?: number;
        };
      };
      responses: {
        200: {
          content: {
            "application/json": ChartDataPoint[];
          };
        };
      };
    };
  };
  "/api/v1/admin/dashboard/top-products": {
    get: {
      parameters: {
        query?: {
          limit?: number;
          rangeDays?: number;
        };
      };
      responses: {
        200: {
          content: {
            "application/json": TopProduct[];
          };
        };
      };
    };
  };
  "/api/v1/admin/catalog/products/counts": {
    get: {
      responses: {
        200: {
          content: {
            "application/json": Record<string, number>;
          };
        };
      };
    };
  };
}

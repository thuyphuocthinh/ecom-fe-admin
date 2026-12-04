import type {
  NotifyVoucherResponse,
  Voucher,
  VoucherKpiSummary,
} from "@/features/vouchers/types/voucher.types";
import type { InventoryItem, InventoryStats } from "@/features/inventory/types/inventory.types";
import type { Order, AdminOrderDetail } from "@/features/orders/types/order.types";
import type { User, AdminUserDetail } from "@/features/users/types/user.types";
import type { StaffUser, StaffDetail } from "@/features/staff/types/staff.types";
import type { AuthTokens } from "@/features/auth/types/auth.types";
import type {
  DashboardKpis,
  ChartDataPoint,
  TopProduct,
} from "@/features/dashboard/services/dashboard.service";
import type {
  DatabaseBackup,
  BackupDownloadUrlResponse,
  BackupStatus,
  BackupTriggerType,
} from "@/features/backups/types/backup.types";
import type {
  KnowledgeAudience,
  KnowledgeCategory,
  KnowledgeDocumentDetail,
  KnowledgeDocumentSummary,
  KnowledgeSourceType,
  UpdateKnowledgeDocPayload,
} from "@/features/knowledge/types/knowledge.types";
import type {
  AdminSupportTicketDetail,
  AdminSupportTicketSummary,
  StaffReplyTicketPayload,
  SupportTicketCategory,
  SupportTicketPriority,
  SupportTicketStatus,
  UpdateSupportTicketPayload,
} from "@/features/support/types/support.types";
import type { AdminAiChatSessionSummary } from "@/features/ai-assistant/types/ai-chat.types";
import type {
  AdminNotificationItem,
  MarkAllNotificationsReadResponse,
  MarkNotificationReadResponse,
  NotificationCategory,
  NotificationUnreadCountResponse,
} from "@/features/notifications/types/notification.types";
import type { components, operations } from "./generated/schema";

export type ProductDto = components["schemas"]["ProductResponseDto"];
export type SkuDto = components["schemas"]["SkuResponseDto"];

export interface CategoryApiResponse {
  id: string;
  name: string;
  slug?: string;
  parentId?: string | null;
  path?: string;
  createdAt?: string;
  updatedAt?: string;
}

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
            notifyCustomers?: boolean;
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
            "application/json": AdminOrderDetail;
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
            "application/json": AdminOrderDetail;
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
            "application/json": AdminOrderDetail;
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
            "application/json": AdminOrderDetail;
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
            "application/json": AdminUserDetail;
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
  "/api/v1/admin/customers": {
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
  "/api/v1/admin/staff": {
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
            "application/json": StaffUser[];
          };
        };
      };
    };
  };
  "/api/v1/admin/staff/{id}": {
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
            "application/json": StaffDetail;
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
            role: string;
          };
        };
      };
      responses: {
        200: {
          content: {
            "application/json": AdminUserDetail;
          };
        };
      };
    };
  };
  "/api/v1/admin/auth/login": {
    post: {
      requestBody: {
        content: {
          "application/json": {
            email: string;
            password?: string;
          };
        };
      };
      responses: {
        200: {
          content: {
            "application/json": AuthTokens;
          };
        };
      };
    };
  };
  "/api/v1/admin/auth/logout": {
    post: {
      requestBody?: {
        content: {
          "application/json": {
            refreshToken?: string;
          };
        };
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

  // ── Phase 6: Catalog Overrides ──────────────────────────────────────
  "/api/v1/catalog/categories": {
    parameters: {
      query?: { parentId?: string };
    };
    get: {
      parameters: {
        query?: { parentId?: string };
      };
      responses: {
        200: {
          content: {
            "application/json": CategoryApiResponse[];
          };
        };
      };
    };
  };

  "/api/v1/admin/catalog/categories": {
    post: {
      requestBody: {
        content: {
          "application/json": {
            name: string;
            parentId?: string;
          };
        };
      };
      responses: {
        201: {
          content: {
            "application/json": CategoryApiResponse;
          };
        };
      };
    };
  };

  "/api/v1/admin/catalog/categories/{id}": {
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
            name?: string;
            isActive?: boolean;
          };
        };
      };
      responses: {
        200: {
          content: {
            "application/json": CategoryApiResponse;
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
            "application/json": void;
          };
        };
      };
    };
  };

  "/api/v1/admin/catalog/categories/{id}/move": {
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
            newParentId?: string | null;
          };
        };
      };
      responses: {
        200: {
          content: {
            "application/json": CategoryApiResponse;
          };
        };
      };
    };
  };

  "/api/v1/admin/catalog/products/{id}": {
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
            "application/json": ProductDto;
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
            description?: string;
            thumbnail?: string;
            images?: string[];
            categoryId?: string;
            brand?: string;
            tags?: string[];
          };
        };
      };
      responses: {
        200: {
          content: {
            "application/json": ProductDto;
          };
        };
      };
    };
  };

  "/api/v1/admin/catalog/products/upload-image": {
    post: {
      requestBody: {
        content: {
          "multipart/form-data": {
            file: File;
          };
        };
      };
      responses: {
        200: {
          content: {
            "application/json": {
              url: string;
              publicId: string;
              format: string;
              size: number;
            };
          };
        };
      };
    };
  };

  "/api/v1/admin/catalog/products/upload-images": {
    post: {
      requestBody: {
        content: {
          "multipart/form-data": {
            files: File[];
          };
        };
      };
      responses: {
        200: {
          content: {
            "application/json": {
              items: Array<{
                url: string;
                publicId: string;
                format: string;
                size: number;
              }>;
            };
          };
        };
      };
    };
  };

  "/api/v1/admin/catalog/products": {
    get: operations["AdminProductController_getProducts"];
    post: {
      requestBody: {
        content: {
          "application/json": {
            name: string;
            description?: string;
            categoryId: string;
            thumbnail?: string;
            images?: string[];
            brand?: string;
            tags?: string[];
            skus?: {
              skuCode: string;
              price: number;
              compareAtPrice?: number | null;
              imageUrl?: string;
              attributes?: Record<string, string>;
            }[];
          };
        };
      };
      responses: {
        201: {
          content: {
            "application/json": ProductDto;
          };
        };
      };
    };
  };

  "/api/v1/admin/catalog/products/{id}/skus": {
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
            skuCode: string;
            price: number;
            compareAtPrice?: number | null;
            barcode?: string;
            imageUrl?: string;
            attributes: Record<string, string>;
          };
        };
      };
      responses: {
        201: {
          content: {
            "application/json": SkuDto;
          };
        };
      };
    };
  };

  "/api/v1/admin/catalog/products/{id}/skus/{skuId}/price": {
    parameters: {
      path: { id: string; skuId: string };
    };
    patch: {
      parameters: {
        path: { id: string; skuId: string };
      };
      requestBody: {
        content: {
          "application/json": {
            price: number;
            compareAtPrice?: number | null;
          };
        };
      };
      responses: {
        200: {
          content: {
            "application/json": SkuDto;
          };
        };
      };
    };
  };

  "/api/v1/admin/catalog/products/{id}/skus/{skuId}/image": {
    parameters: {
      path: { id: string; skuId: string };
    };
    patch: {
      parameters: {
        path: { id: string; skuId: string };
      };
      requestBody: {
        content: {
          "application/json": {
            imageUrl?: string | null;
          };
        };
      };
      responses: {
        200: {
          content: {
            "application/json": ProductDto;
          };
        };
      };
    };
  };

  // ── Database Backups ──────────────────────────────────────────────────
  "/api/v1/admin/backups": {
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
          status?: BackupStatus;
          triggerType?: BackupTriggerType;
        };
      };
      responses: {
        200: {
          content: {
            "application/json": DatabaseBackup[];
          };
        };
      };
    };
    post: {
      requestBody: {
        content: {
          "application/json": {
            notes?: string;
          };
        };
      };
      responses: {
        202: {
          content: {
            "application/json": {
              backupId: string;
              filename: string;
              status: BackupStatus;
            };
          };
        };
      };
    };
  };

  "/api/v1/admin/backups/{id}": {
    parameters: {
      path: { id: string };
    };
    delete: {
      parameters: {
        path: { id: string };
      };
      responses: {
        204: {
          content: never;
        };
      };
    };
  };

  "/api/v1/admin/backups/{id}/download-url": {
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
            "application/json": BackupDownloadUrlResponse;
          };
        };
      };
    };
  };

  "/api/v1/admin/knowledge-docs": {
    get: {
      parameters: {
        query?: {
          search?: string;
          audience?: KnowledgeAudience;
          category?: KnowledgeCategory;
          sourceType?: KnowledgeSourceType;
          isPublished?: boolean;
          page?: number;
          limit?: number;
        };
      };
      responses: {
        200: {
          content: {
            "application/json": KnowledgeDocumentSummary[];
          };
        };
      };
    };
  };

  "/api/v1/admin/knowledge-docs/{id}": {
    parameters: { path: { id: string } };
    get: {
      parameters: { path: { id: string } };
      responses: {
        200: { content: { "application/json": KnowledgeDocumentDetail } };
      };
    };
    patch: {
      parameters: { path: { id: string } };
      requestBody: { content: { "application/json": UpdateKnowledgeDocPayload } };
      responses: {
        200: { content: { "application/json": KnowledgeDocumentSummary } };
      };
    };
    delete: {
      parameters: { path: { id: string } };
      responses: {
        200: {
          content: { "application/json": { deleted: boolean; id: string } };
        };
      };
    };
  };

  "/api/v1/admin/knowledge-docs/upload": {
    post: {
      requestBody: { content: { "multipart/form-data": FormData } };
      responses: {
        201: { content: { "application/json": KnowledgeDocumentDetail } };
      };
    };
  };

  "/api/v1/admin/knowledge-docs/{id}/reupload": {
    parameters: { path: { id: string } };
    post: {
      parameters: { path: { id: string } };
      requestBody: { content: { "multipart/form-data": FormData } };
      responses: {
        200: { content: { "application/json": KnowledgeDocumentSummary } };
      };
    };
  };

  "/api/v1/admin/ai/stop": {
    post: {
      requestBody: {
        content: {
          "application/json": { sessionId: string; messageId: string };
        };
      };
      responses: {
        200: {
          content: {
            "application/json": {
              stopped: boolean;
              sessionId?: string;
              messageId?: string;
            };
          };
        };
      };
    };
  };

  "/api/v1/admin/ai/history": {
    get: {
      parameters: {
        query: { sessionId: string; limit?: number };
      };
      responses: {
        200: {
          content: {
            "application/json": unknown;
          };
        };
      };
    };
  };

  "/api/v1/admin/ai/sessions": {
    get: {
      parameters: {
        query?: {
          domain?: string;
          q?: string;
          page?: number;
          limit?: number;
        };
      };
      responses: {
        200: {
          content: {
            "application/json": AdminAiChatSessionSummary[];
          };
        };
      };
    };
  };

  "/api/v1/admin/ai/sessions/{sessionId}": {
    parameters: { path: { sessionId: string } };
    patch: {
      parameters: { path: { sessionId: string } };
      requestBody: {
        content: {
          "application/json": { title: string };
        };
      };
      responses: {
        200: {
          content: {
            "application/json": AdminAiChatSessionSummary;
          };
        };
      };
    };
    delete: {
      parameters: { path: { sessionId: string } };
      responses: {
        204: {
          content?: never;
        };
      };
    };
  };

  "/api/v1/uploads/images": {
    post: {
      parameters: {
        query?: {
          folder?: "ai-chat" | "support-tickets";
        };
      };
      requestBody: {
        content: {
          "multipart/form-data": FormData;
        };
      };
      responses: {
        201: {
          content: {
            "application/json": {
              url: string;
              mimeType: string;
              sizeBytes: number;
            };
          };
        };
      };
    };
  };

  "/api/v1/admin/ai/images": {
    post: {
      requestBody: {
        content: {
          "multipart/form-data": FormData;
        };
      };
      responses: {
        201: {
          content: {
            "application/json": {
              url: string;
              mimeType: string;
              sizeBytes: number;
            };
          };
        };
      };
    };
  };

  // ── Customer Support & Escalation Tickets ──────────────────────────────
  "/api/v1/admin/support/tickets": {
    get: {
      parameters: {
        query?: {
          status?: SupportTicketStatus;
          category?: SupportTicketCategory;
          priority?: SupportTicketPriority;
          assignedToId?: string;
          unassignedOnly?: boolean;
          search?: string;
          page?: number;
          limit?: number;
        };
      };
      responses: {
        200: {
          content: {
            "application/json": AdminSupportTicketSummary[];
          };
        };
      };
    };
  };

  "/api/v1/admin/support/tickets/counts": {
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

  "/api/v1/admin/support/tickets/{id}": {
    parameters: { path: { id: string } };
    get: {
      parameters: { path: { id: string } };
      responses: {
        200: {
          content: {
            "application/json": AdminSupportTicketDetail;
          };
        };
      };
    };
    patch: {
      parameters: { path: { id: string } };
      requestBody: {
        content: {
          "application/json": UpdateSupportTicketPayload;
        };
      };
      responses: {
        200: {
          content: {
            "application/json": AdminSupportTicketDetail;
          };
        };
      };
    };
  };

  "/api/v1/admin/support/tickets/{id}/claim": {
    parameters: { path: { id: string } };
    post: {
      parameters: { path: { id: string } };
      responses: {
        200: {
          content: {
            "application/json": AdminSupportTicketDetail;
          };
        };
      };
    };
  };

  "/api/v1/admin/vouchers/{id}/notify": {
    parameters: { path: { id: string } };
    post: {
      parameters: { path: { id: string } };
      responses: {
        202: {
          content: {
            "application/json": NotifyVoucherResponse;
          };
        };
      };
    };
  };

  "/api/v1/admin/support/tickets/{id}/reply": {
    parameters: { path: { id: string } };
    post: {
      parameters: { path: { id: string } };
      requestBody: {
        content: {
          "application/json": StaffReplyTicketPayload;
        };
      };
      responses: {
        201: {
          content: {
            "application/json": AdminSupportTicketDetail;
          };
        };
      };
    };
  };

  // ── Notifications ──────────────────────────────────────────────────────
  "/api/v1/admin/notifications": {
    get: {
      parameters: {
        query?: {
          cursor?: string;
          limit?: number;
          category?: NotificationCategory;
          unreadOnly?: boolean;
        };
      };
      responses: {
        200: {
          content: {
            "application/json": AdminNotificationItem[];
          };
        };
      };
    };
  };

  "/api/v1/admin/notifications/unread-count": {
    get: {
      responses: {
        200: {
          content: {
            "application/json": NotificationUnreadCountResponse;
          };
        };
      };
    };
  };

  "/api/v1/admin/notifications/{id}/read": {
    parameters: { path: { id: string } };
    patch: {
      parameters: { path: { id: string } };
      responses: {
        200: {
          content: {
            "application/json": MarkNotificationReadResponse;
          };
        };
      };
    };
  };

  "/api/v1/admin/notifications/read-all": {
    post: {
      requestBody: {
        content: {
          "application/json": { category?: NotificationCategory };
        };
      };
      responses: {
        200: {
          content: {
            "application/json": MarkAllNotificationsReadResponse;
          };
        };
      };
    };
  };
}

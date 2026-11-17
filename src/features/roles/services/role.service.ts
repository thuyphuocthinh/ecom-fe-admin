import { api } from "@/libs/api";
import type {
  RoleItem,
  PermissionItem,
  CreateRolePayload,
  UpdateRolePayload,
} from "../types/role.types";

export const roleService = {
  async listRoles(): Promise<RoleItem[]> {
    const response = await (api.get as any)("/admin/roles");
    return (response?.data ?? []) as RoleItem[];
  },

  async getRole(id: string): Promise<RoleItem> {
    const response = await (api.get as any)(`/admin/roles/${id}`);
    return response.data as RoleItem;
  },

  async createRole(payload: CreateRolePayload): Promise<RoleItem> {
    const response = await (api.post as any)("/admin/roles", {
      body: payload,
    });
    return response.data as RoleItem;
  },

  async updateRole(id: string, payload: UpdateRolePayload): Promise<RoleItem> {
    const response = await (api.put as any)(`/admin/roles/${id}`, {
      body: payload,
    });
    return response.data as RoleItem;
  },

  async deleteRole(id: string): Promise<void> {
    await (api.delete as any)(`/admin/roles/${id}`);
  },

  async listPermissions(): Promise<Record<string, PermissionItem[]>> {
    const response = await (api.get as any)("/admin/permissions");
    return (response?.data ?? {}) as Record<string, PermissionItem[]>;
  },
};

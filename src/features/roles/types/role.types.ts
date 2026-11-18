export interface PermissionItem {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  module: string;
}

export interface RoleItem {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
  permissionsCount?: number;
  usersCount?: number;
  permissions?: PermissionItem[];
  permissionIds?: string[];
}

export interface CreateRolePayload {
  code: string;
  name: string;
  description?: string;
  permissionIds: string[];
}

export interface UpdateRolePayload {
  name?: string;
  description?: string;
  permissionIds?: string[];
}

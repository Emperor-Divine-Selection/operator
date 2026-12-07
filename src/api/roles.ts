import { ApiError, API_PREFIX, request } from "./client";
import type {
  CreateOperatorRoleInput,
  OperatorPermission,
  OperatorRole,
  UpdateOperatorRoleInput,
} from "./types";

export async function listOperatorPermissions(): Promise<
  OperatorPermission[]
> {
  const envelope = await request<OperatorPermission[]>(
    `${API_PREFIX}/operator/permissions`,
  );

  return envelope.data ?? [];
}

export async function listOperatorRoles(): Promise<OperatorRole[]> {
  const envelope = await request<OperatorRole[]>(
    `${API_PREFIX}/operator/roles`,
  );

  return envelope.data ?? [];
}

export async function createOperatorRole(
  input: CreateOperatorRoleInput,
): Promise<OperatorRole> {
  const envelope = await request<OperatorRole>(
    `${API_PREFIX}/operator/roles`,
    {
      method: "POST",
      body: input,
    },
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "创建成功但没有返回角色组");
  }
  return envelope.data;
}

export async function updateOperatorRole(
  roleId: string,
  input: UpdateOperatorRoleInput,
): Promise<OperatorRole> {
  const envelope = await request<OperatorRole>(
    `${API_PREFIX}/operator/roles/${encodeURIComponent(roleId)}`,
    {
      method: "PATCH",
      body: input,
    },
  );

  if (envelope.data === null) {
    throw new ApiError(5000, "更新成功但没有返回角色组");
  }
  return envelope.data;
}

export async function deleteOperatorRole(roleId: string): Promise<void> {
  await request<null>(
    `${API_PREFIX}/operator/roles/${encodeURIComponent(roleId)}`,
    { method: "DELETE" },
  );
}

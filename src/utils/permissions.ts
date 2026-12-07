import type { OperatorPermission, OperatorRole } from "../api/types";

export type PermissionGroup = {
  name: string;
  permissions: OperatorPermission[];
};

/** 按后端分组排序；`assignableOnly` 用于自建角色表单。 */
export function groupPermissions(
  permissions: OperatorPermission[],
  assignableOnly = false,
): PermissionGroup[] {
  const map = new Map<string, OperatorPermission[]>();

  for (const permission of permissions) {
    if (assignableOnly && !permission.assignable) {
      continue;
    }
    const group = map.get(permission.group_name) ?? [];
    group.push(permission);
    map.set(permission.group_name, group);
  }

  return Array.from(map.entries())
    .map(([name, items]) => ({
      name,
      permissions: [...items].sort(
        (left, right) => left.sort_order - right.sort_order,
      ),
    }))
    .sort(
      (left, right) =>
        (left.permissions[0]?.sort_order ?? 0) -
        (right.permissions[0]?.sort_order ?? 0),
    );
}

/** 角色已分配的权限；目录里找不到的权限保留原始 code。 */
export function rolePermissionGroups(
  role: OperatorRole,
  catalog: OperatorPermission[],
): PermissionGroup[] {
  const byCode = new Map(
    catalog.map((permission) => [permission.code, permission]),
  );

  const permissions = role.permissions.map((code) => {
    const permission = byCode.get(code);
    if (permission !== undefined) {
      return permission;
    }

    return {
      code,
      label: code,
      group_name: "其他",
      sort_order: 999,
      assignable: true,
    };
  });

  return groupPermissions(permissions);
}

export function hasAllPermissions(role: OperatorRole): boolean {
  return role.permissions.includes("*");
}

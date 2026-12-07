import { Text, View } from "nsh";
import { DataTable, type DataTableColumn } from "nsh/base";

import type { OperatorRole } from "../../api/types";
import { formatDateTime } from "../../utils/format";
import { hasAllPermissions } from "../../utils/permissions";
import { StatusPill } from "../StatusPill";

const COLUMNS: DataTableColumn[] = [
  { key: "name", title: "角色组", width: 320, grow: 1 },
  { key: "kind", title: "类型", width: 110 },
  { key: "permissions", title: "权限", width: 160 },
  { key: "updated_at", title: "更新时间", width: 180 },
];

function permissionText(role: OperatorRole): string {
  if (hasAllPermissions(role)) {
    return "全部权限";
  }
  if (role.permissions.length === 0) {
    return "未分配";
  }
  return `${role.permissions.length} 项权限`;
}

export function RoleTable(props: {
  rows: OperatorRole[];
  onOpen: (role: OperatorRole) => void;
}) {
  function openRow(row: number) {
    const role = props.rows[row];
    if (role !== undefined) {
      props.onOpen(role);
    }
  }

  return (
    <View class="min-h-0 flex-1">
      <DataTable
        class="flex-1"
        data={props.rows}
        columns={COLUMNS}
        rowHeight={48}
        headerHeight={40}
        fontSize={13}
        selection={null}
        rowSelectable={false}
        columnSelectable={false}
        cellSelectable={false}
        resizableColumns={false}
        movableColumns={false}
        stripe={false}
        accessibilityLabel="运营角色组列表"
        classes={{
          root: "rounded-xl border border-border bg-card",
          header: "bg-muted/20",
          headerCell: "px-4",
          row: "cursor-pointer border-b border-border",
          rowHover: "bg-muted/40",
          cell: "px-4",
          empty: "min-h-[320px]",
        }}
        onRowPress={(event) => openRow(event.row)}
        renderHeaderCell={(cell) => (
          <Text class="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            {cell.title}
          </Text>
        )}
        renderCell={(cell) => {
          const role = props.rows[cell.row];

          if (cell.key === "name") {
            const initial = role.name.trim().slice(0, 1) || "角";

            return (
              <View class="flex-row items-center gap-3">
                <View class="h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-muted/30">
                  <Text class="text-xs font-semibold text-foreground">
                    {initial}
                  </Text>
                </View>
                <View class="min-w-0 flex-1">
                  <Text class="truncate text-sm text-foreground">
                    {role.name}
                  </Text>
                </View>
              </View>
            );
          }

          if (cell.key === "kind") {
            return role.is_protected ? (
              <StatusPill tone="warning" label="内置" />
            ) : (
              <StatusPill tone="neutral" label="自建" />
            );
          }

          if (cell.key === "permissions") {
            return (
              <Text class="text-xs text-muted-foreground">
                {permissionText(role)}
              </Text>
            );
          }

          if (cell.key === "updated_at") {
            return (
              <Text class="text-xs text-muted-foreground">
                {formatDateTime(role.updated_at)}
              </Text>
            );
          }

          return (
            <Text class="text-sm text-muted-foreground">
              {cell.text || "—"}
            </Text>
          );
        }}
      />
    </View>
  );
}

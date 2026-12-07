import { Text, View } from "nsh";
import { DataTable, type DataTableColumn } from "nsh/base";

import type { OperatorAccount } from "../../api/types";
import { formatDateTime } from "../../utils/format";
import { EntityAvatar } from "../EntityAvatar";
import { AccountStatusBadge } from "./AccountStatusBadge";

const COLUMNS: DataTableColumn[] = [
  { key: "username", title: "账号", width: 220, grow: 1 },
  { key: "email", title: "邮箱", width: 260, grow: 1 },
  { key: "role", title: "角色组", width: 150 },
  { key: "status", title: "状态", width: 100 },
  { key: "password", title: "初始密码", width: 110 },
  { key: "created_at", title: "创建时间", width: 180 },
];

export function AccountTable(props: {
  rows: OperatorAccount[];
  onOpen: (account: OperatorAccount) => void;
}) {
  function openRow(row: number) {
    const account = props.rows[row];
    if (account !== undefined) {
      props.onOpen(account);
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
        accessibilityLabel="运营账号列表"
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
          const account = props.rows[cell.row];

          if (cell.key === "username") {
            return (
              <View class="flex-row items-center gap-2.5">
                <EntityAvatar
                  name={account.username}
                  url={account.avatar_url}
                  circle
                  class="h-7 w-7"
                  fallbackClass="text-[10px]"
                />
                <Text class="truncate text-sm text-foreground">
                  {account.username}
                </Text>
              </View>
            );
          }

          if (cell.key === "role") {
            return (
              <Text class="truncate text-sm text-muted-foreground">
                {account.role_name}
              </Text>
            );
          }

          if (cell.key === "status") {
            return <AccountStatusBadge status={account.status} />;
          }

          if (cell.key === "password") {
            return (
              <Text class="text-xs text-muted-foreground">
                {account.must_change_password ? "待修改" : "已设置"}
              </Text>
            );
          }

          if (cell.key === "created_at") {
            return (
              <Text class="text-xs text-muted-foreground">
                {formatDateTime(account.created_at)}
              </Text>
            );
          }

          return (
            <Text class="truncate text-sm text-muted-foreground">
              {cell.text || "—"}
            </Text>
          );
        }}
      />
    </View>
  );
}

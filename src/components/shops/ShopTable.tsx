import { Text, View } from "nsh";
import { DataTable, type DataTableColumn } from "nsh/base";

import type { ShopSummary } from "../../api/types";
import { formatDateTime } from "../../utils/format";
import { EntityAvatar } from "../EntityAvatar";
import { LifecycleBadge } from "../LifecycleBadge";

const COLUMNS: DataTableColumn[] = [
  { key: "name", title: "店铺", width: 260, grow: 1 },
  { key: "description", title: "简介", width: 320, grow: 2 },
  { key: "status", title: "状态", width: 100 },
  { key: "created_at", title: "创建时间", width: 180 },
];

export function ShopTable(props: {
  rows: ShopSummary[];
  onOpen: (shop: ShopSummary) => void;
}) {
  function openRow(row: number) {
    const shop = props.rows[row];
    if (shop !== undefined) {
      props.onOpen(shop);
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
        accessibilityLabel="店铺列表"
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
          const shop = props.rows[cell.row];

          if (cell.key === "name") {
            return (
              <View class="flex-row items-center gap-2.5">
                <EntityAvatar
                  name={shop.name}
                  url={shop.logo_url}
                  class="h-8 w-8"
                  fallbackClass="text-xs"
                />
                <Text class="truncate text-sm text-foreground">
                  {shop.name}
                </Text>
              </View>
            );
          }

          if (cell.key === "description") {
            return (
              <Text class="truncate text-sm text-muted-foreground">
                {shop.description || "—"}
              </Text>
            );
          }

          if (cell.key === "status") {
            return <LifecycleBadge status={shop.status} />;
          }

          if (cell.key === "created_at") {
            return (
              <Text class="text-xs text-muted-foreground">
                {formatDateTime(shop.created_at)}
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

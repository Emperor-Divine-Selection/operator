import { Text, View } from "nsh";
import { DataTable, type DataTableColumn } from "nsh/base";

import type { CategoryRow } from "../../utils/category-tree";
import { formatDateTime } from "../../utils/format";
import { CatalogStatusBadge } from "../CatalogStatusBadge";

const COLUMNS: DataTableColumn[] = [
  { key: "name", title: "类目", width: 360, grow: 1 },
  { key: "status", title: "状态", width: 100 },
  { key: "sort_order", title: "排序", width: 80 },
  { key: "child_count", title: "子类目", width: 90 },
  { key: "product_count", title: "商品", width: 90 },
  { key: "updated_at", title: "更新时间", width: 180 },
];

export function CategoryTreeTable(props: {
  rows: CategoryRow[];
  onOpen: (id: string) => void;
}) {
  return (
    <View class="min-h-0 flex-1">
      <DataTable
        class="flex-1"
        data={props.rows}
        columns={COLUMNS}
        rowHeight={56}
        headerHeight={40}
        fontSize={13}
        selection={null}
        columnSelectable={false}
        cellSelectable={false}
        resizableColumns={false}
        movableColumns={false}
        stripe={false}
        accessibilityLabel="类目列表"
        classes={{
          root: "rounded-xl border border-border bg-card",
          header: "bg-muted/20",
          headerCell: "px-4",
          row: "border-b border-border",
          rowHover: "bg-muted/40",
          cell: "px-4",
          empty: "min-h-[320px]",
        }}
        renderHeaderCell={(cell) => (
          <Text class="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            {cell.title}
          </Text>
        )}
        renderCell={(cell) => {
          const category = props.rows[cell.row];

          if (cell.key === "name") {
            return (
              <View
                class="gap-0.5"
                style={{ paddingLeft: category.depth * 18 }}
              >
                <Text class="text-sm text-foreground">
                  {category.name}
                </Text>
                <Text class="font-mono text-[10px] text-muted-foreground">
                  {category.id}
                </Text>
              </View>
            );
          }

          if (cell.key === "status") {
            return <CatalogStatusBadge status={category.status} />;
          }

          if (cell.key === "updated_at") {
            return (
              <Text class="text-xs text-muted-foreground">
                {formatDateTime(category.updated_at)}
              </Text>
            );
          }

          return (
            <Text class="text-sm text-muted-foreground">
              {cell.text || "0"}
            </Text>
          );
        }}
        onRowPress={({ row }) => {
          const category = props.rows[row];
          if (category) {
            props.onOpen(category.id);
          }
        }}
      />
    </View>
  );
}

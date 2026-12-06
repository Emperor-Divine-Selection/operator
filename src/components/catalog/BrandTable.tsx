import { Text, View } from "nsh";
import { DataTable, type DataTableColumn } from "nsh/base";

import type { Brand } from "../../api/types";
import { formatDateTime } from "../../utils/format";
import { CatalogStatusBadge } from "../CatalogStatusBadge";
import { BrandLogo } from "./BrandLogo";

const COLUMNS: DataTableColumn[] = [
  { key: "name", title: "品牌", width: 320, grow: 1 },
  { key: "status", title: "状态", width: 100 },
  { key: "sort_order", title: "排序", width: 80 },
  { key: "product_count", title: "商品", width: 80 },
  { key: "updated_at", title: "更新时间", width: 180 },
];

export function BrandTable(props: {
  rows: Brand[];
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
        accessibilityLabel="品牌列表"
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
          const brand = props.rows[cell.row];

          if (cell.key === "name") {
            return (
              <View class="flex-row items-center gap-3">
                <BrandLogo name={brand.name} url={brand.logo_url} />
                <View class="gap-0.5">
                  <Text class="text-sm text-foreground">
                    {brand.name}
                  </Text>
                  <Text class="font-mono text-[10px] text-muted-foreground">
                    {brand.id}
                  </Text>
                </View>
              </View>
            );
          }

          if (cell.key === "status") {
            return <CatalogStatusBadge status={brand.status} />;
          }

          if (cell.key === "updated_at") {
            return (
              <Text class="text-xs text-muted-foreground">
                {formatDateTime(brand.updated_at)}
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
          const brand = props.rows[row];
          if (brand) {
            props.onOpen(brand.id);
          }
        }}
      />
    </View>
  );
}

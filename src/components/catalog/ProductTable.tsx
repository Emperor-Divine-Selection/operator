import { Text, View } from "nsh";
import { DataTable, type DataTableColumn } from "nsh/base";

import type { OperatorProduct } from "../../api/types";
import {
  formatDateTime,
  formatPriceRange,
} from "../../utils/format";
import { EntityAvatar } from "../EntityAvatar";
import { StatusPill } from "../StatusPill";
import { ProductStatusBadge } from "./ProductStatusBadge";

const COLUMNS: DataTableColumn[] = [
  { key: "name", title: "商品", width: 360, grow: 1 },
  { key: "shop_name", title: "店铺", width: 220 },
  { key: "status", title: "状态", width: 150 },
  { key: "price", title: "价格", width: 150 },
  { key: "sku_count", title: "SKU", width: 80 },
  { key: "updated_at", title: "更新时间", width: 180 },
];

export function ProductTable(props: {
  rows: OperatorProduct[];
  onOpen: (product: OperatorProduct) => void;
}) {
  function openRow(row: number) {
    const product = props.rows[row];
    if (product !== undefined) {
      props.onOpen(product);
    }
  }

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
        rowSelectable={false}
        columnSelectable={false}
        cellSelectable={false}
        resizableColumns={false}
        movableColumns={false}
        stripe={false}
        accessibilityLabel="商品监管列表"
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
        onRowActivate={(event) => openRow(event.row)}
        renderHeaderCell={(cell) => (
          <Text class="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            {cell.title}
          </Text>
        )}
        renderCell={(cell) => {
          const product = props.rows[cell.row];

          if (cell.key === "name") {
            return (
              <View class="flex-row items-center gap-3">
                <EntityAvatar
                  name={product.name}
                  url={product.cover_image_url}
                  class="h-10 w-10"
                  fallbackClass="text-sm"
                />
                <View class="min-w-0 flex-1 gap-0.5">
                  <Text class="truncate text-sm text-foreground">
                    {product.name}
                  </Text>
                  <Text class="truncate text-[10px] text-muted-foreground">
                    {product.subtitle || "—"}
                  </Text>
                </View>
              </View>
            );
          }

          if (cell.key === "shop_name") {
            return (
              <View class="flex-row items-center gap-2">
                <EntityAvatar
                  name={product.shop_name}
                  url={product.shop_logo_url}
                  class="h-6 w-6"
                  fallbackClass="text-[10px]"
                />
                <Text class="truncate text-sm text-foreground">
                  {product.shop_name || "—"}
                </Text>
              </View>
            );
          }

          if (cell.key === "status") {
            return (
              <View class="flex-row flex-wrap items-center gap-1.5">
                <ProductStatusBadge
                  status={product.status}
                  forcedOffShelf={product.forced_off_shelf}
                />
                {product.archived ? (
                  <StatusPill tone="neutral" label="已归档" />
                ) : null}
              </View>
            );
          }

          if (cell.key === "price") {
            return (
              <Text class="text-sm text-foreground">
                {formatPriceRange(
                  product.min_price_cents,
                  product.max_price_cents,
                  product.sku_count,
                )}
              </Text>
            );
          }

          if (cell.key === "updated_at") {
            return (
              <Text class="text-xs text-muted-foreground">
                {formatDateTime(product.updated_at)}
              </Text>
            );
          }

          return (
            <Text class="text-sm text-muted-foreground">
              {cell.text || "0"}
            </Text>
          );
        }}
      />
    </View>
  );
}

import { Text, View } from "nsh";
import { Pagination, Select } from "nsh/base";

const DEFAULT_PAGE_SIZES = [10, 20, 50, 100];

/**
 * 列表页统一的底部分页：总数、每页条数、页码。
 * 接收 accessor 而不是快照值，资源加载完 / 翻页后能跟着更新。
 */
export function TablePagination(props: {
  page: () => number;
  pageCount: () => number;
  total: () => number;
  pageSize: () => number;
  pageSizes?: number[];
  loading?: () => boolean;
  loadingLabel?: string;
  unit?: string;
  paginationLabel: string;
  pageSizeTestID: string;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}) {
  return () => {
    if (props.loading?.()) {
      return (
        <View class="flex-row items-center">
          <Text class="text-xs text-muted-foreground">
            {props.loadingLabel ?? "正在读取…"}
          </Text>
        </View>
      );
    }

    const pageSizes = props.pageSizes ?? DEFAULT_PAGE_SIZES;
    const unit = props.unit ?? "条";
    const pageSize = props.pageSize();

    return (
      <View class="flex-row items-center justify-between">
        <Text class="text-xs text-muted-foreground">
          共 {props.total()} {unit} · 第 {props.page()} / {props.pageCount()} 页
        </Text>

        <View class="flex-row items-center gap-3">
          <Select
            testID={props.pageSizeTestID}
            value={String(pageSize)}
            items={pageSizes.map((size) => ({
              value: String(size),
              title: `${size} 条/页`,
            }))}
            accessibilityLabel="每页条数"
            onChange={({ value }) => {
              if (value !== null) {
                props.onPageSizeChange(Number(value));
              }
            }}
            popupClass="w-[140px] rounded-lg border border-border bg-popover p-1 shadow-lg"
            listClass="gap-0.5"
            itemClass="rounded-md px-2.5 py-2 text-xs text-muted-foreground hover:bg-muted selected:bg-muted selected:text-foreground"
            trigger={
              <View class="flex-row items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 hover:bg-muted active:bg-muted">
                <Text class="text-xs text-muted-foreground">
                  {pageSize} 条/页
                </Text>
                <Text class="text-[10px] text-muted-foreground">▾</Text>
              </View>
            }
          />

          <Pagination
            class="gap-2.5"
            page={props.page()}
            totalPages={props.pageCount()}
            accessibilityLabel={props.paginationLabel}
            itemClass="h-8 min-w-[32px] items-center justify-center rounded-md border border-transparent px-2 text-xs text-muted-foreground hover:border-border hover:bg-muted selected:border-primary/40 selected:bg-primary/10 selected:text-foreground disabled:opacity-40"
            onChange={({ page }) => props.onPageChange(page)}
            renderItem={(item) => {
              if (item.kind === "previous") {
                return (
                  <Text class="text-xs text-muted-foreground">上一页</Text>
                );
              }
              if (item.kind === "next") {
                return (
                  <Text class="text-xs text-muted-foreground">下一页</Text>
                );
              }
              if (item.kind === "ellipsis") {
                return <Text class="text-xs text-muted-foreground">…</Text>;
              }
              return <Text class="text-xs">{item.page}</Text>;
            }}
          />
        </View>
      </View>
    );
  };
}

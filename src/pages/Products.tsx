import {
  computed,
  effect,
  resource,
  signal,
  Text,
  View,
} from "nsh";
import { Button } from "nsh/base";

import { ApiError } from "../api/client";
import { listOperatorProducts } from "../api/products";
import type { ProductStatusFilter } from "../api/types";
import { ProductTable } from "../components/catalog/ProductTable";
import { FilterTabs } from "../components/list/FilterTabs";
import { ListEmpty } from "../components/list/ListEmpty";
import { ListError } from "../components/list/ListError";
import {
  TableSkeleton,
  type SkeletonColumn,
} from "../components/list/TableSkeleton";
import { TablePagination } from "../components/TablePagination";
import { auth } from "../stores/auth";
import { apiErrorMessage } from "../utils/api-error";

const DEFAULT_PAGE_SIZE = 20;

const STATUS_TABS: { value: ProductStatusFilter; label: string }[] = [
  { value: "", label: "全部" },
  { value: "draft", label: "草稿" },
  { value: "on_sale", label: "在售" },
  { value: "off_shelf", label: "已下架" },
];

const SKELETON_COLUMNS: SkeletonColumn[] = [
  { label: "商品", widthClass: "flex-[2]", lines: 2 },
  { label: "店铺", widthClass: "w-40" },
  { label: "状态", widthClass: "w-24", kind: "badge" },
  { label: "价格", widthClass: "w-32" },
  { label: "SKU", widthClass: "w-16" },
  { label: "更新时间", widthClass: "w-40" },
];

export function Products() {
  const status = signal<ProductStatusFilter>("");
  const archived = signal(false);
  const page = signal(1);
  const pageSize = signal(DEFAULT_PAGE_SIZE);

  const products = resource(
    () => ({
      status: status(),
      archived: archived(),
      page: page(),
      pageSize: pageSize(),
    }),
    ({ status, archived, page, pageSize }) =>
      listOperatorProducts({
        status,
        archived,
        page,
        page_size: pageSize,
      }),
  );

  const total = computed(() => products()?.meta.total ?? 0);
  const pageCount = computed(() =>
    Math.max(1, Math.ceil(total() / pageSize())),
  );
  const initialLoading = computed(
    () => products.loading() && products() === undefined,
  );
  const refreshing = computed(
    () => products.loading() && products() !== undefined,
  );

  effect(() => {
    const failure = products.error();
    if (failure instanceof ApiError && failure.code === 1002) {
      auth.refresh();
    }
  });

  function selectStatus(value: ProductStatusFilter) {
    if (status() === value) {
      return;
    }
    status.set(value);
    page.set(1);
  }

  function toggleArchived() {
    archived.update((value) => !value);
    page.set(1);
  }

  function goToPage(next: number) {
    const target = Math.min(Math.max(1, next), pageCount());
    if (target !== page()) {
      page.set(target);
    }
  }

  function changePageSize(next: number) {
    if (next === pageSize()) {
      return;
    }
    pageSize.set(next);
    page.set(1);
  }

  function refresh() {
    products.refetch();
  }

  function emptyTitle(): string {
    if (archived()) {
      return "暂无归档商品";
    }
    if (status() === "draft") {
      return "暂无草稿商品";
    }
    if (status() === "on_sale") {
      return "暂无在售商品";
    }
    if (status() === "off_shelf") {
      return "暂无已下架商品";
    }
    return "暂无商品";
  }

  return (
    <View class="w-full flex-1 gap-4 bg-background p-6">
      <View class="flex-row items-end justify-between">
        <View class="gap-1">
          <Text class="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
            operator / products
          </Text>
          <Text class="text-2xl font-semibold tracking-[0.04em] text-foreground">
            商品监管
          </Text>
          <Text class="text-xs text-muted-foreground">
            {() =>
              initialLoading()
                ? "正在读取商品…"
                : `全平台商品 · 共 ${total()} 个`
            }
          </Text>
        </View>

        <View class="flex-row items-center gap-2">
          {() =>
            refreshing() ? (
              <Text class="text-[11px] text-muted-foreground">
                刷新中…
              </Text>
            ) : null
          }
          <Button
            testID="product-archived"
            onPress={toggleArchived}
            class={
              archived()
                ? "rounded-md border border-primary/40 bg-primary/10 px-3 py-2 hover:bg-primary/15 active:bg-primary/20"
                : "rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted"
            }
          >
            <Text
              class={
                archived()
                  ? "text-xs text-primary"
                  : "text-xs text-muted-foreground"
              }
            >
              只看归档
            </Text>
          </Button>
          <Button
            onPress={refresh}
            class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted"
          >
            <Text class="text-xs text-muted-foreground">刷新</Text>
          </Button>
        </View>
      </View>

      <FilterTabs
        tabs={() => STATUS_TABS}
        value={() => status()}
        onChange={selectStatus}
        testIDPrefix="product-tab"
        accessibilityLabel="商品状态筛选"
      />

      {() => {
        if (initialLoading()) {
          return <TableSkeleton columns={SKELETON_COLUMNS} />;
        }

        const failure = products.error();
        if (failure != null) {
          return (
            <ListError
              message={apiErrorMessage(
                failure,
                "加载失败，请稍后重试",
                { 1005: "没有查看商品的权限" },
              )}
              onRetry={refresh}
            />
          );
        }

        const data = products();
        if (!data || data.items.length === 0) {
          return (
            <ListEmpty
              title={emptyTitle()}
              description={
                archived()
                  ? "归档商品不会出现在普通商品列表里"
                  : "换一个状态，或者稍后再试"
              }
            >
              <Button
                onPress={refresh}
                class="rounded-md border border-border px-4 py-2 hover:bg-muted active:bg-muted"
              >
                <Text class="text-xs text-muted-foreground">刷新</Text>
              </Button>
              {archived() ? (
                <Button
                  onPress={toggleArchived}
                  class="rounded-md bg-primary px-4 py-2 hover:bg-primary/90 active:bg-primary/90"
                >
                  <Text class="text-xs font-semibold text-primary-foreground">
                    查看普通商品
                  </Text>
                </Button>
              ) : null}
            </ListEmpty>
          );
        }

        return <ProductTable rows={data.items} />;
      }}

      <TablePagination
        page={page}
        pageCount={pageCount}
        total={total}
        pageSize={pageSize}
        loading={initialLoading}
        loadingLabel="正在读取商品…"
        unit="个"
        paginationLabel="商品监管分页"
        pageSizeTestID="products-page-size"
        onPageChange={goToPage}
        onPageSizeChange={changePageSize}
      />
    </View>
  );
}

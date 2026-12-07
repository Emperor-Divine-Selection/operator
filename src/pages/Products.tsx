import {
  cleanup,
  computed,
  effect,
  resource,
  signal,
  Text,
  View,
} from "nsh";
import { Button } from "nsh/base";

import { ApiError } from "../api/client";
import {
  getOperatorProduct,
  listOperatorProducts,
} from "../api/products";
import type {
  OperatorProductDetail,
  ProductStatusFilter,
} from "../api/types";
import { ProductDetailDialog } from "../components/catalog/ProductDetailDialog";
import { ProductHeader } from "../components/catalog/ProductHeader";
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
  const selectedId = signal<string | null>(null);
  const closing = signal(false);

  let closeTimer: ReturnType<typeof setTimeout> | undefined;

  cleanup(() => {
    if (closeTimer !== undefined) {
      clearTimeout(closeTimer);
    }
  });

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

  const selected = computed(
    () =>
      products()?.items.find((item) => item.id === selectedId()) ??
      null,
  );

  const detail = resource<string | null, OperatorProductDetail | null>(
    () => selectedId(),
    (productId) =>
      productId === null
        ? Promise.resolve(null as OperatorProductDetail | null)
        : getOperatorProduct(productId),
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
    const failure = products.error() ?? detail.error();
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

  function openProduct(productId: string) {
    closing.set(false);
    selectedId.set(productId);
  }

  function closeDetail() {
    if (closing()) {
      return;
    }

    closing.set(true);
    closeTimer = setTimeout(() => {
      closeTimer = undefined;
      selectedId.set(null);
      closing.set(false);
    }, 200);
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
      <ProductHeader
        total={total}
        initialLoading={initialLoading}
        refreshing={refreshing}
        archived={archived}
        onToggleArchived={toggleArchived}
        onRefresh={refresh}
      />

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

        return (
          <ProductTable
            rows={data.items}
            onOpen={(product) => openProduct(product.id)}
          />
        );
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

      {() => {
        const product = selected();
        if (product === null) {
          return null;
        }

        return (
          <ProductDetailDialog
            product={product}
            detail={detail}
            detailLoading={() => detail.loading()}
            detailFailure={() => detail.error()}
            closing={closing}
            onClose={closeDetail}
            onRetryDetail={() => detail.refetch()}
          />
        );
      }}
    </View>
  );
}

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
  allowPublishProduct,
  forceOffShelfProduct,
  getOperatorProduct,
  listOperatorProducts,
} from "../api/products";
import type {
  OperatorProduct,
  OperatorProductDetail,
  ProductStatusFilter,
} from "../api/types";
import { ProductDetailDialog } from "../components/catalog/ProductDetailDialog";
import { ProductHeader } from "../components/catalog/ProductHeader";
import { ProductTable } from "../components/catalog/ProductTable";
import {
  PRODUCT_PAGE_SIZE,
  PRODUCT_SKELETON_COLUMNS,
  PRODUCT_STATUS_TABS,
} from "../components/catalog/productListMeta";
import { FilterTabs } from "../components/list/FilterTabs";
import { ListEmpty } from "../components/list/ListEmpty";
import { ListError } from "../components/list/ListError";
import { TableSkeleton } from "../components/list/TableSkeleton";
import { TablePagination } from "../components/TablePagination";
import { auth } from "../stores/auth";
import { toast } from "../stores/toast";
import { apiErrorMessage } from "../utils/api-error";
import { productEmptyTitle } from "../utils/product";

export function Products() {
  const status = signal<ProductStatusFilter>("");
  const archived = signal(false);
  const page = signal(1);
  const pageSize = signal(PRODUCT_PAGE_SIZE);
  const selected = signal<OperatorProduct | null>(null);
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

  const detail = resource<string | null, OperatorProductDetail | null>(
    () => selected()?.id ?? null,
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

  function openProduct(product: OperatorProduct) {
    closing.set(false);
    selected.set(product);
  }

  function closeDetail() {
    if (closing()) {
      return;
    }

    closing.set(true);
    closeTimer = setTimeout(() => {
      closeTimer = undefined;
      selected.set(null);
      closing.set(false);
    }, 200);
  }

  async function changeProductStatus(
    action: "force_off_shelf" | "allow_publish",
    reason: string,
  ): Promise<void> {
    const product = selected();
    if (product === null) {
      return;
    }
    try {
      if (action === "force_off_shelf") {
        await forceOffShelfProduct(product.id, reason);
      } else {
        await allowPublishProduct(product.id);
      }

      toast.success(
        action === "force_off_shelf"
          ? "商品已强制下架"
          : "已解除强制下架",
      );
      detail.refetch();
      products.refetch();
    } catch (failure) {
      if (failure instanceof ApiError && failure.code === 1002) {
        auth.refresh();
      }
      throw failure;
    }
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
        tabs={() => PRODUCT_STATUS_TABS}
        value={() => status()}
        onChange={selectStatus}
        testIDPrefix="product-tab"
        accessibilityLabel="商品状态筛选"
      />

      {() => {
        if (initialLoading()) {
          return <TableSkeleton columns={PRODUCT_SKELETON_COLUMNS} />;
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
              title={productEmptyTitle(archived(), status())}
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
            onOpen={(product) => openProduct(product)}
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
            canForceOffShelf={auth.hasPermission("product.force_off_shelf")}
            canAllowPublish={auth.hasPermission("product.allow_publish")}
            onClose={closeDetail}
            onRetryDetail={() => detail.refetch()}
            onForceOffShelf={(reason) =>
              changeProductStatus("force_off_shelf", reason)
            }
            onAllowPublish={() => changeProductStatus("allow_publish", "")}
          />
        );
      }}
    </View>
  );
}

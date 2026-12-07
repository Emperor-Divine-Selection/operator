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
  freezeShop,
  getShop,
  listShops,
  unfreezeShop,
} from "../api/shops";
import type {
  ShopDetail,
  ShopStatus,
  ShopStatusFilter,
  ShopSummary,
} from "../api/types";
import { ListEmpty } from "../components/list/ListEmpty";
import { ListError } from "../components/list/ListError";
import {
  TableSkeleton,
  type SkeletonColumn,
} from "../components/list/TableSkeleton";
import { ShopDetailDialog } from "../components/shops/ShopDetailDialog";
import { ShopHeader } from "../components/shops/ShopHeader";
import { ShopTable } from "../components/shops/ShopTable";
import { ShopToolbar } from "../components/shops/ShopToolbar";
import { TablePagination } from "../components/TablePagination";
import { auth } from "../stores/auth";
import { toast } from "../stores/toast";
import { apiErrorMessage } from "../utils/api-error";

const PAGE_SIZE = 20;

const SKELETON_COLUMNS: SkeletonColumn[] = [
  { label: "店铺", widthClass: "flex-[2]" },
  { label: "简介", widthClass: "flex-[2]" },
  { label: "状态", widthClass: "w-20", kind: "badge" },
  { label: "创建时间", widthClass: "w-40" },
];

export function Shops() {
  const status = signal<ShopStatusFilter>("");
  const keyword = signal("");
  const appliedKeyword = signal("");
  const page = signal(1);
  const pageSize = signal(PAGE_SIZE);
  const selected = signal<ShopSummary | null>(null);
  const closing = signal(false);

  let closeTimer: ReturnType<typeof setTimeout> | undefined;

  cleanup(() => {
    if (closeTimer !== undefined) {
      clearTimeout(closeTimer);
    }
  });

  const shops = resource(
    () => ({
      status: status(),
      keyword: appliedKeyword(),
      page: page(),
      pageSize: pageSize(),
    }),
    ({ status, keyword, page, pageSize }) =>
      listShops({
        status,
        keyword,
        page,
        page_size: pageSize,
      }),
  );

  const detail = resource<string | null, ShopDetail | null>(
    () => selected()?.id ?? null,
    (shopId) =>
      shopId === null
        ? Promise.resolve(null as ShopDetail | null)
        : getShop(shopId),
  );

  const total = computed(() => shops()?.meta.total ?? 0);
  const pageCount = computed(() =>
    Math.max(1, Math.ceil(total() / pageSize())),
  );
  const initialLoading = computed(
    () => shops.loading() && shops() === undefined,
  );
  const refreshing = computed(
    () => shops.loading() && shops() !== undefined,
  );

  effect(() => {
    const failure = shops.error() ?? detail.error();
    if (failure instanceof ApiError && failure.code === 1002) {
      auth.refresh();
    }
  });

  function selectStatus(value: ShopStatusFilter) {
    if (status() === value) {
      return;
    }
    status.set(value);
    page.set(1);
  }

  function applyKeyword() {
    appliedKeyword.set(keyword().trim());
    page.set(1);
  }

  function clearKeyword() {
    keyword.set("");
    appliedKeyword.set("");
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
    shops.refetch();
  }

  function openShop(shop: ShopSummary) {
    closing.set(false);
    selected.set(shop);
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

  async function changeShopStatus(next: ShopStatus) {
    const shop = selected();
    if (shop === null) {
      return;
    }

    try {
      if (next === "frozen") {
        await freezeShop(shop.id);
      } else {
        await unfreezeShop(shop.id);
      }

      toast.success(next === "frozen" ? "店铺已冻结" : "店铺已解冻");
      detail.refetch();
      shops.refetch();
    } catch (failure) {
      if (failure instanceof ApiError && failure.code === 1002) {
        auth.refresh();
      }
      throw failure;
    }
  }

  return (
    <View class="w-full flex-1 gap-4 bg-background p-6">
      <ShopHeader
        total={total}
        initialLoading={initialLoading}
        refreshing={refreshing}
        onRefresh={refresh}
      />

      <ShopToolbar
        status={status}
        keyword={keyword}
        appliedKeyword={appliedKeyword}
        onStatusChange={selectStatus}
        onKeywordChange={(value) => keyword.set(value)}
        onApply={applyKeyword}
        onClear={clearKeyword}
      />

      {() => {
        if (initialLoading()) {
          return <TableSkeleton columns={SKELETON_COLUMNS} />;
        }

        const failure = shops.error();
        if (failure !== undefined) {
          return (
            <ListError
              message={apiErrorMessage(
                failure,
                "加载失败，请稍后重试",
                { 1005: "没有查看店铺的权限" },
              )}
              onRetry={refresh}
            />
          );
        }

        const data = shops();
        if (!data || data.items.length === 0) {
          return (
            <ListEmpty
              title={appliedKeyword() ? "没有找到匹配的店铺" : "暂无店铺"}
              description={
                appliedKeyword()
                  ? "换一个关键词，或者清空筛选"
                  : "审批通过的店铺会出现在这里"
              }
            >
              <Button
                onPress={refresh}
                class="rounded-md border border-border px-4 py-2 hover:bg-muted active:bg-muted"
              >
                <Text class="text-xs text-muted-foreground">刷新</Text>
              </Button>
              {() =>
                appliedKeyword() ? (
                  <Button
                    onPress={clearKeyword}
                    class="rounded-md bg-primary px-4 py-2 hover:bg-primary/90 active:bg-primary/90"
                  >
                    <Text class="text-xs font-semibold text-primary-foreground">
                      清空搜索
                    </Text>
                  </Button>
                ) : null
              }
            </ListEmpty>
          );
        }

        return <ShopTable rows={data.items} onOpen={openShop} />;
      }}

      <TablePagination
        page={page}
        pageCount={pageCount}
        total={total}
        pageSize={pageSize}
        loading={initialLoading}
        loadingLabel="正在读取店铺…"
        unit="家"
        paginationLabel="店铺列表分页"
        pageSizeTestID="shops-page-size"
        onPageChange={goToPage}
        onPageSizeChange={changePageSize}
      />

      {() => {
        const shop = selected();
        if (shop === null) {
          return null;
        }

        return (
          <ShopDetailDialog
            shop={shop}
            detail={detail}
            detailLoading={() => detail.loading()}
            detailFailure={() => detail.error()}
            closing={closing}
            canFreeze={auth.hasPermission("shop.freeze")}
            canUnfreeze={auth.hasPermission("shop.unfreeze")}
            onClose={closeDetail}
            onRetryDetail={() => detail.refetch()}
            onChangeStatus={changeShopStatus}
          />
        );
      }}
    </View>
  );
}

import {
  cleanup,
  computed,
  effect,
  resource,
  signal,
  View,
} from "nsh";

import { ApiError } from "../api/client";
import { listMerchants } from "../api/merchants";
import { freezeShop, getShop, unfreezeShop } from "../api/shops";
import type {
  MerchantAccount,
  MerchantStatusFilter,
  ShopDetail,
  ShopStatus,
} from "../api/types";
import { MerchantDetailDialog } from "../components/merchants/MerchantDetailDialog";
import { MerchantHeader } from "../components/merchants/MerchantHeader";
import { MerchantList } from "../components/merchants/MerchantList";
import { auth } from "../stores/auth";
import { toast } from "../stores/toast";

const DEFAULT_PAGE_SIZE = 20;

export function Merchants() {
  const status = signal<MerchantStatusFilter>("");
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

  const merchants = resource(
    () => ({
      status: status(),
      page: page(),
      pageSize: pageSize(),
    }),
    ({ status, page, pageSize }) =>
      listMerchants({ status, page, page_size: pageSize }),
  );

  const selected = computed(
    () =>
      merchants()?.items.find((item) => item.id === selectedId()) ??
      null,
  );

  const shop = resource(
    () => selected()?.shop_id ?? null,
    (shopId) =>
      shopId === null ? Promise.resolve(null) : getShop(shopId),
  );

  const total = computed(() => merchants()?.meta.total ?? 0);
  const pageCount = computed(() =>
    Math.max(1, Math.ceil(total() / pageSize())),
  );
  const initialLoading = computed(
    () => merchants.loading() && merchants() === undefined,
  );
  const refreshing = computed(
    () => merchants.loading() && merchants() !== undefined,
  );

  effect(() => {
    const failure = merchants.error() ?? shop.error();
    if (failure instanceof ApiError && failure.code === 1002) {
      auth.refresh();
    }
  });

  function selectStatus(value: MerchantStatusFilter) {
    if (status() === value) {
      return;
    }
    status.set(value);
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
    merchants.refetch();
  }

  function openMerchant(merchant: MerchantAccount) {
    closing.set(false);
    selectedId.set(merchant.id);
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

  async function changeShopStatus(next: ShopStatus) {
    const merchant = selected();
    if (merchant === null) {
      return;
    }

    try {
      if (next === "frozen") {
        await freezeShop(merchant.shop_id);
      } else {
        await unfreezeShop(merchant.shop_id);
      }

      toast.success(next === "frozen" ? "店铺已冻结" : "店铺已解冻");
      shop.refetch();
      merchants.refetch();
    } catch (failure) {
      if (failure instanceof ApiError && failure.code === 1002) {
        auth.refresh();
      }
      throw failure;
    }
  }

  const canFreeze = auth.hasPermission("shop.freeze");
  const canUnfreeze = auth.hasPermission("shop.unfreeze");

  return (
    <View class="relative w-full flex-1 gap-4 bg-background p-6">
      <MerchantHeader
        initialLoading={initialLoading}
        total={total}
        refreshing={refreshing}
        onRefresh={refresh}
      />

      <MerchantList
        rows={() => merchants()?.items ?? []}
        status={status}
        initialLoading={initialLoading}
        failure={() => merchants.error()}
        total={total}
        page={page}
        pageCount={pageCount}
        pageSize={pageSize}
        onStatusChange={selectStatus}
        onRetry={refresh}
        onPageChange={goToPage}
        onPageSizeChange={changePageSize}
        onOpen={openMerchant}
      />

      {() => {
        const merchant = selected();
        if (merchant === null) {
          return null;
        }

        return (
          <MerchantDetailDialog
            merchant={merchant}
            shop={shop}
            shopLoading={() => shop.loading()}
            shopFailure={() => shop.error()}
            closing={closing}
            canFreeze={canFreeze}
            canUnfreeze={canUnfreeze}
            onClose={closeDetail}
            onRetryShop={() => shop.refetch()}
            onChangeShopStatus={changeShopStatus}
          />
        );
      }}
    </View>
  );
}

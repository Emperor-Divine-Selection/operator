import {
  cleanup,
  computed,
  effect,
  resource,
  signal,
  View,
} from "nsh";

import { ApiError } from "../api/client";
import {
  freezeMerchant,
  getMerchant,
  listMerchants,
  unfreezeMerchant,
} from "../api/merchants";
import type {
  MerchantAccount,
  MerchantDetail,
  MerchantStatus,
  MerchantStatusFilter,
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

  const detail = resource<string | null, MerchantDetail | null>(
    () => selectedId(),
    (merchantId) =>
      merchantId === null
        ? Promise.resolve(null as MerchantDetail | null)
        : getMerchant(merchantId),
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
    const failure = merchants.error() ?? detail.error();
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

  async function changeMerchantStatus(next: MerchantStatus) {
    const merchant = selected();
    if (merchant === null) {
      return;
    }

    try {
      if (next === "frozen") {
        await freezeMerchant(merchant.id);
      } else {
        await unfreezeMerchant(merchant.id);
      }

      toast.success(
        next === "frozen" ? "商户账号已冻结" : "商户账号已解冻",
      );
      detail.refetch();
      merchants.refetch();
    } catch (failure) {
      if (failure instanceof ApiError && failure.code === 1002) {
        auth.refresh();
      }
      throw failure;
    }
  }

  const canFreeze = auth.hasPermission("merchant.freeze");
  const canUnfreeze = auth.hasPermission("merchant.unfreeze");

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
            detail={detail}
            detailLoading={() => detail.loading()}
            detailFailure={() => detail.error()}
            closing={closing}
            canFreeze={canFreeze}
            canUnfreeze={canUnfreeze}
            onClose={closeDetail}
            onRetryDetail={() => detail.refetch()}
            onChangeMerchantStatus={changeMerchantStatus}
          />
        );
      }}
    </View>
  );
}

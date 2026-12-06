import { computed, effect, resource, signal, Text, View } from "nsh";
import {
  Button,
  DataTable,
  type DataTableColumn,
} from "nsh/base";

import { ApiError } from "../api/client";
import {
  listUnactivatedMerchants,
  resendMerchantInvite,
} from "../api/merchant-invites";
import type { UnactivatedMerchant } from "../api/types";
import { ContentDialog } from "../components/ContentDialog";
import { TablePagination } from "../components/TablePagination";
import { ListEmpty } from "../components/list/ListEmpty";
import { ListError } from "../components/list/ListError";
import {
  TableSkeleton,
  type SkeletonColumn,
} from "../components/list/TableSkeleton";
import { auth } from "../stores/auth";
import { toast } from "../stores/toast";
import { apiErrorMessage } from "../utils/api-error";
import { formatDateTime } from "../utils/format";

const DEFAULT_PAGE_SIZE = 20;

const COLUMNS: DataTableColumn[] = [
  { key: "shop_name", title: "店铺", width: 280, grow: 1 },
  { key: "username", title: "账号", width: 140 },
  { key: "email", title: "邮箱", width: 240, grow: 1 },
  { key: "created_at", title: "通过时间", width: 180 },
  { key: "action", title: "操作", width: 120, selectable: false },
];

const SKELETON_COLUMNS: SkeletonColumn[] = [
  { label: "店铺", widthClass: "flex-[2]", lines: 2 },
  { label: "账号", widthClass: "w-32" },
  { label: "邮箱", widthClass: "flex-[2]" },
  { label: "通过时间", widthClass: "w-40" },
  { label: "操作", widthClass: "w-28", kind: "button" },
];

export function Activation() {
  const page = signal(1);
  const pageSize = signal(DEFAULT_PAGE_SIZE);
  const confirming = signal<UnactivatedMerchant | null>(null);
  const resending = signal(false);
  const resendError = signal<string | null>(null);

  const canReview = auth.hasPermission("merchant_application.review");

  const merchants = resource(
    () => ({
      page: page(),
      pageSize: pageSize(),
    }),
    ({ page, pageSize }) =>
      listUnactivatedMerchants({ page, page_size: pageSize }),
  );

  const total = computed(() => merchants()?.meta.total ?? 0);
  const pageCount = computed(() =>
    Math.max(1, Math.ceil(total() / pageSize())),
  );
  const initialLoading = computed(
    () => merchants.loading() && merchants() === undefined,
  );

  effect(() => {
    const failure = merchants.error();
    if (failure instanceof ApiError && failure.code === 1002) {
      auth.refresh();
    }
  });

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

  function openConfirm(merchant: UnactivatedMerchant) {
    resendError.set(null);
    confirming.set(merchant);
  }

  function closeConfirm() {
    if (resending()) {
      return;
    }
    confirming.set(null);
    resendError.set(null);
  }

  async function submitResend() {
    const merchant = confirming();
    if (merchant === null || resending()) {
      return;
    }

    resending.set(true);
    resendError.set(null);

    try {
      await resendMerchantInvite(merchant.id);
      confirming.set(null);
      toast.success("邀请已重发", "旧链接已失效，只保留最新一封");
      merchants.refetch();
    } catch (failure) {
      if (failure instanceof ApiError) {
        if (failure.code === 1006) {
          confirming.set(null);
          toast.info("该商户已激活或冻结", "列表已刷新");
          merchants.refetch();
        } else if (failure.code === 1002) {
          confirming.set(null);
          toast.error("登录已失效", "正在返回登录页");
          auth.refresh();
        } else if (failure.code === 1005) {
          confirming.set(null);
          toast.error("没有重发邀请的权限");
        } else {
          resendError.set(failure.message || "邮件发送失败，请稍后重试");
        }
      } else {
        resendError.set("邮件发送失败，请稍后重试");
      }
    } finally {
      resending.set(false);
    }
  }

  return (
    <View class="w-full flex-1 gap-4 bg-background p-6">
      <View class="flex-row items-end justify-between">
        <View class="gap-1">
          <Text class="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
            operator / activation
          </Text>
          <Text class="text-2xl font-semibold tracking-[0.04em] text-foreground">
            待激活商户
          </Text>
          <Text class="text-xs text-muted-foreground">
            {() =>
              initialLoading()
                ? "正在读取待激活商户…"
                : `已通过审核，但还没设置密码 · 共 ${total()} 个`
            }
          </Text>
        </View>

        <View class="flex-row items-center gap-3">
          {() =>
            merchants.loading() && merchants() !== undefined ? (
              <Text class="text-[11px] text-muted-foreground">刷新中…</Text>
            ) : null
          }
          <Button
            onPress={refresh}
            class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted"
          >
            <Text class="text-xs text-muted-foreground">刷新</Text>
          </Button>
        </View>
      </View>

      {() => {
        if (initialLoading()) {
          return <TableSkeleton columns={SKELETON_COLUMNS} />;
        }

        const failure = merchants.error();
        if (failure != null) {
          return (
            <ListError
              message={apiErrorMessage(
                failure,
                "加载失败，请稍后重试",
                { 1005: "没有查看待激活商户的权限" },
              )}
              onRetry={refresh}
            />
          );
        }

        const data = merchants();
        if (!data || data.items.length === 0) {
          return (
            <ListEmpty
              title="暂无待激活商户"
              description="通过审核且还没设置密码的商户会出现在这里"
            >
              <Button
                onPress={refresh}
                class="rounded-md border border-border px-4 py-2 hover:bg-muted active:bg-muted"
              >
                <Text class="text-xs text-muted-foreground">刷新</Text>
              </Button>
            </ListEmpty>
          );
        }

        return (
          <View class="min-h-0 flex-1">
            <DataTable
              class="flex-1"
              data={data.items}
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
              accessibilityLabel="待激活商户列表"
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
                const merchant = data.items[cell.row];

                if (cell.key === "shop_name") {
                  return (
                    <View class="gap-0.5">
                      <Text class="text-sm text-foreground">
                        {merchant.shop_name}
                      </Text>
                      <Text class="font-mono text-[10px] text-muted-foreground">
                        {merchant.id}
                      </Text>
                    </View>
                  );
                }

                if (cell.key === "created_at") {
                  return (
                    <Text class="text-xs text-muted-foreground">
                      {formatDateTime(merchant.created_at)}
                    </Text>
                  );
                }

                if (cell.key === "action") {
                  if (!canReview) {
                    return (
                      <Text class="text-xs text-muted-foreground">—</Text>
                    );
                  }
                  return (
                    <Button
                      testID={`resend-${merchant.id}`}
                      onPress={() => openConfirm(merchant)}
                      class="rounded-md border border-border px-2.5 py-1.5 hover:bg-muted active:bg-muted"
                    >
                      <Text class="text-xs text-muted-foreground">
                        重发邀请
                      </Text>
                    </Button>
                  );
                }

                return (
                  <Text
                    class={
                      cell.key === "email"
                        ? "text-sm text-muted-foreground"
                        : "text-sm text-foreground"
                    }
                  >
                    {cell.text || "—"}
                  </Text>
                );
              }}
            />
          </View>
        );
      }}

      <TablePagination
        page={page}
        pageCount={pageCount}
        total={total}
        pageSize={pageSize}
        loading={initialLoading}
        loadingLabel="正在读取商户…"
        unit="个"
        paginationLabel="待激活商户分页"
        pageSizeTestID="activation-page-size"
        onPageChange={goToPage}
        onPageSizeChange={changePageSize}
      />

      <ContentDialog
        open={confirming() !== null}
        onOpenChange={(open) => {
          if (!open) {
            closeConfirm();
          }
        }}
        closeOnEscape={!resending()}
        closeOnBackdropPress={!resending()}
        class="gap-4 rounded-2xl border border-border bg-card p-6"
      >
        <Text class="text-lg text-foreground">重发邀请</Text>
        <Text class="text-sm text-muted-foreground">
          将给「{confirming()?.shop_name ?? ""}」重新发送设密邮件。
          旧链接会立即失效，只保留最新一封。
        </Text>

        {resendError() !== null ? (
          <Text class="text-sm text-destructive">{resendError()}</Text>
        ) : null}

        <View class="flex-row justify-end gap-2">
          <Button
            onPress={closeConfirm}
            disabled={resending()}
            class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted disabled:opacity-40"
          >
            <Text class="text-xs text-muted-foreground">取消</Text>
          </Button>
          <Button
            testID="confirm-resend"
            onPress={submitResend}
            disabled={resending()}
            busy={resending()}
            class="rounded-md bg-primary px-3 py-2 hover:bg-primary/90 active:bg-primary/90 disabled:opacity-40"
          >
            <Text class="text-xs font-semibold text-primary-foreground">
              {resending() ? "发送中…" : "确认重发"}
            </Text>
          </Button>
        </View>
      </ContentDialog>
    </View>
  );
}

import { computed, effect, resource, Scroll, signal, Text, View } from "nsh";
import { Button, Dialog } from "nsh/base";

import { ApiError } from "../api/client";
import {
  listUnactivatedMerchants,
  resendMerchantInvite,
} from "../api/merchant-invites";
import type { UnactivatedMerchant } from "../api/types";
import { auth } from "../stores/auth";
import { toast } from "../stores/toast";
import { formatDateTime } from "../utils/format";

const PAGE_SIZE = 20;

function ErrorState(props: { error: unknown; onRetry: () => void }) {
  let message = "加载失败，请稍后重试";

  if (props.error instanceof ApiError) {
    if (props.error.code === 1005) {
      message = "没有查看待激活商户的权限";
    } else if (props.error.code === 1002) {
      message = "登录已失效，正在返回登录页";
    } else if (props.error.message) {
      message = props.error.message;
    }
  }

  return (
    <View class="min-h-[320px] items-center justify-center gap-3 p-6">
      <Text class="text-sm text-destructive">{message}</Text>
      <Button
        onPress={props.onRetry}
        class="rounded-md border border-border px-3 py-1.5 active:bg-muted"
      >
        <Text class="text-xs text-muted-foreground">重试</Text>
      </Button>
    </View>
  );
}

export function Activation() {
  const page = signal(1);
  const confirming = signal<UnactivatedMerchant | null>(null);
  const resending = signal(false);
  const resendError = signal<string | null>(null);

  const canReview = auth.hasPermission("merchant_application.review");

  const merchants = resource(
    () => page(),
    (page) =>
      listUnactivatedMerchants({ page, page_size: PAGE_SIZE }),
  );

  const total = computed(() => merchants()?.meta.total ?? 0);
  const pageCount = computed(() => Math.max(1, Math.ceil(total() / PAGE_SIZE)));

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
      <View class="flex-row items-center justify-between">
        <Text class="text-xs text-muted-foreground">
          已通过审核，但还没设置密码 · 共 {total()} 个
          {merchants.loading() && merchants() !== undefined
            ? " · 刷新中…"
            : ""}
        </Text>
        <Text class="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
          operator / activation
        </Text>
      </View>

      <View class="overflow-hidden rounded-xl border border-border bg-card">
        <View class="flex-row items-center gap-3 border-b border-border px-4 py-3">
          <Text class="flex-[2] text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            店铺
          </Text>
          <Text class="flex-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            账号
          </Text>
          <Text class="flex-[2] text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            邮箱
          </Text>
          <Text class="w-40 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            通过时间
          </Text>
          <Text class="w-28 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            操作
          </Text>
        </View>

        {() => {
          if (merchants.loading() && merchants() === undefined) {
            return (
              <View class="min-h-[320px] items-center justify-center">
                <Text class="text-sm text-muted-foreground">
                  正在读取待激活商户…
                </Text>
              </View>
            );
          }

          const failure = merchants.error();
          if (failure != null) {
            return (
              <ErrorState
                error={failure}
                onRetry={() => merchants.refetch()}
              />
            );
          }

          const data = merchants();
          if (!data || data.items.length === 0) {
            return (
              <View class="min-h-[320px] items-center justify-center gap-2">
                <Text class="text-sm text-muted-foreground">
                  暂无待激活商户
                </Text>
                <Text class="text-xs text-muted-foreground">
                  通过审核的商户会出现在这里
                </Text>
              </View>
            );
          }

          return (
            <Scroll style={{ maxHeight: 520 }}>
              <Each of={data.items} key={(merchant) => merchant.id}>
                {(merchant) => (
                  <View class="flex-row items-center gap-3 border-b border-border px-4 py-3">
                    <View class="flex-[2] flex-row items-center gap-2">
                      <View class="h-7 w-7 items-center justify-center rounded-full bg-muted">
                        <Text class="text-xs font-semibold text-primary">
                          {merchant().shop_name.slice(0, 1)}
                        </Text>
                      </View>
                      <Text class="text-sm text-foreground">
                        {merchant().shop_name}
                      </Text>
                    </View>

                    <Text class="flex-1 text-sm text-muted-foreground">
                      {merchant().username}
                    </Text>
                    <Text class="flex-[2] text-sm text-muted-foreground">
                      {merchant().email}
                    </Text>
                    <Text class="w-40 text-xs text-muted-foreground">
                      {formatDateTime(merchant().created_at)}
                    </Text>

                    <View class="w-28">
                      {canReview ? (
                        <Button
                          testID={`resend-${merchant().id}`}
                          onPress={() => openConfirm(merchant())}
                          class="rounded-md border border-border px-2.5 py-1.5 active:bg-muted"
                        >
                          <Text class="text-xs text-muted-foreground">
                            重发邀请
                          </Text>
                        </Button>
                      ) : (
                        <Text class="text-xs text-muted-foreground">
                          无权限
                        </Text>
                      )}
                    </View>
                  </View>
                )}
              </Each>
            </Scroll>
          );
        }}
      </View>

      <View class="flex-row items-center justify-between">
        <Text class="text-xs text-muted-foreground">
          共 {total()} 个 · 第 {page()} / {pageCount()} 页
        </Text>

        <View class="flex-row gap-2">
          <Button
            onPress={() => goToPage(page() - 1)}
            disabled={page() <= 1}
            class="rounded-md border border-border px-3 py-1.5 active:bg-muted disabled:opacity-40"
          >
            <Text class="text-xs text-muted-foreground">上一页</Text>
          </Button>
          <Button
            onPress={() => goToPage(page() + 1)}
            disabled={page() >= pageCount()}
            class="rounded-md border border-border px-3 py-1.5 active:bg-muted disabled:opacity-40"
          >
            <Text class="text-xs text-muted-foreground">下一页</Text>
          </Button>
        </View>
      </View>

      <Dialog
        open={confirming() !== null}
        onOpenChange={(event) => {
          if (!event.open) {
            closeConfirm();
          }
        }}
        closeOnEscape={!resending()}
        closeOnBackdropPress={!resending()}
        backdropClass="bg-black/60"
        class="m-auto w-[420px] gap-4 rounded-2xl border border-border bg-card p-6"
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
            class="rounded-md border border-border px-3 py-2 active:bg-muted disabled:opacity-40"
          >
            <Text class="text-xs text-muted-foreground">取消</Text>
          </Button>
          <Button
            testID="confirm-resend"
            onPress={submitResend}
            disabled={resending()}
            busy={resending()}
            class="rounded-md bg-primary px-3 py-2 active:bg-primary/90 disabled:opacity-50"
          >
            <Text class="text-xs font-semibold text-primary-foreground">
              {resending() ? "发送中…" : "确认重发"}
            </Text>
          </Button>
        </View>
      </Dialog>
    </View>
  );
}

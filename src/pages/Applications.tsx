import {
  computed,
  effect,
  resource,
  Scroll,
  signal,
  Text,
  View,
} from "nsh";
import { Button } from "nsh/base";

import { ApiError } from "../api/client";
import { listMerchantApplications } from "../api/merchant-applications";
import type {
  ApplicationStatusFilter,
  MerchantApplication,
} from "../api/types";
import { StatusBadge } from "../components/StatusBadge";
import { formatDateTime } from "../format";
import { auth } from "../stores/auth";

const PAGE_SIZE = 20;

const STATUS_TABS: { value: ApplicationStatusFilter; label: string }[] = [
  { value: "pending", label: "待审" },
  { value: "approved", label: "已通过" },
  { value: "rejected", label: "已拒绝" },
  { value: "", label: "全部" },
];

function ErrorState(props: { error: unknown; onRetry: () => void }) {
  let message = "加载失败，请稍后重试";

  if (props.error instanceof ApiError) {
    if (props.error.code === 1005) {
      message = "没有查看入驻申请的权限";
    } else if (props.error.code === 1002) {
      message = "登录已失效，正在返回登录页";
    } else if (props.error.message) {
      message = props.error.message;
    }
  }

  return (
    <View class="flex-1 items-center justify-center gap-3 p-6">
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

export function Applications(props: {
  onOpen: (application: MerchantApplication) => void;
  refreshKey?: () => number;
}) {
  const status = signal<ApplicationStatusFilter>("pending");
  const page = signal(1);

  const apps = resource(
    () => ({
      status: status(),
      page: page(),
      refresh: props.refreshKey?.() ?? 0,
    }),
    ({ status, page }) =>
      listMerchantApplications({ status, page, page_size: PAGE_SIZE }),
  );

  const total = computed(() => apps()?.meta.total ?? 0);
  const pageCount = computed(() => Math.max(1, Math.ceil(total() / PAGE_SIZE)));

  effect(() => {
    const failure = apps.error();
    if (failure instanceof ApiError && failure.code === 1002) {
      auth.refresh();
    }
  });

  function selectStatus(value: ApplicationStatusFilter) {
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

  return (
    <View class="flex-1 gap-4 bg-background p-6">
      <View class="flex-row items-center justify-between">
        <Text class="text-xs text-muted-foreground">
          商户入驻申请 · 共 {total()} 条
          {apps.loading() && apps() !== undefined ? " · 刷新中…" : ""}
        </Text>
        <Text class="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
          operator / applications
        </Text>
      </View>

      <View class="flex-row gap-1">
        <Each of={STATUS_TABS} key={(tab) => tab.value}>
          {(tab) => (
            <View
              role="button"
              onPress={() => selectStatus(tab().value)}
              class={
                status() === tab().value
                  ? "rounded-md border border-primary/30 bg-muted px-3 py-1.5"
                  : "rounded-md border border-transparent px-3 py-1.5 active:bg-muted"
              }
            >
              <Text
                class={
                  status() === tab().value
                    ? "text-xs text-primary"
                    : "text-xs text-muted-foreground"
                }
              >
                {tab().label}
              </Text>
            </View>
          )}
        </Each>
      </View>

      <View class="flex-1 overflow-hidden rounded-xl border border-border bg-card">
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
            提交时间
          </Text>
          <Text class="w-20 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            状态
          </Text>
        </View>

        {() => {
          if (apps.loading() && apps() === undefined) {
            return (
              <View class="flex-1 items-center justify-center">
                <Text class="text-sm text-muted-foreground">正在读取申请…</Text>
              </View>
            );
          }

          const failure = apps.error();
          if (failure != null) {
            return <ErrorState error={failure} onRetry={() => apps.refetch()} />;
          }

          const data = apps();
          if (!data || data.items.length === 0) {
            return (
              <View class="flex-1 items-center justify-center gap-2">
                <Text class="text-sm text-muted-foreground">暂无申请</Text>
                <Text class="text-xs text-muted-foreground">换个状态看看</Text>
              </View>
            );
          }

          return (
            <Scroll class="flex-1">
              <Each of={data.items} key={(application) => application.id}>
                {(application) => (
                  <View
                    role="button"
                    onPress={() => props.onOpen(application())}
                    class="flex-row items-center gap-3 border-b border-border px-4 py-3 hover:bg-muted active:bg-muted"
                  >
                    <Text class="flex-[2] text-sm text-foreground">
                      {application().shop_name}
                    </Text>
                    <Text class="flex-1 text-sm text-muted-foreground">
                      {application().username}
                    </Text>
                    <Text class="flex-[2] text-sm text-muted-foreground">
                      {application().email}
                    </Text>
                    <Text class="w-40 text-xs text-muted-foreground">
                      {formatDateTime(application().created_at)}
                    </Text>
                    <View class="w-20">
                      <StatusBadge status={application().status} />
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
          共 {total()} 条 · 第 {page()} / {pageCount()} 页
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
    </View>
  );
}

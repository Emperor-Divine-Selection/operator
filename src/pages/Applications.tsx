import {
  colorScheme,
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
import { formatDateTime } from "../utils/format";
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
    <View class="min-h-[360px] items-center justify-center gap-3 p-6">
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

function StatCard(props: {
  label: string;
  value: number | undefined;
  tone: "pending" | "approved" | "rejected" | "total";
}) {
  function color(): string {
    if (props.tone === "pending") {
      return colorScheme() === "dark" ? "#f5c76b" : "#9a6a00";
    }
    if (props.tone === "approved") {
      return colorScheme() === "dark" ? "#35e0a1" : "#0f7a55";
    }
    if (props.tone === "rejected") {
      return colorScheme() === "dark" ? "#ff5c7a" : "#b8324f";
    }
    return colorScheme() === "dark" ? "#e9e6ff" : "#221a33";
  }

  return (
    <View class="flex-1 gap-1.5 rounded-xl border border-border bg-card p-4">
      <Text class="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
        {props.label}
      </Text>
      <Text class="text-2xl font-semibold" style={{ color: color() }}>
        {props.value ?? "—"}
      </Text>
    </View>
  );
}

function emptyTitle(status: ApplicationStatusFilter): string {
  if (status === "pending") {
    return "暂无待审申请";
  }
  if (status === "approved") {
    return "暂无已通过申请";
  }
  if (status === "rejected") {
    return "暂无已拒绝申请";
  }
  return "暂无入驻申请";
}

function EmptyState(props: {
  title: string;
  showAll: boolean;
  onRefresh: () => void;
  onShowAll: () => void;
}) {
  return (
    <View class="min-h-[360px] items-center justify-center gap-5 p-10">
      <View class="relative h-[180px] w-[180px] items-center justify-center">
        <View class="absolute h-[180px] w-[180px] rounded-full border border-border" />
        <View class="absolute h-[130px] w-[130px] rounded-full border border-primary/30" />
        <View class="absolute h-[72px] w-[72px] rotate-45 border border-accent/30" />
        <View class="h-2 w-2 rounded-full bg-primary" />
      </View>

      <View class="items-center gap-1">
        <Text class="text-lg tracking-[0.12em] text-foreground">
          {props.title}
        </Text>
        <Text class="text-sm text-muted-foreground">
          当前筛选下没有记录
        </Text>
      </View>

      <View class="flex-row gap-2">
        <Button
          onPress={props.onRefresh}
          class="rounded-md border border-border px-4 py-2 active:bg-muted"
        >
          <Text class="text-xs text-muted-foreground">刷新</Text>
        </Button>
        {props.showAll ? (
          <Button
            onPress={props.onShowAll}
            class="rounded-md bg-primary px-4 py-2 active:bg-primary/90"
          >
            <Text class="text-xs font-semibold text-primary-foreground">
              查看全部
            </Text>
          </Button>
        ) : null}
      </View>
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

  const counts = resource(
    () => props.refreshKey?.() ?? 0,
    async () => {
      const [pending, approved, rejected] = await Promise.all([
        listMerchantApplications({ status: "pending", page: 1, page_size: 1 }),
        listMerchantApplications({ status: "approved", page: 1, page_size: 1 }),
        listMerchantApplications({ status: "rejected", page: 1, page_size: 1 }),
      ]);

      const pendingTotal = pending.meta.total ?? 0;
      const approvedTotal = approved.meta.total ?? 0;
      const rejectedTotal = rejected.meta.total ?? 0;

      return {
        pending: pendingTotal,
        approved: approvedTotal,
        rejected: rejectedTotal,
        total: pendingTotal + approvedTotal + rejectedTotal,
      };
    },
  );

  const total = computed(() => apps()?.meta.total ?? 0);
  const pageCount = computed(() => Math.max(1, Math.ceil(total() / PAGE_SIZE)));

  effect(() => {
    const failure = apps.error() ?? counts.error();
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
    <View class="w-full flex-1 gap-4 bg-background p-6">
      <View class="flex-row items-center justify-between">
        <Text class="text-xs text-muted-foreground">
          商户入驻申请 · 共 {total()} 条
          {apps.loading() && apps() !== undefined ? " · 刷新中…" : ""}
        </Text>
        <Text class="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
          operator / applications
        </Text>
      </View>

      <View class="flex-row gap-3">
        <StatCard label="待审" value={counts()?.pending} tone="pending" />
        <StatCard label="已通过" value={counts()?.approved} tone="approved" />
        <StatCard label="已拒绝" value={counts()?.rejected} tone="rejected" />
        <StatCard label="总计" value={counts()?.total} tone="total" />
      </View>

      <View class="flex-row items-center gap-1 self-start rounded-lg border border-border bg-card p-1">
        <Each of={STATUS_TABS} key={(tab) => tab.value}>
          {(tab) => (
            <View
              role="button"
              onPress={() => selectStatus(tab().value)}
              class={
                status() === tab().value
                  ? "rounded-md bg-primary px-3 py-1.5"
                  : "rounded-md px-3 py-1.5 active:bg-muted"
              }
            >
              <Text
                class={
                  status() === tab().value
                    ? "text-xs font-semibold text-primary-foreground"
                    : "text-xs text-muted-foreground"
                }
              >
                {tab().label}
              </Text>
            </View>
          )}
        </Each>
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
            提交时间
          </Text>
          <Text class="w-20 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            状态
          </Text>
        </View>

        {() => {
          if (apps.loading() && apps() === undefined) {
            return (
              <View class="min-h-[360px] items-center justify-center">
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
              <EmptyState
                title={emptyTitle(status())}
                showAll={status() !== ""}
                onRefresh={() => apps.refetch()}
                onShowAll={() => selectStatus("")}
              />
            );
          }

          return (
            <Scroll style={{ maxHeight: 520 }}>
              <Each of={data.items} key={(application) => application.id}>
                {(application) => (
                  <View
                    role="button"
                    onPress={() => props.onOpen(application())}
                    class="flex-row items-center gap-3 border-b border-border px-4 py-3 hover:bg-muted active:bg-muted"
                  >
                    <View class="flex-[2] flex-row items-center gap-2">
                      <View class="h-7 w-7 items-center justify-center rounded-full bg-muted">
                        <Text class="text-xs font-semibold text-primary">
                          {application().shop_name.slice(0, 1)}
                        </Text>
                      </View>
                      <Text class="text-sm text-foreground">
                        {application().shop_name}
                      </Text>
                    </View>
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

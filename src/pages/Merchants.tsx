import {
  computed,
  effect,
  resource,
  signal,
  Text,
  View,
} from "nsh";
import {
  Button,
  DataTable,
  Tab,
  Tabs,
  type DataTableColumn,
} from "nsh/base";

import { ApiError } from "../api/client";
import { listMerchants } from "../api/merchants";
import type {
  MerchantAccount,
  MerchantRole,
  MerchantStatusFilter,
} from "../api/types";
import { LifecycleBadge } from "../components/LifecycleBadge";
import { TablePagination } from "../components/TablePagination";
import { auth } from "../stores/auth";
import { formatDateTime } from "../utils/format";

const DEFAULT_PAGE_SIZE = 20;

const STATUS_TABS: { value: MerchantStatusFilter; label: string }[] = [
  { value: "", label: "全部" },
  { value: "active", label: "正常" },
  { value: "frozen", label: "冻结" },
];

const COLUMNS: DataTableColumn[] = [
  { key: "shop_name", title: "店铺", width: 280, grow: 1 },
  { key: "username", title: "商户账号", width: 280 },
  { key: "email", title: "邮箱", width: 220, grow: 1 },
  { key: "role", title: "角色", width: 100 },
  { key: "status", title: "状态", width: 100 },
  { key: "created_at", title: "创建时间", width: 180 },
];

function roleText(role: MerchantRole): string {
  if (role === "owner") {
    return "店主";
  }
  if (role === "staff") {
    return "店小二";
  }
  return role;
}

function ErrorState(props: { error: unknown; onRetry: () => void }) {
  let message = "加载失败，请稍后重试";

  if (props.error instanceof ApiError) {
    if (props.error.code === 1005) {
      message = "没有查看商户列表的权限";
    } else if (props.error.code === 1002) {
      message = "登录已失效，正在返回登录页";
    } else if (props.error.message) {
      message = props.error.message;
    }
  }

  return (
    <View class="min-h-[360px] items-center justify-center gap-3 rounded-xl border border-border bg-card p-10">
      <Text class="text-sm text-destructive">{message}</Text>
      <Button
        onPress={props.onRetry}
        class="rounded-md border border-border px-4 py-2 hover:bg-muted active:bg-muted"
      >
        <Text class="text-xs text-muted-foreground">重试</Text>
      </Button>
    </View>
  );
}

function TableSkeleton() {
  return (
    <View class="overflow-hidden rounded-xl border border-border bg-card">
      <View class="flex-row items-center gap-3 border-b border-border bg-muted/20 px-4 py-3">
        <Text class="flex-[2] text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          店铺
        </Text>
        <Text class="w-40 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          商户账号
        </Text>
        <Text class="flex-[2] text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          邮箱
        </Text>
        <Text class="w-20 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          角色
        </Text>
        <Text class="w-20 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          状态
        </Text>
        <Text class="w-40 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          创建时间
        </Text>
      </View>

      <Each of={[1, 2, 3, 4, 5, 6]} key={(row) => row}>
        {(row) => (
          <View class="flex-row items-center gap-3 border-b border-border px-4 py-4">
            <View class="flex-[2] gap-2">
              <View class="h-3 w-28 rounded bg-muted" />
              <View class="h-2 w-44 rounded bg-muted/70" />
            </View>
            <View class="w-40 gap-2">
              <View class="h-3 w-24 rounded bg-muted" />
              <View class="h-2 w-36 rounded bg-muted/70" />
            </View>
            <View class="flex-[2]">
              <View class="h-3 w-40 rounded bg-muted" />
            </View>
            <View class="w-20">
              <View class="h-3 w-12 rounded bg-muted" />
            </View>
            <View class="w-20">
              <View class="h-5 w-14 rounded-full bg-muted" />
            </View>
            <View class="w-40">
              <View class="h-3 w-28 rounded bg-muted" />
            </View>
          </View>
        )}
      </Each>
    </View>
  );
}

function EmptyState(props: { onRefresh: () => void }) {
  return (
    <View class="min-h-[360px] items-center justify-center gap-3 rounded-xl border border-border bg-card p-10">
      <Text class="text-sm font-medium text-foreground">暂无商户</Text>
      <Text class="text-xs text-muted-foreground">
        审批通过并激活的商户账号会出现在这里
      </Text>
      <Button
        onPress={props.onRefresh}
        class="mt-2 rounded-md border border-border px-4 py-2 hover:bg-muted active:bg-muted"
      >
        <Text class="text-xs text-muted-foreground">刷新</Text>
      </Button>
    </View>
  );
}

export function Merchants() {
  const status = signal<MerchantStatusFilter>("");
  const page = signal(1);
  const pageSize = signal(DEFAULT_PAGE_SIZE);

  const merchants = resource(
    () => ({
      status: status(),
      page: page(),
      pageSize: pageSize(),
    }),
    ({ status, page, pageSize }) =>
      listMerchants({ status, page, page_size: pageSize }),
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

  return (
    <View class="w-full flex-1 gap-4 bg-background p-6">
      <View class="flex-row items-end justify-between">
        <View class="gap-1">
          <Text class="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
            operator / merchants
          </Text>
          <Text class="text-2xl font-semibold tracking-[0.04em] text-foreground">
            商户列表
          </Text>
          <Text class="text-xs text-muted-foreground">
            {() =>
              initialLoading()
                ? "正在读取商户…"
                : `店铺下的商户账号 · 共 ${total()} 个`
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

      <Tabs
        class="relative flex-row gap-1 border-b border-border"
        indicatorClass="bottom-0 h-[2px] bg-primary"
        accessibilityLabel="商户状态筛选"
      >
        <Each of={STATUS_TABS} key={(tab) => tab.value}>
          {(tab) => (
            <Tab
              testID={`merchant-tab-${tab().value || "all"}`}
              selected={status() === tab().value}
              onPress={() => selectStatus(tab().value)}
              class="px-3 py-3"
            >
              <Text
                class={
                  status() === tab().value
                    ? "text-sm font-medium text-foreground"
                    : "text-sm text-muted-foreground hover:text-foreground"
                }
              >
                {tab().label}
              </Text>
            </Tab>
          )}
        </Each>
      </Tabs>

      {() => {
        if (initialLoading()) {
          return <TableSkeleton />;
        }

        const failure = merchants.error();
        if (failure != null) {
          return <ErrorState error={failure} onRetry={refresh} />;
        }

        const data = merchants();
        if (!data || data.items.length === 0) {
          return <EmptyState onRefresh={refresh} />;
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
              accessibilityLabel="商户列表"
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
                        {merchant.shop_id}
                      </Text>
                    </View>
                  );
                }

                if (cell.key === "username") {
                  return (
                    <View class="gap-0.5">
                      <Text class="text-sm text-foreground">
                        {merchant.username}
                      </Text>
                      <Text class="font-mono text-[10px] text-muted-foreground">
                        {merchant.id}
                      </Text>
                    </View>
                  );
                }

                if (cell.key === "role") {
                  return (
                    <Text class="text-sm text-muted-foreground">
                      {roleText(merchant.role)}
                    </Text>
                  );
                }

                if (cell.key === "status") {
                  return <LifecycleBadge status={merchant.status} />;
                }

                if (cell.key === "created_at") {
                  return (
                    <Text class="text-xs text-muted-foreground">
                      {formatDateTime(merchant.created_at)}
                    </Text>
                  );
                }

                return (
                  <Text class="text-sm text-muted-foreground">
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
        paginationLabel="商户列表分页"
        pageSizeTestID="merchants-page-size"
        onPageChange={goToPage}
        onPageSizeChange={changePageSize}
      />
    </View>
  );
}

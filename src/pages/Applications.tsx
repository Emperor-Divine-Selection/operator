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
  type DataTableColumn,
} from "nsh/base";

import { ApiError } from "../api/client";
import { listMerchantApplications } from "../api/merchant-applications";
import type {
  ApplicationStatusFilter,
  MerchantApplication,
} from "../api/types";
import { StatusBadge } from "../components/StatusBadge";
import { StatTile } from "../components/StatTile";
import { TablePagination } from "../components/TablePagination";
import { FilterTabs } from "../components/list/FilterTabs";
import { ListEmpty } from "../components/list/ListEmpty";
import { ListError } from "../components/list/ListError";
import {
  TableSkeleton,
  type SkeletonColumn,
} from "../components/list/TableSkeleton";
import { formatDateTime } from "../utils/format";
import { apiErrorMessage } from "../utils/api-error";
import { auth } from "../stores/auth";

const DEFAULT_PAGE_SIZE = 20;

const STATUS_TABS: { value: ApplicationStatusFilter; label: string }[] = [
  { value: "pending", label: "待审" },
  { value: "approved", label: "已通过" },
  { value: "rejected", label: "已拒绝" },
  { value: "", label: "全部" },
];

const COLUMNS: DataTableColumn[] = [
  { key: "shop_name", title: "店铺", width: 280, grow: 1 },
  { key: "username", title: "账号", width: 130 },
  { key: "email", title: "邮箱", width: 240, grow: 1 },
  { key: "created_at", title: "提交时间", width: 180 },
  { key: "status", title: "状态", width: 100 },
];

const SKELETON_COLUMNS: SkeletonColumn[] = [
  { label: "店铺", widthClass: "flex-[2]", lines: 2 },
  { label: "账号", widthClass: "w-32" },
  { label: "邮箱", widthClass: "flex-[2]" },
  { label: "提交时间", widthClass: "w-40" },
  { label: "状态", widthClass: "w-20", kind: "badge" },
];

type ApplicationCounts = {
  pending: number;
  approved: number;
  rejected: number;
  total: number;
};

function countFor(
  value: ApplicationStatusFilter,
  counts: ApplicationCounts | undefined,
): number | undefined {
  if (counts === undefined) {
    return undefined;
  }
  if (value === "pending") {
    return counts.pending;
  }
  if (value === "approved") {
    return counts.approved;
  }
  if (value === "rejected") {
    return counts.rejected;
  }
  return counts.total;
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

export function Applications(props: {
  onOpen: (application: MerchantApplication) => void;
  refreshKey?: () => number;
}) {
  const status = signal<ApplicationStatusFilter>("pending");
  const page = signal(1);
  const pageSize = signal(DEFAULT_PAGE_SIZE);

  const apps = resource(
    () => ({
      status: status(),
      page: page(),
      pageSize: pageSize(),
      refresh: props.refreshKey?.() ?? 0,
    }),
    ({ status, page, pageSize }) =>
      listMerchantApplications({
        status,
        page,
        page_size: pageSize,
      }),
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
  const pageCount = computed(() =>
    Math.max(1, Math.ceil(total() / pageSize())),
  );
  const initialLoading = computed(
    () => apps.loading() && apps() === undefined,
  );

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

  function changePageSize(next: number) {
    if (next === pageSize()) {
      return;
    }
    pageSize.set(next);
    page.set(1);
  }

  function refresh() {
    apps.refetch();
    counts.refetch();
  }

  return (
    <View class="w-full flex-1 gap-4 bg-background p-6">
      <View class="flex-row items-end justify-between">
        <View class="gap-1">
          <Text class="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
            operator / applications
          </Text>
          <Text class="text-2xl font-semibold tracking-[0.04em] text-foreground">
            入驻审核
          </Text>
          <Text class="text-xs text-muted-foreground">
            {() =>
              initialLoading()
                ? "正在读取入驻申请…"
                : `审核商户提交的入驻申请 · 共 ${
                    counts()?.total ?? total()
                  } 条`
            }
          </Text>
        </View>

        <View class="flex-row items-center gap-3">
          {() =>
            apps.loading() && apps() !== undefined ? (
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

      <View class="flex-row gap-3">
        <StatTile
          label="待审"
          value={counts()?.pending}
          active={status() === "pending"}
          onPress={() => selectStatus("pending")}
        />
        <StatTile
          label="已通过"
          value={counts()?.approved}
          active={status() === "approved"}
          onPress={() => selectStatus("approved")}
        />
        <StatTile
          label="已拒绝"
          value={counts()?.rejected}
          active={status() === "rejected"}
          onPress={() => selectStatus("rejected")}
        />
        <StatTile
          label="总计"
          value={counts()?.total}
          active={status() === ""}
          onPress={() => selectStatus("")}
        />
      </View>

      <FilterTabs
        tabs={() =>
          STATUS_TABS.map((tab) => ({
            ...tab,
            count: countFor(tab.value, counts()),
          }))
        }
        value={() => status()}
        onChange={selectStatus}
        testIDPrefix="status-tab"
        accessibilityLabel="申请状态筛选"
      />

      {() => {
        if (initialLoading()) {
          return <TableSkeleton columns={SKELETON_COLUMNS} />;
        }

        const failure = apps.error();
        if (failure != null) {
          return (
            <ListError
              message={apiErrorMessage(
                failure,
                "加载失败，请稍后重试",
                { 1005: "没有查看入驻申请的权限" },
              )}
              onRetry={refresh}
            />
          );
        }

        const data = apps();
        if (!data || data.items.length === 0) {
          return (
            <ListEmpty
              title={emptyTitle(status())}
              description="当前筛选下没有记录"
            >
              <Button
                onPress={refresh}
                class="rounded-md border border-border px-4 py-2 hover:bg-muted active:bg-muted"
              >
                <Text class="text-xs text-muted-foreground">刷新</Text>
              </Button>
              {status() !== "" ? (
                <Button
                  onPress={() => selectStatus("")}
                  class="rounded-md bg-primary px-4 py-2 hover:bg-primary/90 active:bg-primary/90"
                >
                  <Text class="text-xs font-semibold text-primary-foreground">
                    查看全部
                  </Text>
                </Button>
              ) : null}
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
              columnSelectable={false}
              cellSelectable={false}
              resizableColumns={false}
              movableColumns={false}
              stripe={false}
              accessibilityLabel="入驻申请列表"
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
                const application = data.items[cell.row];

                if (cell.key === "shop_name") {
                  return (
                    <View class="gap-0.5">
                      <Text class="text-sm text-foreground">
                        {application.shop_name}
                      </Text>
                      <Text class="font-mono text-[10px] text-muted-foreground">
                        {application.id}
                      </Text>
                    </View>
                  );
                }

                if (cell.key === "status") {
                  return <StatusBadge status={application.status} />;
                }

                if (cell.key === "created_at") {
                  return (
                    <Text class="text-xs text-muted-foreground">
                      {formatDateTime(application.created_at)}
                    </Text>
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
              onRowPress={({ row }) => props.onOpen(data.items[row])}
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
        loadingLabel="正在读取申请…"
        unit="条"
        paginationLabel="入驻申请分页"
        pageSizeTestID="applications-page-size"
        onPageChange={goToPage}
        onPageSizeChange={changePageSize}
      />
    </View>
  );
}

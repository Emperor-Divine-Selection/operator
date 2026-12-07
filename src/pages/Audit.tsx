import { computed, effect, resource, signal, Text, View } from "nsh";
import { Button } from "nsh/base";

import { ApiError } from "../api/client";
import { listAuditLogs, listCatalogAuditLogs } from "../api/audit";
import type {
  AuditLog,
  AuditLogQuery,
  AuditTab,
  CatalogAuditLog,
  Meta,
} from "../api/types";
import { AuditDetailDialog } from "../components/audit/AuditDetailDialog";
import {
  AuditFilters,
  emptyAuditFilters,
  type AuditFilterValues,
} from "../components/audit/AuditFilters";
import { AuditHeader } from "../components/audit/AuditHeader";
import { AuditTable } from "../components/audit/AuditTable";
import { FilterTabs } from "../components/list/FilterTabs";
import { ListEmpty } from "../components/list/ListEmpty";
import { ListError } from "../components/list/ListError";
import { TableSkeleton, type SkeletonColumn } from "../components/list/TableSkeleton";
import { TablePagination } from "../components/TablePagination";
import { auth } from "../stores/auth";
import { toAuditRow, type AuditRow } from "../utils/audit";
import { apiErrorMessage } from "../utils/api-error";

const PAGE_SIZE = 20;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const TABS: { value: AuditTab; label: string }[] = [
  { value: "identity", label: "身份审计" },
  { value: "catalog", label: "内容审计" },
];

const SKELETON_COLUMNS: SkeletonColumn[] = [
  { label: "时间", widthClass: "w-40" },
  { label: "操作", widthClass: "flex-[2]", lines: 2 },
  { label: "操作者", widthClass: "w-32" },
  { label: "目标", widthClass: "w-40", lines: 2 },
  { label: "IP", widthClass: "w-32" },
];

type AuditPage = { items: AuditRow[]; meta: Meta };

function dateStart(value: string): string {
  return value ? `${value}T00:00:00Z` : "";
}

function dateEnd(value: string): string {
  return value ? `${value}T23:59:59Z` : "";
}

function validateDates(filters: AuditFilterValues): string | null {
  if (filters.fromDate && !DATE_PATTERN.test(filters.fromDate)) {
    return "开始日期格式应为 YYYY-MM-DD";
  }
  if (filters.toDate && !DATE_PATTERN.test(filters.toDate)) {
    return "结束日期格式应为 YYYY-MM-DD";
  }
  if (
    filters.fromDate &&
    filters.toDate &&
    filters.fromDate > filters.toDate
  ) {
    return "开始日期不能晚于结束日期";
  }
  return null;
}

export function Audit() {
  const tab = signal<AuditTab>("identity");
  const draft = signal<AuditFilterValues>(emptyAuditFilters());
  const applied = signal<AuditFilterValues>(emptyAuditFilters());
  const page = signal(1);
  const pageSize = signal(PAGE_SIZE);
  const filterError = signal<string | null>(null);
  const selected = signal<AuditRow | null>(null);

  const logs = resource(
    () => ({
      tab: tab(),
      page: page(),
      pageSize: pageSize(),
      filters: applied(),
    }),
    async ({ tab, page, pageSize, filters }): Promise<AuditPage> => {
      const query: AuditLogQuery = {
        action: filters.action.trim(),
        actor_id: filters.actorId.trim(),
        shop_id: filters.shopId.trim(),
        target_type: filters.targetType.trim(),
        target_id: filters.targetId.trim(),
        from: dateStart(filters.fromDate),
        to: dateEnd(filters.toDate),
        page,
        page_size: pageSize,
      };

      if (tab === "catalog") {
        const result = await listCatalogAuditLogs(query);
        return {
          items: (result.items as CatalogAuditLog[]).map(toAuditRow),
          meta: result.meta,
        };
      }

      const result = await listAuditLogs(query);
      return {
        items: (result.items as AuditLog[]).map(toAuditRow),
        meta: result.meta,
      };
    },
  );

  const total = computed(() => logs()?.meta.total ?? 0);
  const pageCount = computed(() =>
    Math.max(1, Math.ceil(total() / pageSize())),
  );
  const initialLoading = computed(
    () => logs.loading() && logs() === undefined,
  );
  const refreshing = computed(
    () => logs.loading() && logs() !== undefined,
  );

  effect(() => {
    const failure = logs.error();
    if (failure instanceof ApiError && failure.code === 1002) {
      auth.refresh();
    }
  });

  function switchTab(next: AuditTab) {
    if (tab() === next) {
      return;
    }
    tab.set(next);
    draft.set(emptyAuditFilters());
    applied.set(emptyAuditFilters());
    filterError.set(null);
    page.set(1);
  }

  function changeFilters(patch: Partial<AuditFilterValues>) {
    draft.update((value) => ({ ...value, ...patch }));
    filterError.set(null);
  }

  function applyFilters() {
    const current = draft();
    const failure = validateDates(current);
    if (failure !== null) {
      filterError.set(failure);
      return;
    }
    applied.set(current);
    filterError.set(null);
    page.set(1);
  }

  function resetFilters() {
    draft.set(emptyAuditFilters());
    applied.set(emptyAuditFilters());
    filterError.set(null);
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

  return (
    <View class="w-full flex-1 gap-4 bg-background p-6">
      <AuditHeader
        total={total}
        initialLoading={initialLoading}
        refreshing={refreshing}
        onRefresh={() => logs.refetch()}
      />

      <FilterTabs
        tabs={() => TABS}
        value={tab}
        onChange={switchTab}
        testIDPrefix="audit-tab"
        accessibilityLabel="审计类型"
      />

      <AuditFilters
        tab={tab}
        values={draft}
        error={filterError}
        onChange={changeFilters}
        onApply={applyFilters}
        onReset={resetFilters}
      />

      {() => {
        if (initialLoading()) {
          return <TableSkeleton columns={SKELETON_COLUMNS} />;
        }

        const failure = logs.error();
        if (failure !== undefined) {
          return (
            <ListError
              message={apiErrorMessage(
                failure,
                "加载失败，请稍后重试",
                {
                  1003: "筛选条件格式不正确，请检查 UUID 和日期",
                  1005: "没有查看审计日志的权限",
                },
              )}
              onRetry={() => logs.refetch()}
            />
          );
        }

        const data = logs();
        if (!data || data.items.length === 0) {
          return (
            <ListEmpty
              title={
                tab() === "identity"
                  ? "暂无身份审计记录"
                  : "暂无内容审计记录"
              }
              description="换一个筛选条件，或者稍后再试"
            >
              <Button
                onPress={() => logs.refetch()}
                class="rounded-md border border-border px-4 py-2 hover:bg-muted active:bg-muted"
              >
                <Text class="text-xs text-muted-foreground">刷新</Text>
              </Button>
              <Button
                onPress={resetFilters}
                class="rounded-md bg-primary px-4 py-2 hover:bg-primary/90 active:bg-primary/90"
              >
                <Text class="text-xs font-semibold text-primary-foreground">
                  清空筛选
                </Text>
              </Button>
            </ListEmpty>
          );
        }

        return (
          <AuditTable
            rows={data.items}
            onOpen={(row) => selected.set(row)}
          />
        );
      }}

      <TablePagination
        page={page}
        pageCount={pageCount}
        total={total}
        pageSize={pageSize}
        loading={initialLoading}
        loadingLabel="正在读取审计日志…"
        unit="条"
        paginationLabel="审计日志分页"
        pageSizeTestID="audit-page-size"
        onPageChange={goToPage}
        onPageSizeChange={changePageSize}
      />

      {() => {
        const row = selected();
        if (row === null) {
          return null;
        }

        return (
          <AuditDetailDialog
            row={row}
            onClose={() => selected.set(null)}
          />
        );
      }}
    </View>
  );
}

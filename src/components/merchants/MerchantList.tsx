import { Text, View } from "nsh";
import {
  Button,
  DataTable,
  type DataTableColumn,
} from "nsh/base";

import type {
  MerchantAccount,
  MerchantRole,
  MerchantStatusFilter,
} from "../../api/types";
import { apiErrorMessage } from "../../utils/api-error";
import { formatDateTime } from "../../utils/format";
import { LifecycleBadge } from "../LifecycleBadge";
import { TablePagination } from "../TablePagination";
import { FilterTabs } from "../list/FilterTabs";
import { ListEmpty } from "../list/ListEmpty";
import { ListError } from "../list/ListError";
import {
  TableSkeleton,
  type SkeletonColumn,
} from "../list/TableSkeleton";

const STATUS_TABS: { value: MerchantStatusFilter; label: string }[] = [
  { value: "", label: "全部" },
  { value: "active", label: "正常" },
  { value: "frozen", label: "冻结" },
];

const COLUMNS: DataTableColumn[] = [
  { key: "shop_name", title: "店铺", width: 220, grow: 1 },
  { key: "username", title: "商户账号", width: 200 },
  { key: "email", title: "邮箱", width: 240, grow: 1 },
  { key: "role", title: "角色", width: 90 },
  { key: "status", title: "状态", width: 90 },
  { key: "created_at", title: "创建时间", width: 180 },
];

const SKELETON_COLUMNS: SkeletonColumn[] = [
  { label: "店铺", widthClass: "flex-[2]" },
  { label: "商户账号", widthClass: "w-40" },
  { label: "邮箱", widthClass: "flex-[2]" },
  { label: "角色", widthClass: "w-20" },
  { label: "状态", widthClass: "w-20", kind: "badge" },
  { label: "创建时间", widthClass: "w-40" },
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

export function MerchantList(props: {
  rows: () => MerchantAccount[];
  status: () => MerchantStatusFilter;
  initialLoading: () => boolean;
  failure: () => unknown;
  total: () => number;
  page: () => number;
  pageCount: () => number;
  pageSize: () => number;
  onStatusChange: (status: MerchantStatusFilter) => void;
  onRetry: () => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onOpen: (merchant: MerchantAccount) => void;
}) {
  return (
    <>
      <FilterTabs
        tabs={() => STATUS_TABS}
        value={props.status}
        onChange={props.onStatusChange}
        testIDPrefix="merchant-tab"
        accessibilityLabel="商户状态筛选"
      />

      {() => {
        if (props.initialLoading()) {
          return <TableSkeleton columns={SKELETON_COLUMNS} />;
        }

        const failure = props.failure();
        if (failure != null) {
          return (
            <ListError
              message={apiErrorMessage(
                failure,
                "加载失败，请稍后重试",
                { 1005: "没有查看商户列表的权限" },
              )}
              onRetry={props.onRetry}
            />
          );
        }

        const rows = props.rows();
        if (rows.length === 0) {
          return (
            <ListEmpty
              title="暂无商户"
              description="审批通过并激活的商户账号会出现在这里"
            >
              <Button
                onPress={props.onRetry}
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
              data={rows}
              columns={COLUMNS}
              rowHeight={48}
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
                const merchant = rows[cell.row];

                if (cell.key === "shop_name") {
                  return (
                    <Text class="text-sm text-foreground">
                      {merchant.shop_name}
                    </Text>
                  );
                }

                if (cell.key === "username") {
                  return (
                    <Text class="text-sm text-foreground">
                      {merchant.username}
                    </Text>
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
              onRowPress={({ row }) => props.onOpen(rows[row])}
            />
          </View>
        );
      }}

      <TablePagination
        page={props.page}
        pageCount={props.pageCount}
        total={props.total}
        pageSize={props.pageSize}
        loading={props.initialLoading}
        loadingLabel="正在读取商户…"
        unit="个"
        paginationLabel="商户列表分页"
        pageSizeTestID="merchants-page-size"
        onPageChange={props.onPageChange}
        onPageSizeChange={props.onPageSizeChange}
      />
    </>
  );
}

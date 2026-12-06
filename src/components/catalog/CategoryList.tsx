import { Text, View } from "nsh";
import { Button } from "nsh/base";

import type { CategoryStatusFilter } from "../../api/types";
import type { CategoryRow } from "../../utils/category-tree";
import { apiErrorMessage } from "../../utils/api-error";
import { FilterTabs } from "../list/FilterTabs";
import { ListEmpty } from "../list/ListEmpty";
import { ListError } from "../list/ListError";
import {
  TableSkeleton,
  type SkeletonColumn,
} from "../list/TableSkeleton";
import { CategoryTreeTable } from "./CategoryTreeTable";

export type CategoryCounts = {
  total: number;
  active: number;
  disabled: number;
};

const STATUS_TABS: { value: CategoryStatusFilter; label: string }[] = [
  { value: "", label: "全部" },
  { value: "active", label: "启用" },
  { value: "disabled", label: "停用" },
];

const SKELETON_COLUMNS: SkeletonColumn[] = [
  { label: "类目", widthClass: "flex-[2]", lines: 2 },
  { label: "状态", widthClass: "w-20", kind: "badge" },
  { label: "排序", widthClass: "w-16" },
  { label: "子类目", widthClass: "w-20" },
  { label: "商品", widthClass: "w-16" },
  { label: "更新时间", widthClass: "w-40" },
];

function countFor(
  value: CategoryStatusFilter,
  counts: CategoryCounts,
): number {
  if (value === "active") {
    return counts.active;
  }
  if (value === "disabled") {
    return counts.disabled;
  }
  return counts.total;
}

export function CategoryList(props: {
  rows: () => CategoryRow[];
  status: () => CategoryStatusFilter;
  counts: () => CategoryCounts;
  initialLoading: () => boolean;
  failure: () => unknown;
  onStatusChange: (status: CategoryStatusFilter) => void;
  onRetry: () => void;
  onOpen: (id: string) => void;
  onCreateRoot: () => void;
}) {
  return (
    <>
      <FilterTabs
        tabs={() =>
          STATUS_TABS.map((tab) => ({
            ...tab,
            count: countFor(tab.value, props.counts()),
          }))
        }
        value={props.status}
        onChange={props.onStatusChange}
        testIDPrefix="category-tab"
        accessibilityLabel="类目状态筛选"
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
                { 1005: "没有管理类目的权限" },
              )}
              onRetry={props.onRetry}
            />
          );
        }

        const rows = props.rows();
        if (rows.length === 0) {
          return (
            <ListEmpty
              title={
                props.status() === ""
                  ? "暂无类目"
                  : "当前筛选下没有类目"
              }
              description={
                props.status() === ""
                  ? "先建根类目，再往下挂子类目"
                  : "换一个状态，或者查看全部类目"
              }
            >
              <Button
                onPress={props.onRetry}
                class="rounded-md border border-border px-4 py-2 hover:bg-muted active:bg-muted"
              >
                <Text class="text-xs text-muted-foreground">刷新</Text>
              </Button>
              {props.status() === "" ? (
                <Button
                  onPress={props.onCreateRoot}
                  class="rounded-md bg-primary px-4 py-2 hover:bg-primary/90 active:bg-primary/90"
                >
                  <Text class="text-xs font-semibold text-primary-foreground">
                    新建根类目
                  </Text>
                </Button>
              ) : (
                <Button
                  onPress={() => props.onStatusChange("")}
                  class="rounded-md border border-border px-4 py-2 hover:bg-muted active:bg-muted"
                >
                  <Text class="text-xs text-muted-foreground">
                    查看全部
                  </Text>
                </Button>
              )}
            </ListEmpty>
          );
        }

        return (
          <CategoryTreeTable
            rows={rows}
            onOpen={props.onOpen}
          />
        );
      }}
    </>
  );
}

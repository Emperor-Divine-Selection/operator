import {
  computed,
  effect,
  resource,
  signal,
  Text,
  View,
} from "nsh";
import { Button } from "nsh/base";

import { ApiError } from "../api/client";
import {
  createCategory,
  deleteCategory,
  listCategories,
  moveCategory,
  setCategoryStatus,
  updateCategory,
} from "../api/categories";
import type {
  Category,
  CategoryStatusFilter,
} from "../api/types";
import { CategoryDetailDialog } from "../components/catalog/CategoryDetailDialog";
import {
  CategoryDialog,
  type CategoryDialogMode,
  type CategoryDialogSubmit,
} from "../components/catalog/CategoryDialog";
import { CategoryTreeTable } from "../components/catalog/CategoryTreeTable";
import { FilterTabs } from "../components/list/FilterTabs";
import { ListEmpty } from "../components/list/ListEmpty";
import { ListError } from "../components/list/ListError";
import {
  TableSkeleton,
  type SkeletonColumn,
} from "../components/list/TableSkeleton";
import { auth } from "../stores/auth";
import { toast } from "../stores/toast";
import { apiErrorMessage } from "../utils/api-error";
import {
  buildCategoryTree,
  categoryParentOptions,
  filterCategoryTree,
  flattenCategoryTree,
} from "../utils/category-tree";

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

export function Categories() {
  const categories = resource(() => listCategories({}));
  const status = signal<CategoryStatusFilter>("");
  const selectedId = signal<string | null>(null);
  const modal = signal<CategoryDialogMode | null>(null);
  const createParentId = signal<string | null>(null);
  const statusBusy = signal(false);

  const items = computed(() => categories() ?? []);
  const tree = computed(() => buildCategoryTree(items()));
  const rows = computed(() =>
    flattenCategoryTree(filterCategoryTree(tree(), status())),
  );
  const selected = computed(
    () => items().find((item) => item.id === selectedId()) ?? null,
  );

  const counts = computed(() => {
    const all = items();
    return {
      total: all.length,
      active: all.filter((item) => item.status === "active").length,
      disabled: all.filter((item) => item.status === "disabled").length,
    };
  });

  const initialLoading = computed(
    () => categories.loading() && categories() === undefined,
  );

  const selectedParentName = computed(() => {
    const category = selected();
    if (!category?.parent_id) {
      return "根类目";
    }
    return (
      items().find((item) => item.id === category.parent_id)?.name ??
      "未知父级"
    );
  });

  effect(() => {
    const failure = categories.error();
    if (failure instanceof ApiError && failure.code === 1002) {
      auth.refresh();
    }
  });

  function countFor(value: CategoryStatusFilter): number {
    if (value === "active") {
      return counts().active;
    }
    if (value === "disabled") {
      return counts().disabled;
    }
    return counts().total;
  }

  function refresh() {
    categories.refetch();
  }

  function openCreate(parentId: string | null) {
    createParentId.set(parentId);
    modal.set("create");
  }

  function openAction(mode: CategoryDialogMode) {
    modal.set(mode);
  }

  async function handleSubmit(input: CategoryDialogSubmit) {
    if (input.mode === "create") {
      const created = await createCategory({
        parent_id: input.parentId,
        name: input.name,
        sort_order: input.sortOrder,
      });
      toast.success("类目已创建");
      modal.set(null);
      selectedId.set(created.id);
      refresh();
      return;
    }

    const id = input.categoryId;
    if (id === null) {
      return;
    }

    if (input.mode === "edit") {
      await updateCategory(id, {
        name: input.name,
        sort_order: input.sortOrder,
      });
      toast.success("类目已更新");
      modal.set(null);
      refresh();
      return;
    }

    if (input.mode === "move") {
      await moveCategory(id, input.parentId);
      toast.success("类目已移动");
      modal.set(null);
      refresh();
      return;
    }

    await deleteCategory(id);
    toast.success("类目已删除");
    modal.set(null);
    selectedId.set(null);
    refresh();
  }

  async function toggleStatus() {
    const category = selected();
    if (category === null || statusBusy()) {
      return;
    }

    statusBusy.set(true);
    try {
      const next = category.status === "active" ? "disabled" : "active";
      await setCategoryStatus(category.id, next);
      toast.success(next === "active" ? "类目已启用" : "类目已停用");
      refresh();
    } catch (failure) {
      toast.error(apiErrorMessage(failure, "状态变更失败"));
      if (failure instanceof ApiError && failure.code === 1002) {
        auth.refresh();
      }
    } finally {
      statusBusy.set(false);
    }
  }

  return (
    <View class="relative w-full flex-1 gap-4 bg-background p-6">
      <View class="flex-row items-end justify-between">
        <View class="gap-1">
          <Text class="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
            operator / categories
          </Text>
          <Text class="text-2xl font-semibold tracking-[0.04em] text-foreground">
            类目管理
          </Text>
          <Text class="text-xs text-muted-foreground">
            {() =>
              initialLoading()
                ? "正在读取类目…"
                : `商品分类树，最多 3 级 · 共 ${counts().total} 个`
            }
          </Text>
        </View>

        <View class="flex-row items-center gap-3">
          {() =>
            categories.loading() && categories() !== undefined ? (
              <Text class="text-[11px] text-muted-foreground">刷新中…</Text>
            ) : null
          }
          <Button
            onPress={refresh}
            class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted"
          >
            <Text class="text-xs text-muted-foreground">刷新</Text>
          </Button>
          <Button
            testID="category-create-root"
            onPress={() => openCreate(null)}
            class="rounded-md bg-primary px-3 py-2 hover:bg-primary/90 active:bg-primary/90"
          >
            <Text class="text-xs font-semibold text-primary-foreground">
              新建类目
            </Text>
          </Button>
        </View>
      </View>

      <FilterTabs
        tabs={() =>
          STATUS_TABS.map((tab) => ({
            ...tab,
            count: countFor(tab.value),
          }))
        }
        value={() => status()}
        onChange={(value) => status.set(value)}
        testIDPrefix="category-tab"
        accessibilityLabel="类目状态筛选"
      />

      {() => {
        if (initialLoading()) {
          return <TableSkeleton columns={SKELETON_COLUMNS} />;
        }

        const failure = categories.error();
        if (failure != null) {
          return (
            <ListError
              message={apiErrorMessage(
                failure,
                "加载失败，请稍后重试",
                { 1005: "没有管理类目的权限" },
              )}
              onRetry={refresh}
            />
          );
        }

        const data = rows();
        if (data.length === 0) {
          return (
            <ListEmpty
              title={
                status() === ""
                  ? "暂无类目"
                  : "当前筛选下没有类目"
              }
              description={
                status() === ""
                  ? "先建根类目，再往下挂子类目"
                  : "换一个状态，或者查看全部类目"
              }
            >
              <Button
                onPress={refresh}
                class="rounded-md border border-border px-4 py-2 hover:bg-muted active:bg-muted"
              >
                <Text class="text-xs text-muted-foreground">刷新</Text>
              </Button>
              {status() === "" ? (
                <Button
                  onPress={() => openCreate(null)}
                  class="rounded-md bg-primary px-4 py-2 hover:bg-primary/90 active:bg-primary/90"
                >
                  <Text class="text-xs font-semibold text-primary-foreground">
                    新建根类目
                  </Text>
                </Button>
              ) : (
                <Button
                  onPress={() => status.set("")}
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
            rows={data}
            onOpen={(id) => selectedId.set(id)}
          />
        );
      }}

      {() => {
        const category = selected();
        if (category === null || modal() !== null) {
          return null;
        }

        return (
          <CategoryDetailDialog
            category={category}
            parentName={selectedParentName()}
            submitting={statusBusy()}
            onClose={() => selectedId.set(null)}
            onAddChild={() => openCreate(category.id)}
            onEdit={() => openAction("edit")}
            onMove={() => openAction("move")}
            onToggleStatus={toggleStatus}
            onDelete={() => openAction("delete")}
          />
        );
      }}

      {() => {
        const mode = modal();
        if (mode === null) {
          return null;
        }

        const category = selected();
        const options =
          mode === "create" || mode === "move"
            ? categoryParentOptions(
                items(),
                mode,
                mode === "move" ? category?.id ?? null : null,
              )
            : [];

        return (
          <CategoryDialog
            mode={mode}
            category={category}
            initialParentId={createParentId()}
            parentOptions={options}
            onClose={() => modal.set(null)}
            onSubmit={handleSubmit}
          />
        );
      }}
    </View>
  );
}

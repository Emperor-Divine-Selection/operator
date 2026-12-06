import {
  cleanup,
  computed,
  effect,
  resource,
  signal,
  View,
} from "nsh";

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
import { CategoryHeader } from "../components/catalog/CategoryHeader";
import { CategoryList } from "../components/catalog/CategoryList";
import { auth } from "../stores/auth";
import { toast } from "../stores/toast";
import { apiErrorMessage } from "../utils/api-error";
import {
  buildCategoryTree,
  categoryParentOptions,
  filterCategoryTree,
  flattenCategoryTree,
} from "../utils/category-tree";

export function Categories() {
  const categories = resource(() => listCategories({}));
  const status = signal<CategoryStatusFilter>("");
  const selectedId = signal<string | null>(null);
  const modal = signal<CategoryDialogMode | null>(null);
  const createParentId = signal<string | null>(null);
  const statusBusy = signal(false);
  const closing = signal(false);

  let closeTimer: ReturnType<typeof setTimeout> | undefined;

  cleanup(() => {
    if (closeTimer !== undefined) {
      clearTimeout(closeTimer);
    }
  });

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
  const refreshing = computed(
    () => categories.loading() && categories() !== undefined,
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

  function refresh() {
    categories.refetch();
  }

  function closeDetail() {
    if (closing()) {
      return;
    }

    closing.set(true);
    closeTimer = setTimeout(() => {
      closeTimer = undefined;
      selectedId.set(null);
      closing.set(false);
    }, 200);
  }

  function transitionToModal(
    mode: CategoryDialogMode,
    parentId?: string | null,
  ) {
    if (closing()) {
      return;
    }

    if (mode === "create") {
      createParentId.set(parentId ?? null);
    }

    closing.set(true);
    closeTimer = setTimeout(() => {
      closeTimer = undefined;
      modal.set(mode);
      closing.set(false);
    }, 200);
  }

  function openCreate(parentId: string | null) {
    if (closing()) {
      return;
    }

    if (selected() !== null) {
      transitionToModal("create", parentId);
      return;
    }

    createParentId.set(parentId);
    modal.set("create");
  }

  function openAction(mode: CategoryDialogMode) {
    if (closing()) {
      return;
    }

    transitionToModal(mode);
  }

  async function handleSubmit(input: CategoryDialogSubmit) {
    if (input.mode === "create") {
      const created = await createCategory({
        parent_id: input.parentId,
        name: input.name,
        sort_order: input.sortOrder,
      });
      toast.success("类目已创建");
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
      refresh();
      return;
    }

    if (input.mode === "move") {
      await moveCategory(id, input.parentId);
      toast.success("类目已移动");
      refresh();
      return;
    }

    await deleteCategory(id);
    toast.success("类目已删除");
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
      <CategoryHeader
        initialLoading={initialLoading}
        total={() => counts().total}
        refreshing={refreshing}
        onRefresh={refresh}
        onCreate={() => openCreate(null)}
      />

      <CategoryList
        rows={rows}
        status={status}
        counts={counts}
        initialLoading={initialLoading}
        failure={() => categories.error()}
        onStatusChange={(value) => status.set(value)}
        onRetry={refresh}
        onOpen={(id) => selectedId.set(id)}
        onCreateRoot={() => openCreate(null)}
      />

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
            closing={closing}
            onClose={closeDetail}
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

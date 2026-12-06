import { computed, effect, resource, signal, Text, View } from "nsh";
import { Button } from "nsh/base";

import { ApiError } from "../api/client";
import {
  createSpecGroup,
  createSpecValue,
  deleteSpecGroup,
  deleteSpecValue,
  listSpecGroups,
  updateSpecGroup,
  updateSpecValue,
} from "../api/specs";
import type { SpecValue } from "../api/types";
import { SpecGroupDialog } from "../components/catalog/SpecGroupDialog";
import { SpecHeader } from "../components/catalog/SpecHeader";
import type {
  SpecGroupDialogMode,
  SpecGroupSubmit,
} from "../components/catalog/SpecGroupDialog";
import { SpecValueDialog } from "../components/catalog/SpecValueDialog";
import type {
  SpecValueDialogMode,
  SpecValueSubmit,
} from "../components/catalog/SpecValueDialog";
import { SpecGroupList } from "../components/catalog/SpecGroupList";
import { SpecValuePanel } from "../components/catalog/SpecValuePanel";
import { ListEmpty } from "../components/list/ListEmpty";
import { ListError } from "../components/list/ListError";
import { auth } from "../stores/auth";
import { toast } from "../stores/toast";
import { apiErrorMessage } from "../utils/api-error";

export function Specs() {
  const groups = resource(() => listSpecGroups());
  const selectedId = signal<string | null>(null);
  const groupDialog = signal<SpecGroupDialogMode | null>(null);
  const valueDialog = signal<SpecValueDialogMode | null>(null);
  const selectedValue = signal<SpecValue | null>(null);

  const items = computed(() => groups() ?? []);
  const selected = computed(
    () =>
      items().find((item) => item.id === selectedId()) ??
      items()[0] ??
      null,
  );
  const valueCount = computed(() =>
    items().reduce((count, group) => count + group.values.length, 0),
  );
  const initialLoading = computed(
    () => groups.loading() && groups() === undefined,
  );

  const canGroupCreate = auth.hasPermission("spec.group.create");
  const canGroupEdit = auth.hasPermission("spec.group.edit");
  const canGroupDelete = auth.hasPermission("spec.group.delete");
  const canValueCreate = auth.hasPermission("spec.value.create");
  const canValueEdit = auth.hasPermission("spec.value.edit");
  const canValueDelete = auth.hasPermission("spec.value.delete");

  effect(() => {
    const failure = groups.error();
    if (failure instanceof ApiError && failure.code === 1002) {
      auth.refresh();
    }
  });

  function refresh() {
    groups.refetch();
  }

  function openGroupDialog(mode: SpecGroupDialogMode) {
    if (valueDialog() !== null) {
      return;
    }
    groupDialog.set(mode);
  }

  function openValueDialog(
    mode: SpecValueDialogMode,
    value: SpecValue | null = null,
  ) {
    if (groupDialog() !== null) {
      return;
    }
    selectedValue.set(value);
    valueDialog.set(mode);
  }

  async function handleGroupSubmit(input: SpecGroupSubmit) {
    try {
      if (input.mode === "create") {
        const created = await createSpecGroup({
          name: input.name,
          sort_order: input.sortOrder,
        });
        toast.success("规格组已创建");
        selectedId.set(created.id);
        return;
      }

      const id = input.groupId;
      if (id === null) {
        return;
      }

      if (input.mode === "edit") {
        await updateSpecGroup(id, {
          name: input.name,
          sort_order: input.sortOrder,
        });
        toast.success("规格组已更新");
        return;
      }

      await deleteSpecGroup(id);
      toast.success("规格组已删除");
      selectedId.set(null);
    } catch (failure) {
      if (failure instanceof ApiError && failure.code === 1002) {
        auth.refresh();
      }
      throw failure;
    }
  }

  async function handleValueSubmit(input: SpecValueSubmit) {
    const group = selected();
    if (group === null) {
      return;
    }

    try {
      if (input.mode === "create") {
        await createSpecValue(group.id, {
          value: input.value,
          sort_order: input.sortOrder,
        });
        toast.success("规格值已创建");
        return;
      }

      const id = input.valueId;
      if (id === null) {
        return;
      }

      if (input.mode === "edit") {
        await updateSpecValue(id, {
          value: input.value,
          sort_order: input.sortOrder,
        });
        toast.success("规格值已更新");
        return;
      }

      await deleteSpecValue(id);
      toast.success("规格值已删除");
    } catch (failure) {
      if (failure instanceof ApiError && failure.code === 1002) {
        auth.refresh();
      }
      throw failure;
    }
  }

  return (
    <View class="w-full flex-1 gap-4 bg-background p-6">
      <SpecHeader
        initialLoading={initialLoading}
        groupCount={() => items().length}
        valueCount={valueCount}
        canCreateGroup={canGroupCreate}
        onCreateGroup={() => openGroupDialog("create")}
        onRefresh={refresh}
      />

      {() => {
        if (initialLoading()) {
          return (
            <View class="flex-1 rounded-xl border border-border bg-card p-6">
              <Text class="text-xs text-muted-foreground">
                正在读取规格组…
              </Text>
            </View>
          );
        }

        const failure = groups.error();
        if (failure != null) {
          return (
            <ListError
              message={apiErrorMessage(
                failure,
                "加载失败，请稍后重试",
                { 1005: "没有查看规格的权限" },
              )}
              onRetry={refresh}
            />
          );
        }

        if (items().length === 0) {
          return (
            <ListEmpty
              title="暂无规格组"
              description="先新建一个规格组，再添加颜色、尺码这类规格值"
            >
              <Button
                onPress={refresh}
                class="rounded-md border border-border px-4 py-2 hover:bg-muted active:bg-muted"
              >
                <Text class="text-xs text-muted-foreground">刷新</Text>
              </Button>
            </ListEmpty>
          );
        }

        return (
          <View class="flex-1 min-h-0 flex-row gap-4">
            <SpecGroupList
              groups={items}
              selectedId={() => selected()?.id ?? null}
              onSelect={(id) => selectedId.set(id)}
            />
            <SpecValuePanel
              group={selected}
              canEditGroup={canGroupEdit}
              canDeleteGroup={canGroupDelete}
              canCreateValue={canValueCreate}
              canEditValue={canValueEdit}
              canDeleteValue={canValueDelete}
              onEditGroup={() => openGroupDialog("edit")}
              onDeleteGroup={() => openGroupDialog("delete")}
              onCreateValue={() => openValueDialog("create")}
              onEditValue={(value) => openValueDialog("edit", value)}
              onDeleteValue={(value) => openValueDialog("delete", value)}
            />
          </View>
        );
      }}

      {() => {
        const mode = groupDialog();
        if (mode === null) {
          return null;
        }

        return (
          <SpecGroupDialog
            mode={mode}
            group={selected()}
            onClose={() => {
              groupDialog.set(null);
              refresh();
            }}
            onSubmit={handleGroupSubmit}
          />
        );
      }}

      {() => {
        const mode = valueDialog();
        const group = selected();
        if (mode === null || group === null) {
          return null;
        }

        return (
          <SpecValueDialog
            mode={mode}
            groupName={group.name}
            value={selectedValue()}
            onClose={() => {
              valueDialog.set(null);
              selectedValue.set(null);
              refresh();
            }}
            onSubmit={handleValueSubmit}
          />
        );
      }}
    </View>
  );
}

import { computed, effect, resource, signal, Text, View } from "nsh";
import { Button } from "nsh/base";

import { ApiError } from "../api/client";
import {
  createOperatorRole,
  deleteOperatorRole,
  listOperatorPermissions,
  listOperatorRoles,
  updateOperatorRole,
} from "../api/roles";
import { ListEmpty } from "../components/list/ListEmpty";
import { ListError } from "../components/list/ListError";
import { TableSkeleton } from "../components/list/TableSkeleton";
import { RoleDeleteDialog } from "../components/roles/RoleDeleteDialog";
import { RoleDetailDialog } from "../components/roles/RoleDetailDialog";
import {
  RoleDialog,
  type RoleDialogSubmit,
} from "../components/roles/RoleDialog";
import { RoleHeader } from "../components/roles/RoleHeader";
import { RoleTable } from "../components/roles/RoleTable";
import { auth } from "../stores/auth";
import { toast } from "../stores/toast";
import { apiErrorMessage } from "../utils/api-error";

type RoleModal = "create" | "edit" | "delete";

const SKELETON_COLUMNS = [
  { label: "角色组", widthClass: "flex-[2]" },
  { label: "类型", widthClass: "w-24", kind: "badge" as const },
  { label: "权限", widthClass: "w-32" },
  { label: "更新时间", widthClass: "w-40" },
];

export function Roles() {
  const selectedId = signal<string | null>(null);
  const modal = signal<RoleModal | null>(null);

  const roles = resource(() => 0, () => listOperatorRoles());
  const catalog = resource(() => 0, () => listOperatorPermissions());

  const selected = computed(
    () => roles()?.find((role) => role.id === selectedId()) ?? null,
  );
  const catalogReady = () =>
    catalog() !== undefined && catalog.error() === undefined;

  effect(() => {
    const failure = roles.error() ?? catalog.error();
    if (failure instanceof ApiError && failure.code === 1002) {
      auth.refresh();
    }
  });

  function refresh() {
    roles.refetch();
    catalog.refetch();
  }

  function closeDetail() {
    selectedId.set(null);
  }

  function openCreate() {
    if (!catalogReady()) {
      return;
    }
    modal.set("create");
  }

  async function handleSubmit(input: RoleDialogSubmit) {
    try {
      if (modal() === "create") {
        await createOperatorRole(input);
        toast.success("角色组已创建");
      } else {
        const role = selected();
        if (role === null) {
          return;
        }
        await updateOperatorRole(role.id, input);
        toast.success("角色组已更新");
      }

      modal.set(null);
      roles.refetch();
    } catch (failure) {
      if (failure instanceof ApiError && failure.code === 1002) {
        auth.refresh();
      }
      throw failure;
    }
  }

  async function handleDelete() {
    const role = selected();
    if (role === null) {
      return;
    }

    try {
      await deleteOperatorRole(role.id);
      toast.success("角色组已删除");
      modal.set(null);
      selectedId.set(null);
      roles.refetch();
    } catch (failure) {
      if (failure instanceof ApiError && failure.code === 1002) {
        auth.refresh();
      }
      throw failure;
    }
  }

  return (
    <View class="w-full flex-1 gap-4 bg-background p-6">
      <RoleHeader
        total={() => roles()?.length ?? 0}
        initialLoading={() => roles.loading() && roles() === undefined}
        refreshing={() => roles.loading() && roles() !== undefined}
        canCreate={catalogReady}
        onRefresh={refresh}
        onCreate={openCreate}
      />

      {() => {
        const failure = catalog.error();
        if (failure === undefined) {
          return null;
        }

        return (
          <View class="flex-row items-center justify-between gap-3 rounded-xl border border-destructive/20 bg-destructive/10 px-4 py-3">
            <Text class="flex-1 text-xs text-destructive">
              {apiErrorMessage(
                failure,
                "权限目录加载失败，暂时不能新建或编辑角色组",
                { 1005: "没有管理角色组的权限" },
              )}
            </Text>
            <Button
              onPress={() => catalog.refetch()}
              class="rounded-md border border-destructive/30 px-2.5 py-1.5 hover:bg-destructive/15 active:bg-destructive/20"
            >
              <Text class="text-[11px] text-destructive">重试</Text>
            </Button>
          </View>
        );
      }}

      {() => {
        if (roles.loading() && roles() === undefined) {
          return <TableSkeleton columns={SKELETON_COLUMNS} />;
        }

        const failure = roles.error();
        if (failure !== undefined) {
          return (
            <ListError
              message={apiErrorMessage(
                failure,
                "加载失败，请稍后重试",
                { 1005: "没有管理角色组的权限" },
              )}
              onRetry={() => roles.refetch()}
            />
          );
        }

        const data = roles() ?? [];
        if (data.length === 0) {
          return (
            <ListEmpty
              title="暂无角色组"
              description="新建角色组后，运营账号就可以选择它"
            >
              <Button
                onPress={() => roles.refetch()}
                class="rounded-md border border-border px-4 py-2 hover:bg-muted active:bg-muted"
              >
                <Text class="text-xs text-muted-foreground">刷新</Text>
              </Button>
              <Button
                onPress={openCreate}
                disabled={!catalogReady()}
                class="rounded-md bg-primary px-4 py-2 hover:bg-primary/90 active:bg-primary/90 disabled:opacity-40"
              >
                <Text class="text-xs font-semibold text-primary-foreground">
                  新建角色组
                </Text>
              </Button>
            </ListEmpty>
          );
        }

        return (
          <RoleTable
            rows={data}
            onOpen={(role) => selectedId.set(role.id)}
          />
        );
      }}

      {() => {
        const role = selected();
        if (role === null || modal() !== null) {
          return null;
        }

        return (
          <RoleDetailDialog
            role={role}
            permissions={() => catalog() ?? []}
            canEdit={catalogReady}
            onClose={closeDetail}
            onEdit={() => modal.set("edit")}
            onDelete={() => modal.set("delete")}
          />
        );
      }}

      {() => {
        const current = modal();
        if (current !== "create" && current !== "edit") {
          return null;
        }

        return (
          <RoleDialog
            mode={current}
            role={current === "edit" ? selected() : null}
            permissions={() => catalog() ?? []}
            onClose={() => modal.set(null)}
            onSubmit={handleSubmit}
          />
        );
      }}

      {() => {
        const role = selected();
        if (modal() !== "delete" || role === null) {
          return null;
        }

        return (
          <RoleDeleteDialog
            role={role}
            onClose={() => modal.set(null)}
            onConfirm={handleDelete}
          />
        );
      }}
    </View>
  );
}

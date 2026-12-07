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
  createOperatorAccount,
  listOperatorAccounts,
  resetOperatorAccountPassword,
  setOperatorAccountStatus,
  updateOperatorAccountRole,
} from "../api/operatorAccounts";
import { listOperatorRoles } from "../api/roles";
import type {
  CreateOperatorAccountInput,
  OperatorAccount,
} from "../api/types";
import { ListEmpty } from "../components/list/ListEmpty";
import { ListError } from "../components/list/ListError";
import { TableSkeleton } from "../components/list/TableSkeleton";
import { AccountCreateDialog } from "../components/operators/AccountCreateDialog";
import { AccountDetailDialog } from "../components/operators/AccountDetailDialog";
import { AccountHeader } from "../components/operators/AccountHeader";
import { AccountRoleNotice } from "../components/operators/AccountRoleNotice";
import { AccountTable } from "../components/operators/AccountTable";
import { TablePagination } from "../components/TablePagination";
import { auth } from "../stores/auth";
import { toast } from "../stores/toast";
import { apiErrorMessage } from "../utils/api-error";

const PAGE_SIZE = 20;
const SKELETON_COLUMNS = [
  { label: "账号", widthClass: "flex-[2]" },
  { label: "邮箱", widthClass: "flex-[2]" },
  { label: "角色组", widthClass: "w-32" },
  { label: "状态", widthClass: "w-20", kind: "badge" as const },
  { label: "初始密码", widthClass: "w-24" },
  { label: "创建时间", widthClass: "w-40" },
];

export function OperatorAccounts() {
  const page = signal(1);
  const pageSize = signal(PAGE_SIZE);
  const selected = signal<OperatorAccount | null>(null);
  const creating = signal(false);

  const accounts = resource(
    () => ({ page: page(), pageSize: pageSize() }),
    ({ page, pageSize }) =>
      listOperatorAccounts({ page, page_size: pageSize }),
  );
  const roles = resource(() => 0, () => listOperatorRoles());

  const total = computed(() => accounts()?.meta.total ?? 0);
  const pageCount = computed(() =>
    Math.max(1, Math.ceil(total() / pageSize())),
  );
  const initialLoading = computed(
    () => accounts.loading() && accounts() === undefined,
  );
  const refreshing = computed(
    () => accounts.loading() && accounts() !== undefined,
  );
  const manageableRoles = () =>
    (roles() ?? []).filter((role) => !role.is_protected);
  const canCreate = () =>
    roles() !== undefined && roles.error() === undefined &&
    manageableRoles().length > 0;

  effect(() => {
    const failure = accounts.error() ?? roles.error();
    if (failure instanceof ApiError && failure.code === 1002) {
      auth.refresh();
    }
  });

  function refresh() {
    accounts.refetch();
    roles.refetch();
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

  function openCreate() {
    if (!canCreate()) {
      return;
    }
    creating.set(true);
  }

  async function handleCreate(input: CreateOperatorAccountInput) {
    try {
      await createOperatorAccount(input);
      toast.success("运营账号已创建", "首次登录会要求修改初始密码");
      creating.set(false);
      page.set(1);
      accounts.refetch();
    } catch (failure) {
      if (failure instanceof ApiError && failure.code === 1002) {
        auth.refresh();
      }
      throw failure;
    }
  }

  async function handleChangeRole(roleId: string) {
    const account = selected();
    if (account === null) {
      return;
    }

    try {
      const updated = await updateOperatorAccountRole(account.id, roleId);
      selected.set(updated);
      toast.success("角色组已更换");
      accounts.refetch();
    } catch (failure) {
      if (failure instanceof ApiError && failure.code === 1002) {
        auth.refresh();
      }
      throw failure;
    }
  }

  async function handleSetStatus(enabled: boolean) {
    const account = selected();
    if (account === null) {
      return;
    }

    try {
      const updated = await setOperatorAccountStatus(account.id, enabled);
      selected.set(updated);
      toast.success(enabled ? "账号已启用" : "账号已停用");
      accounts.refetch();
    } catch (failure) {
      if (failure instanceof ApiError && failure.code === 1002) {
        auth.refresh();
      }
      throw failure;
    }
  }

  async function handleResetPassword(password: string) {
    const account = selected();
    if (account === null) {
      return;
    }

    try {
      await resetOperatorAccountPassword(account.id, password);
      selected.set({ ...account, must_change_password: true });
      toast.success(
        "密码已重置",
        "该账号已退出所有登录，下次登录需要改密",
      );
      accounts.refetch();
    } catch (failure) {
      if (failure instanceof ApiError && failure.code === 1002) {
        auth.refresh();
      }
      throw failure;
    }
  }

  return (
    <View class="w-full flex-1 gap-4 bg-background p-6">
      <AccountHeader
        total={total}
        initialLoading={initialLoading}
        refreshing={refreshing}
        canCreate={canCreate}
        onRefresh={refresh}
        onCreate={openCreate}
      />

      <AccountRoleNotice
        failure={() => roles.error()}
        noRoles={() =>
          roles() !== undefined && manageableRoles().length === 0
        }
        onRetry={() => roles.refetch()}
      />

      {() => {
        if (initialLoading()) {
          return <TableSkeleton columns={SKELETON_COLUMNS} />;
        }

        const failure = accounts.error();
        if (failure !== undefined) {
          return (
            <ListError
              message={apiErrorMessage(
                failure,
                "加载失败，请稍后重试",
                { 1005: "没有管理运营账号的权限" },
              )}
              onRetry={() => accounts.refetch()}
            />
          );
        }

        const data = accounts();
        if (!data || data.items.length === 0) {
          return (
            <ListEmpty
              title="暂无运营账号"
              description="新建账号后，它会出现在这里"
            >
              <Button
                onPress={() => accounts.refetch()}
                class="rounded-md border border-border px-4 py-2 hover:bg-muted active:bg-muted"
              >
                <Text class="text-xs text-muted-foreground">刷新</Text>
              </Button>
              <Button
                onPress={openCreate}
                disabled={!canCreate()}
                class="rounded-md bg-primary px-4 py-2 hover:bg-primary/90 active:bg-primary/90 disabled:opacity-40"
              >
                <Text class="text-xs font-semibold text-primary-foreground">
                  新建账号
                </Text>
              </Button>
            </ListEmpty>
          );
        }

        return (
          <AccountTable
            rows={data.items}
            onOpen={(account) => selected.set(account)}
          />
        );
      }}

      <TablePagination
        page={page}
        pageCount={pageCount}
        total={total}
        pageSize={pageSize}
        loading={initialLoading}
        loadingLabel="正在读取运营账号…"
        unit="个"
        paginationLabel="运营账号分页"
        pageSizeTestID="accounts-page-size"
        onPageChange={goToPage}
        onPageSizeChange={changePageSize}
      />

      {() => {
        const account = selected();
        if (account === null) {
          return null;
        }

        return (
          <AccountDetailDialog
            account={account}
            roles={manageableRoles}
            onChangeRole={handleChangeRole}
            onSetStatus={handleSetStatus}
            onResetPassword={handleResetPassword}
            onClose={() => selected.set(null)}
          />
        );
      }}

      {() =>
        creating() ? (
          <AccountCreateDialog
            roles={roles() ?? []}
            onClose={() => creating.set(false)}
            onCreate={handleCreate}
          />
        ) : null
      }
    </View>
  );
}

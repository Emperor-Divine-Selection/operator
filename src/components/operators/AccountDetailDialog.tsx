import { LayoutAnimation, signal, Text, View } from "nsh";
import { Button } from "nsh/base";
import { Icon } from "nsh-icon";
import { X } from "nsh-icon-tabler";

import type { OperatorAccount, OperatorRole } from "../../api/types";
import { apiErrorMessage } from "../../utils/api-error";
import { formatDateTime } from "../../utils/format";
import { ContentDialog } from "../ContentDialog";
import { EntityAvatar } from "../EntityAvatar";
import { DetailField } from "../forms/FormBits";
import {
  AccountActionPanel,
  type AccountAction,
} from "./AccountActionPanel";
import { AccountDetailFooter } from "./AccountDetailFooter";
import { AccountStatusBadge } from "./AccountStatusBadge";

export function AccountDetailDialog(props: {
  account: OperatorAccount;
  roles: () => OperatorRole[];
  onChangeRole: (roleId: string) => Promise<void>;
  onSetStatus: (enabled: boolean) => Promise<void>;
  onResetPassword: (password: string) => Promise<void>;
  onClose: () => void;
}) {
  const action = signal<AccountAction | null>(null);
  const roleId = signal("");
  const password = signal("");
  const confirmPassword = signal("");
  const error = signal<string | null>(null);
  const submitting = signal(false);

  const isSuperAdmin = () => props.account.role_code === "super_admin";
  const disabled = () => submitting();

  function openAction(next: AccountAction) {
    if (disabled() || isSuperAdmin()) {
      return;
    }

    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    error.set(null);
    roleId.set(props.account.role_id);
    password.set("");
    confirmPassword.set("");
    action.set(next);
  }

  function closeAction() {
    if (submitting()) {
      return;
    }

    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    error.set(null);
    action.set(null);
  }

  async function confirmAction() {
    const current = action();
    if (current === null || disabled()) {
      return;
    }

    if (current === "role" && roleId() === "") {
      error.set("请选择角色组");
      return;
    }

    if (current === "reset") {
      const length = Array.from(password()).length;
      if (length < 8 || length > 128) {
        error.set("密码需要在 8–128 个字符之间");
        return;
      }
      if (password() !== confirmPassword()) {
        error.set("两次输入的密码不一致");
        return;
      }
    }

    submitting.set(true);
    error.set(null);

    try {
      if (current === "role") {
        await props.onChangeRole(roleId());
      } else if (current === "reset") {
        await props.onResetPassword(password());
      } else {
        await props.onSetStatus(current === "enable");
      }

      LayoutAnimation.configureNext(
        LayoutAnimation.Presets.easeInEaseOut,
      );
      password.set("");
      confirmPassword.set("");
      action.set(null);
    } catch (failure) {
      error.set(
        apiErrorMessage(failure, "操作失败，请稍后重试", {
          1003:
            current === "reset"
              ? "密码需要在 8–128 个字符之间"
              : "角色组不可用，请刷新后重试",
          1005: "没有管理运营账号的权限",
          1006: "账号状态已经变化，请刷新后重试",
        }),
      );
    } finally {
      submitting.set(false);
    }
  }

  return (
    <ContentDialog
      open
      onOpenChange={(open) => {
        if (!open && !disabled()) {
          props.onClose();
        }
      }}
      closeOnEscape={!disabled()}
      closeOnBackdropPress={!disabled()}
      widthClass="w-[720px]"
      class="flex-col gap-0 overflow-hidden rounded-2xl border border-border bg-card"
    >
      <View class="flex-row items-start justify-between gap-4 border-b border-border px-6 py-5">
        <View class="flex-row items-center gap-4">
          <EntityAvatar
            name={props.account.username}
            url={props.account.avatar_url}
            circle
            class="h-14 w-14"
            fallbackClass="text-lg"
          />

          <View class="gap-1.5">
            <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              运营账号详情
            </Text>
            <View class="flex-row items-center gap-2.5">
              <Text class="text-xl font-semibold text-foreground">
                {props.account.username}
              </Text>
              <AccountStatusBadge status={props.account.status} />
            </View>
            <Text class="text-[11px] text-muted-foreground">
              {props.account.role_name}
            </Text>
          </View>
        </View>

        <Button
          testID="account-detail-close"
          onPress={props.onClose}
          disabled={disabled()}
          accessibilityLabel="关闭运营账号详情"
          class="h-8 w-8 shrink-0 items-center justify-center rounded-md border border-transparent hover:border-border hover:bg-muted active:bg-muted disabled:opacity-40"
        >
          <Icon icon={X} size={16} class="text-muted-foreground" />
        </Button>
      </View>

      <View class="gap-4 p-6">
        <View class="rounded-xl border border-border bg-background/40 p-5">
          <View class="flex-row items-stretch gap-5">
            <View class="flex-1 gap-3">
              <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                账号信息
              </Text>
              <DetailField label="账号" value={props.account.username} />
              <DetailField label="邮箱" value={props.account.email} />
              <DetailField label="角色组" value={props.account.role_name} />
              <DetailField
                label="账号 ID"
                value={props.account.id}
                mono
              />
            </View>

            <View class="w-px bg-border" />

            <View class="flex-1 gap-3">
              <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                系统信息
              </Text>
              <View class="gap-1">
                <Text class="text-[10px] tracking-[0.08em] text-muted-foreground">
                  状态
                </Text>
                <AccountStatusBadge status={props.account.status} />
              </View>
              <DetailField
                label="初始密码"
                value={
                  props.account.must_change_password
                    ? "待修改（下次登录会要求改密）"
                    : "已设置"
                }
              />
              <DetailField
                label="创建时间"
                value={formatDateTime(props.account.created_at)}
              />
              <DetailField
                label="更新时间"
                value={formatDateTime(props.account.updated_at)}
              />
            </View>
          </View>
        </View>
      </View>

      {() => {
        const current = action();
        if (current !== null) {
          return (
            <AccountActionPanel
              mode={current}
              roles={props.roles}
              roleId={roleId}
              password={password}
              confirmPassword={confirmPassword}
              error={error}
              busy={submitting}
              onRoleChange={(value) => {
                roleId.set(value);
                error.set(null);
              }}
              onPasswordChange={(value) => {
                password.set(value);
                error.set(null);
              }}
              onConfirmPasswordChange={(value) => {
                confirmPassword.set(value);
                error.set(null);
              }}
              onCancel={closeAction}
              onConfirm={confirmAction}
            />
          );
        }

        return (
          <AccountDetailFooter
            account={props.account}
            disabled={disabled}
            canChangeRole={props.roles().length > 0}
            onAction={openAction}
          />
        );
      }}
    </ContentDialog>
  );
}

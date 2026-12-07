import { Text, View } from "nsh";
import { Button, Input, Select } from "nsh/base";

import type { OperatorRole } from "../../api/types";

export type AccountAction = "role" | "disable" | "enable" | "reset";

export function AccountActionPanel(props: {
  mode: AccountAction;
  roles: () => OperatorRole[];
  roleId: () => string;
  password: () => string;
  confirmPassword: () => string;
  error: () => string | null;
  busy: () => boolean;
  onRoleChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onConfirmPasswordChange: (value: string) => void;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const roles = () => props.roles();
  const roleLabel = () =>
    roles().find((role) => role.id === props.roleId())?.name ??
    "选择角色组";

  function title(): string {
    if (props.mode === "role") {
      return "更换角色组";
    }
    if (props.mode === "reset") {
      return "重置密码";
    }
    return props.mode === "disable" ? "停用账号" : "启用账号";
  }

  function description(): string {
    if (props.mode === "role") {
      return "换组后，该账号下一次请求就会按新角色组判断权限。";
    }
    if (props.mode === "reset") {
      return "重置后会踢掉该账号所有登录，并要求下次登录修改密码。";
    }
    return props.mode === "disable"
      ? "停用后该账号会立即退出所有登录，无法再登录。"
      : "启用后该账号可以重新登录。";
  }

  function confirmLabel(): string {
    if (props.mode === "role") {
      return "确认换组";
    }
    if (props.mode === "reset") {
      return "确认重置";
    }
    return props.mode === "disable" ? "确认停用" : "确认启用";
  }

  return (
    <View class="gap-3 border-t border-border bg-muted/10 px-6 py-4">
      <View class="gap-1">
        <Text class="text-sm font-medium text-foreground">{title()}</Text>
        <Text class="text-xs leading-5 text-muted-foreground">
          {description()}
        </Text>
      </View>

      {() => {
        if (props.mode !== "role") {
          return null;
        }

        return (
          <Select
            testID="account-role-select"
            items={roles().map((role) => ({
              value: role.id,
              title: role.name,
            }))}
            value={props.roleId()}
            onChange={({ value }) => props.onRoleChange(value ?? "")}
            disabled={props.busy() || roles().length === 0}
            popupClass="w-[360px] rounded-lg border border-border bg-popover p-1 shadow-lg"
            listClass="gap-0.5"
            itemClass="rounded-md px-2.5 py-2 text-xs text-muted-foreground hover:bg-muted selected:bg-muted selected:text-foreground disabled:opacity-40"
            trigger={
              <View class="flex-row items-center justify-between rounded-lg border border-border bg-background px-3 py-2.5">
                <Text class="text-sm text-foreground">{roleLabel()}</Text>
                <Text class="text-[10px] text-muted-foreground">▾</Text>
              </View>
            }
          />
        );
      }}

      {() => {
        if (props.mode !== "reset") {
          return null;
        }

        return (
          <View class="gap-2">
            <Input
              testID="account-reset-password"
              value={props.password()}
              onChange={({ value }) => props.onPasswordChange(value)}
              masked
              autoComplete="new-password"
              placeholder="输入新密码（8–128 个字符）"
              maxLength={128}
              class="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary"
            />
            <Input
              testID="account-reset-confirm"
              value={props.confirmPassword()}
              onChange={({ value }) => props.onConfirmPasswordChange(value)}
              masked
              autoComplete="new-password"
              placeholder="再输入一次新密码"
              maxLength={128}
              class="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary"
            />
          </View>
        );
      }}

      {() =>
        props.error() === null ? null : (
          <Text class="text-xs text-destructive">{props.error()}</Text>
        )
      }

      <View class="flex-row justify-end gap-2">
        <Button
          testID="account-action-cancel"
          onPress={props.onCancel}
          disabled={props.busy()}
          class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted disabled:opacity-40"
        >
          <Text class="text-xs text-muted-foreground">取消</Text>
        </Button>
        <Button
          testID="account-action-confirm"
          onPress={props.onConfirm}
          disabled={props.busy()}
          busy={props.busy()}
          class={
            props.mode === "disable"
              ? "rounded-md bg-destructive px-3 py-2 hover:bg-destructive/90 active:bg-destructive/90 disabled:opacity-40"
              : "rounded-md bg-primary px-3 py-2 hover:bg-primary/90 active:bg-primary/90 disabled:opacity-40"
          }
        >
          <Text
            class={
              props.mode === "disable"
                ? "text-xs font-semibold text-white"
                : "text-xs font-semibold text-primary-foreground"
            }
          >
            {() => (props.busy() ? "处理中…" : confirmLabel())}
          </Text>
        </Button>
      </View>
    </View>
  );
}

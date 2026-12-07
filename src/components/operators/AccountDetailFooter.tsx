import { Text, View } from "nsh";
import { Button } from "nsh/base";

import type { OperatorAccount } from "../../api/types";
import type { AccountAction } from "./AccountActionPanel";

export function AccountDetailFooter(props: {
  account: OperatorAccount;
  disabled: () => boolean;
  canChangeRole: boolean;
  onAction: (action: AccountAction) => void;
}) {
  if (props.account.role_code === "super_admin") {
    return (
      <View class="border-t border-border px-6 py-4">
        <Text class="text-xs text-muted-foreground">
          超级管理员账号只读，不能停用、换角色或重置密码。
        </Text>
      </View>
    );
  }

  return (
    <View class="flex-row items-center justify-between gap-3 border-t border-border px-6 py-4">
      <Text class="text-xs text-muted-foreground">账号操作</Text>

      <View class="flex-row gap-2">
        <Button
          testID="account-change-role"
          onPress={() => props.onAction("role")}
          disabled={props.disabled() || !props.canChangeRole}
          class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted disabled:opacity-40"
        >
          <Text class="text-xs text-foreground">换角色组</Text>
        </Button>
        <Button
          testID="account-reset"
          onPress={() => props.onAction("reset")}
          disabled={props.disabled()}
          class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted disabled:opacity-40"
        >
          <Text class="text-xs text-foreground">重置密码</Text>
        </Button>
        {props.account.status === "disabled" ? (
          <Button
            testID="account-enable"
            onPress={() => props.onAction("enable")}
            disabled={props.disabled()}
            class="rounded-md bg-primary px-3 py-2 hover:bg-primary/90 active:bg-primary/90 disabled:opacity-40"
          >
            <Text class="text-xs font-semibold text-primary-foreground">
              启用账号
            </Text>
          </Button>
        ) : (
          <Button
            testID="account-disable"
            onPress={() => props.onAction("disable")}
            disabled={props.disabled()}
            class="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 hover:bg-destructive/15 active:bg-destructive/20 disabled:opacity-40"
          >
            <Text class="text-xs text-destructive">停用账号</Text>
          </Button>
        )}
      </View>
    </View>
  );
}

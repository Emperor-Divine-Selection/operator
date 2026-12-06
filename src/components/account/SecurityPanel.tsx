import { Text, View } from "nsh";
import { Button, Input } from "nsh/base";

import { FormRow } from "../forms/FormBits";

export function SecurityPanel(props: {
  oldPassword: () => string;
  newPassword: () => string;
  confirmPassword: () => string;
  onOldPasswordChange: (value: string) => void;
  onNewPasswordChange: (value: string) => void;
  onConfirmPasswordChange: (value: string) => void;
  saving: () => boolean;
  error: () => string | null;
  onSave: () => void;
}) {
  return (
    <View class="gap-6 p-6">
      <View class="gap-0.5">
        <Text class="text-sm font-medium text-foreground">
          修改密码
        </Text>
        <Text class="text-[11px] text-muted-foreground">
          修改成功后所有设备会退出登录
        </Text>
      </View>

      <View class="flex-row items-start gap-8">
        <View class="max-w-[520px] flex-1 gap-4">
          <FormRow label="当前密码">
            <Input
              testID="account-old-password"
              value={props.oldPassword()}
              onChange={({ value }) =>
                props.onOldPasswordChange(value)
              }
              masked
              autoComplete="current-password"
              placeholder="输入当前密码"
              class="rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary"
            />
          </FormRow>

          <FormRow label="新密码" hint="8–128 个字符">
            <Input
              testID="account-new-password"
              value={props.newPassword()}
              onChange={({ value }) =>
                props.onNewPasswordChange(value)
              }
              masked
              autoComplete="new-password"
              placeholder="输入新密码"
              class="rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary"
            />
          </FormRow>

          <FormRow label="确认新密码">
            <Input
              testID="account-confirm-password"
              value={props.confirmPassword()}
              onChange={({ value }) =>
                props.onConfirmPasswordChange(value)
              }
              masked
              autoComplete="new-password"
              placeholder="再输入一次新密码"
              class="rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary"
            />
          </FormRow>

          {() =>
            props.error() === null ? null : (
              <Text class="text-xs text-destructive">
                {props.error()}
              </Text>
            )
          }
        </View>

        <View class="w-[300px] shrink-0 gap-2 border-l border-border pl-6">
          <Text class="text-sm font-medium text-foreground">
            修改后会发生什么
          </Text>
          <Text class="text-xs leading-5 text-muted-foreground">
            • 当前登录会话立即失效
          </Text>
          <Text class="text-xs leading-5 text-muted-foreground">
            • 所有设备需要重新登录
          </Text>
          <Text class="text-xs leading-5 text-muted-foreground">
            • 旧密码不能再用于登录
          </Text>
        </View>
      </View>

      <View class="flex-row items-center justify-between border-t border-border pt-4">
        <Text class="text-[11px] text-muted-foreground">
          新密码 8–128 个字符
        </Text>
        <Button
          testID="account-save-password"
          onPress={props.onSave}
          disabled={props.saving()}
          busy={props.saving()}
          class="rounded-md bg-primary px-4 py-2 hover:bg-primary/90 active:bg-primary/90 disabled:opacity-40"
        >
          <Text class="text-xs font-semibold text-primary-foreground">
            {props.saving() ? "修改中…" : "修改密码"}
          </Text>
        </Button>
      </View>
    </View>
  );
}

import { Text, View } from "nsh";
import { Button, Input, Tooltip } from "nsh/base";

import type { OperatorMe } from "../../api/types";
import {
  permissionLabel,
  roleLabel,
} from "../../utils/operator";
import { FormRow, MetaField } from "../forms/FormBits";

export function ProfilePanel(props: {
  user: () => OperatorMe | null;
  nickname: () => string;
  onNicknameChange: (value: string) => void;
  dirty: () => boolean;
  saving: () => boolean;
  error: () => string | null;
  onSave: () => void;
}) {
  return (
    <View class="gap-6 p-6">
      <View class="gap-0.5">
        <Text class="text-sm font-medium text-foreground">
          基本信息
        </Text>
        <Text class="text-[11px] text-muted-foreground">
          修改昵称，查看平台维护的账号字段
        </Text>
      </View>

      <View class="flex-row items-start gap-8">
        <View class="max-w-[520px] flex-1 gap-4">
          <FormRow label="昵称" hint="2–32 个字符">
            <Input
              testID="account-nickname"
              value={props.nickname()}
              onChange={({ value }) => props.onNicknameChange(value)}
              placeholder="留空则显示用户名"
              maxLength={32}
              class="rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary"
            />
          </FormRow>

          <View class="h-px bg-border" />

          <FormRow label="用户名">
            <Text class="font-mono text-sm text-foreground">
              {props.user()?.username ?? ""}
            </Text>
          </FormRow>
          <FormRow label="邮箱">
            <Text class="text-sm text-foreground">
              {props.user()?.email ?? ""}
            </Text>
          </FormRow>
          <FormRow label="角色">
            <Text class="text-sm text-foreground">
              {() => {
                const user = props.user();
                return user
                  ? `${roleLabel(user)}（${user.role}）`
                  : "";
              }}
            </Text>
          </FormRow>

          {() =>
            props.error() === null ? null : (
              <Text class="text-xs text-destructive">
                {props.error()}
              </Text>
            )
          }
        </View>

        <View class="w-[300px] shrink-0 gap-3 border-l border-border pl-6">
          <Text class="text-sm font-medium text-foreground">
            账号信息
          </Text>

          <MetaField
            label="账号 ID"
            value={props.user()?.id ?? ""}
            mono
          />
          <MetaField
            label="角色代码"
            value={props.user()?.role ?? ""}
            mono
          />

          <View class="gap-1">
            <Text class="text-[10px] text-muted-foreground">权限</Text>
            {() => {
              const permissions = props.user()?.permissions ?? [];
              if (permissions.length === 0) {
                return (
                  <Text class="text-xs text-muted-foreground">—</Text>
                );
              }
              return (
                <View class="flex-row flex-wrap gap-1">
                  <Each of={permissions} key={(permission) => permission}>
                    {(permission) => (
                      <View
                        class="rounded border border-border bg-background px-1.5 py-0.5"
                        tooltip={
                          <Tooltip class="rounded-md border border-border bg-popover px-2 py-1 font-mono text-[10px] text-muted-foreground shadow-lg">
                            {permission()}
                          </Tooltip>
                        }
                      >
                        <Text class="text-[10px] text-muted-foreground">
                          {permissionLabel(permission())}
                        </Text>
                      </View>
                    )}
                  </Each>
                </View>
              );
            }}
          </View>

          <View class="gap-0.5">
            <Text class="text-[10px] text-muted-foreground">
              头像 URL
            </Text>
            {() => {
              const url = props.user()?.avatar_url;
              if (!url) {
                return (
                  <Text class="text-xs text-muted-foreground">—</Text>
                );
              }
              return (
                <Text
                  class="truncate font-mono text-[10px] text-muted-foreground"
                  tooltip={
                    <Tooltip class="max-w-[420px] rounded-md border border-border bg-popover px-2 py-1 font-mono text-[10px] text-muted-foreground shadow-lg">
                      {url}
                    </Tooltip>
                  }
                >
                  {url}
                </Text>
              );
            }}
          </View>
        </View>
      </View>

      <View class="flex-row items-center justify-between border-t border-border pt-4">
        <Text class="text-[11px] text-muted-foreground">
          留空会回退显示用户名
        </Text>
        <Button
          testID="account-save-profile"
          onPress={props.onSave}
          disabled={!props.dirty() || props.saving()}
          busy={props.saving()}
          class="rounded-md bg-primary px-4 py-2 hover:bg-primary/90 active:bg-primary/90 disabled:opacity-40"
        >
          <Text class="text-xs font-semibold text-primary-foreground">
            {props.saving() ? "保存中…" : "保存修改"}
          </Text>
        </Button>
      </View>
    </View>
  );
}

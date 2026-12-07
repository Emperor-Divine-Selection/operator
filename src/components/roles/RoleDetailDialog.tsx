import { Scroll, Text, View } from "nsh";
import { Button } from "nsh/base";
import { Icon } from "nsh-icon";
import { X } from "nsh-icon-tabler";

import type { OperatorPermission, OperatorRole } from "../../api/types";
import { formatDateTime } from "../../utils/format";
import {
  hasAllPermissions,
  rolePermissionGroups,
} from "../../utils/permissions";
import { ContentDialog } from "../ContentDialog";
import { DetailField } from "../forms/FormBits";
import { StatusPill } from "../StatusPill";

export function RoleDetailDialog(props: {
  role: OperatorRole;
  permissions: () => OperatorPermission[];
  canEdit: () => boolean;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const all = () => hasAllPermissions(props.role);
  const groups = () =>
    all()
      ? []
      : rolePermissionGroups(props.role, props.permissions());

  return (
    <ContentDialog
      open
      onOpenChange={(open) => {
        if (!open) {
          props.onClose();
        }
      }}
      widthClass="w-[720px]"
      class="flex-col gap-0 overflow-hidden rounded-2xl border border-border bg-card"
    >
      <View class="flex-row items-start justify-between gap-4 border-b border-border px-6 py-5">
        <View class="flex-row items-center gap-4">
          <View class="h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/30">
            <Text class="text-lg font-semibold text-foreground">
              {props.role.name.trim().slice(0, 1) || "角"}
            </Text>
          </View>

          <View class="gap-1.5">
            <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              角色组详情
            </Text>
            <View class="flex-row items-center gap-2.5">
              <Text class="text-xl font-semibold text-foreground">
                {props.role.name}
              </Text>
              {props.role.is_protected ? (
                <StatusPill tone="warning" label="内置" />
              ) : (
                <StatusPill tone="neutral" label="自建" />
              )}
            </View>
            <Text class="text-[11px] text-muted-foreground">
              {all()
                ? "超级管理员拥有全部权限"
                : `${props.role.permissions.length} 项权限`}
            </Text>
          </View>
        </View>

        <Button
          testID="role-detail-close"
          onPress={props.onClose}
          accessibilityLabel="关闭角色组详情"
          class="h-8 w-8 shrink-0 items-center justify-center rounded-md border border-transparent hover:border-border hover:bg-muted active:bg-muted"
        >
          <Icon icon={X} size={16} class="text-muted-foreground" />
        </Button>
      </View>

      <Scroll class="max-h-[520px]">
        <View class="gap-4 p-6">
          <View class="rounded-xl border border-border bg-background/40 p-5">
            <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              基本信息
            </Text>
            <View class="mt-3 flex-row items-stretch gap-5">
              <View class="flex-1 gap-3">
                <DetailField label="名称" value={props.role.name} />
                <DetailField
                  label="类型"
                  value={props.role.is_protected ? "内置角色" : "自建角色"}
                />
              </View>

              <View class="w-px bg-border" />

              <View class="flex-1 gap-3">
                <DetailField
                  label="创建时间"
                  value={formatDateTime(props.role.created_at)}
                />
                <DetailField
                  label="更新时间"
                  value={formatDateTime(props.role.updated_at)}
                />
              </View>
            </View>
          </View>

          <View class="rounded-xl border border-border bg-background/40 p-5">
            <View class="flex-row items-baseline justify-between gap-3">
              <Text class="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                权限
              </Text>
              <Text class="text-[10px] text-muted-foreground/70">
                {all() ? "全部" : `${props.role.permissions.length} 项`}
              </Text>
            </View>

            {() => {
              if (all()) {
                return (
                  <View class="mt-3 flex-row items-center gap-2">
                    <StatusPill tone="success" label="全部权限" />
                    <Text class="text-xs text-muted-foreground">
                      内置超级管理员不受权限清单限制
                    </Text>
                  </View>
                );
              }

              const list = groups();
              if (list.length === 0) {
                return (
                  <Text class="mt-3 text-xs text-muted-foreground">
                    还没有分配权限
                  </Text>
                );
              }

              return (
                <View class="mt-3 gap-3">
                  {list.map((group) => (
                    <View class="gap-1.5">
                      <Text class="text-[11px] text-muted-foreground">
                        {group.name}
                      </Text>
                      <View class="flex-row flex-wrap gap-1.5">
                        {group.permissions.map((permission) => (
                          <View class="rounded border border-border bg-card px-2 py-1">
                            <Text class="text-[11px] text-foreground">
                              {permission.label}
                            </Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  ))}
                </View>
              );
            }}
          </View>
        </View>
      </Scroll>

      <View class="flex-row items-center justify-between gap-3 border-t border-border px-6 py-4">
        <Text class="text-xs text-muted-foreground">
          {() =>
            props.role.is_protected
              ? "内置角色不能修改或删除"
              : props.canEdit()
                ? "修改权限后，组内账号下次请求就会按新权限判断"
                : "权限目录加载失败，暂时不能编辑"
          }
        </Text>

        {() => {
          if (props.role.is_protected || !props.canEdit()) {
            return null;
          }

          return (
            <View class="flex-row gap-2">
              <Button
                testID="role-edit"
                onPress={props.onEdit}
                class="rounded-md border border-border px-3 py-2 hover:bg-muted active:bg-muted"
              >
                <Text class="text-xs text-foreground">编辑</Text>
              </Button>
              <Button
                testID="role-delete"
                onPress={props.onDelete}
                class="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 hover:bg-destructive/15 active:bg-destructive/20"
              >
                <Text class="text-xs text-destructive">删除</Text>
              </Button>
            </View>
          );
        }}
      </View>
    </ContentDialog>
  );
}

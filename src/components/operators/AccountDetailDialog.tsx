import { Text, View } from "nsh";
import { Button } from "nsh/base";
import { Icon } from "nsh-icon";
import { X } from "nsh-icon-tabler";

import type { OperatorAccount } from "../../api/types";
import { formatDateTime } from "../../utils/format";
import { ContentDialog } from "../ContentDialog";
import { EntityAvatar } from "../EntityAvatar";
import { DetailField } from "../forms/FormBits";
import { AccountStatusBadge } from "./AccountStatusBadge";

export function AccountDetailDialog(props: {
  account: OperatorAccount;
  onClose: () => void;
}) {
  const isSuperAdmin = () => props.account.role_code === "super_admin";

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
          accessibilityLabel="关闭运营账号详情"
          class="h-8 w-8 shrink-0 items-center justify-center rounded-md border border-transparent hover:border-border hover:bg-muted active:bg-muted"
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

        <Text class="text-xs leading-5 text-muted-foreground">
          {() => {
            if (isSuperAdmin()) {
              return "超级管理员账号只读，不能停用、换角色或重置密码。";
            }
            if (props.account.status === "disabled") {
              return "账号已停用，当前无法登录。";
            }
            if (props.account.status === "pending") {
              return "账号还在等待激活。";
            }
            return "账号可以正常登录；首次登录会要求修改初始密码。";
          }}
        </Text>
      </View>
    </ContentDialog>
  );
}
